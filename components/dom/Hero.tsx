"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { profile } from "@/content/profile";
import { prefersReducedMotion } from "@/lib/perf";
import { Portrait } from "./Portrait";

gsap.registerPlugin(SplitText);

export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const heading = root.current?.querySelector<HTMLElement>("[data-split]");
      if (!heading) return;

      // mask:'lines' clips each line so characters rise out of nothing rather
      // than fading in place. SplitText handles the a11y side itself: the
      // original text stays exposed to screen readers via aria.
      const split = SplitText.create(heading, {
        type: "lines,chars",
        mask: "lines",
      });

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      tl.from(split.chars, { yPercent: 120, duration: 1.1, stagger: 0.018 })
        .from(
          "[data-hero-fade]",
          { y: 18, opacity: 0, duration: 0.8, stagger: 0.09 },
          "-=0.65",
        )
        .from(
          "[data-hero-photo]",
          { y: 24, opacity: 0, duration: 0.9 },
          "-=0.9",
        )
        .from(
          "[data-hero-stat]",
          { y: 14, opacity: 0, duration: 0.6, stagger: 0.06 },
          "-=0.5",
        );

      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="layer mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-5 pt-28 pb-16 sm:px-8"
    >
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p data-hero-fade className="eyebrow flex items-start gap-2.5">
            <span className="mt-[0.5em] inline-block size-1.5 shrink-0 animate-pulse rounded-full bg-signal" />
            {profile.location} · Open to AI engineering roles
          </p>

          <h1
            data-split
            className="mt-7 max-w-5xl text-4xl font-bold tracking-tighter text-ink"
          >
            {profile.name}
          </h1>

          <p
            data-hero-fade
            className="mt-6 font-mono text-sm tracking-wide text-signal sm:text-base"
          >
            {profile.role} · {profile.tagline}
          </p>

          <p data-hero-fade className="mt-6 max-w-2xl text-lg text-ink-soft">
            {profile.summary}
          </p>

          <div
            data-hero-fade
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <a
              href={profile.resumePath}
              download
              className="rounded-full bg-signal px-6 py-3.5 font-mono text-sm text-void transition-transform duration-300 hover:scale-[1.03]"
            >
              Download résumé ↓
            </a>
            <a
              href="#work"
              className="rounded-full border border-line-strong px-6 py-3.5 font-mono text-sm text-ink transition-colors duration-300 hover:border-signal hover:text-signal"
            >
              See the work →
            </a>
          </div>
        </div>

        {/* Small and above the heading on phones so it never pushes the name
            below the fold; a full portrait beside the copy from lg up. */}
        <Portrait
          data-hero-photo
          className="order-first w-40 sm:w-44 lg:order-none lg:mt-14 lg:w-full lg:max-w-[340px] lg:justify-self-end"
        />
      </div>

      <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:grid-cols-4">
        {profile.stats.map((stat) => (
          <div key={stat.label} data-hero-stat>
            <dt className="sr-only">{stat.label}</dt>
            <dd>
              <span className="block font-mono text-xl text-ink md:text-2xl">
                {stat.value}
              </span>
              <span className="mt-1.5 block text-sm text-ink-soft">
                {stat.label}
              </span>
              <span className="mt-0.5 block font-mono text-2xs text-ink-dim">
                {stat.hint}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
