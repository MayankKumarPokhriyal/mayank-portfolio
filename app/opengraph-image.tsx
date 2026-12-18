import { ImageResponse } from 'next/og'
import { profile } from '@/content/profile'

export const alt = `${profile.name} — ${profile.role}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/**
 * Social preview card.
 *
 * The old site had no OG tags at all, so links shared on LinkedIn previewed
 * blank. Generated rather than a static file so it stays in sync with
 * content/profile.ts.
 */
export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#07090c',
          backgroundImage:
            'radial-gradient(circle at 78% 22%, rgba(63,224,208,0.16) 0%, transparent 46%)',
          padding: '72px 80px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#3fe0d0' }} />
          <div style={{ fontSize: 26, color: '#3fe0d0', letterSpacing: 6 }}>POKHRIYAL.COM</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 88, color: '#f7f8f9', letterSpacing: -3, lineHeight: 1.05 }}>
            {profile.name}
          </div>
          {/* Satori needs a single child here — interpolating two values would
              produce three text nodes and fail the build with a display:flex error. */}
          <div style={{ marginTop: 24, fontSize: 34, color: '#3fe0d0' }}>
            {`${profile.role} · ${profile.tagline}`}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 48, fontSize: 24, color: '#9aa4b2' }}>
          <div style={{ display: 'flex' }}>5+ yrs · IBM → Kyndryl</div>
          <div style={{ display: 'flex' }}>25 verified certifications</div>
          <div style={{ display: 'flex' }}>M.S. AI · Dec 2026</div>
        </div>
      </div>
    ),
    size,
  )
}
