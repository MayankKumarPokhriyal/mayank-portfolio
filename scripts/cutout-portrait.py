"""
Turn the studio headshot into a transparent-background cutout.

Why this exists
---------------
public/profile.jpeg has a flat light-grey studio backdrop. On a near-black page
that backdrop is the problem: tinting it only saturates it (mix-blend-color
preserves luminosity), and darkening it far enough to disappear also darkens
the subject. Masking it with a soft radial made the portrait read as a floating
ghost head.

The correct fix, and the one professional headshot workflows use, is to remove
the background so the subject stands in the page rather than on a rectangle.

How it works
------------
1. Estimate the backdrop colour from the image border.
2. Build a SOFT matte from per-pixel distance to that colour, so hair edges get
   fractional alpha instead of a crunchy 1-bit cut.
3. Keep only the background region CONNECTED TO THE BORDER. This is the step
   that protects his white shirt — it is a similar brightness to the backdrop,
   but it is enclosed by the suit, so it is never reached from the edge.
4. Fade the bottom of the frame to transparent. The photo crops mid-chest; a
   hard horizontal cut would read as a sticker.

Run: python3 scripts/cutout-portrait.py
Output: public/profile-cutout.png
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "profile.jpeg"
OUT = ROOT / "public" / "profile-cutout.png"

# The backdrop is NOT a single colour: there is a cast shadow behind him that a
# flat colour-distance test reads as subject, which is what produced the grey
# halo. Chroma and luminance separate them cleanly instead. Measured values:
#
#                    chroma   luma
#   backdrop           13-16    173   neutral, light
#   shadow on backdrop    13    140   neutral, light   <- must be removed too
#   skin                 101    152   saturated
#   suit / hair         0-15   6-50   dark
#   shirt                 19    226   brighter than backdrop
#
# So: background == low chroma AND luminance inside the backdrop band.
CHROMA_BG = 20.0   # at or below this, fully backdrop-like
CHROMA_FG = 45.0   # at or above this, certainly subject
LUMA_LO = 115.0    # below this, certainly subject (suit, hair)
LUMA_HI = 210.0    # above this, certainly subject (shirt highlights)
LUMA_SOFT = 25.0   # width of the falloff at each end of the band

# Fraction of the image height, measured from the bottom, faded to transparent.
FADE_FRACTION = 0.16


def main() -> None:
    img = Image.open(SRC).convert("RGB")
    rgb = np.asarray(img, dtype=np.float32)
    h, w, _ = rgb.shape

    # 1. Backdrop colour: median of a thin border ring, which is all backdrop.
    ring = np.concatenate(
        [
            rgb[:6, :, :].reshape(-1, 3),
            rgb[-6:, :, :].reshape(-1, 3),
            rgb[:, :6, :].reshape(-1, 3),
            rgb[:, -6:, :].reshape(-1, 3),
        ]
    )
    backdrop = np.median(ring, axis=0)

    # 2. Soft matte on the chroma / luminance axes (see constants above).
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    luma = rgb.mean(axis=2)

    neutral = np.clip((CHROMA_FG - chroma) / (CHROMA_FG - CHROMA_BG), 0.0, 1.0)
    in_band = np.clip(
        np.minimum(luma - LUMA_LO, LUMA_HI - luma) / LUMA_SOFT, 0.0, 1.0
    )
    backgroundness = neutral * in_band
    alpha = 1.0 - backgroundness

    # 3. Only border-connected background may be transparent.
    #    Anything enclosed by the subject (the shirt) is forced opaque.
    definitely_bg = backgroundness > 0.5
    labels, count = ndimage.label(definitely_bg)
    border_labels = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
    border_labels.discard(0)
    outside = np.isin(labels, list(border_labels))
    alpha = np.where(outside, alpha, 1.0)

    # Resolve the matte to a clean silhouette, then feather it.
    #
    # The soft ramp is deliberately NOT kept. Where the cast shadow fades out,
    # intermediate alpha leaves a grey ghost on the dark page; and a thin
    # highlight along his lapel scored as background and cut a line through the
    # shoulder. Committing to a binary silhouette and feathering it fixes both.
    # The cost is fine hair detail, which is irrelevant here — his hair is short
    # and near-black, so a two-pixel feather is indistinguishable.
    subject = alpha > 0.5

    # Keep only the largest blob, discarding speckle in the backdrop.
    lbl, n = ndimage.label(subject)
    if n > 1:
        sizes = ndimage.sum(subject, lbl, range(1, n + 1))
        subject = lbl == (int(np.argmax(sizes)) + 1)

    subject = ndimage.binary_fill_holes(subject)
    subject = ndimage.binary_closing(subject, structure=np.ones((5, 5)))
    # Sit the edge just inside the subject so no backdrop survives the feather.
    subject = ndimage.binary_erosion(subject, structure=np.ones((3, 3)))

    alpha_img = Image.fromarray((subject * 255).astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(1.1))
    alpha = np.asarray(alpha_img, dtype=np.float32) / 255.0

    # Colour decontamination — the step that kills the grey halo.
    # A composited pixel is C = a*F + (1-a)*B, so the true foreground colour is
    # F = (C - (1-a)*B) / a. Without solving for F, every semi-transparent edge
    # pixel drags backdrop grey onto the dark page and reads as a glow.
    # B is estimated LOCALLY rather than globally: the cast shadow means the
    # backdrop behind his shoulder is ~30 levels darker than beside his head,
    # and subtracting the wrong B just trades a grey halo for a dark one.
    bg_only = rgb * backgroundness[:, :, None]
    weight = ndimage.gaussian_filter(backgroundness, 22.0)
    local_bg = np.dstack(
        [ndimage.gaussian_filter(bg_only[:, :, c], 22.0) / np.maximum(weight, 1e-4) for c in range(3)]
    )
    # Fall back to the global estimate deep inside the subject, where there is
    # no nearby background to average.
    local_bg = np.where(weight[:, :, None] > 0.02, local_bg, backdrop)

    a3 = alpha[:, :, None]
    safe = np.maximum(a3, 0.10)
    fg = (rgb - (1.0 - a3) * local_bg) / safe
    rgb = np.where((a3 > 0.02) & (a3 < 0.99), np.clip(fg, 0, 255), rgb)

    # 4. Bottom fade so the mid-chest crop dissolves instead of being chopped.
    fade_rows = int(h * FADE_FRACTION)
    ramp = np.ones(h, dtype=np.float32)
    ramp[h - fade_rows :] = np.linspace(1.0, 0.0, fade_rows) ** 1.4
    alpha *= ramp[:, None]

    out = np.dstack([rgb.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    Image.fromarray(out, mode="RGBA").save(OUT, optimize=True)

    kept = float((alpha > 0.5).mean())
    print(f"backdrop rgb={backdrop.round(1).tolist()}  components={count}")
    print(f"subject covers {kept:.1%} of frame")
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
