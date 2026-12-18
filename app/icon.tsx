import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

/**
 * Favicon: the signal dot from the nav, on the site's void background.
 * Generated so it stays in step with the palette and there is no stale .ico.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#07090c',
          borderRadius: 7,
        }}
      >
        <div style={{ width: 15, height: 15, borderRadius: 8, background: '#3fe0d0' }} />
      </div>
    ),
    size,
  )
}
