import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Credly serves the official badge artwork. Optimising through next/image
    // keeps 25 badge PNGs from becoming a payload problem on the certs page.
    remotePatterns: [{ protocol: 'https', hostname: 'images.credly.com', pathname: '/**' }],
  },

  // three.js ships untranspiled ESM in places; letting Next process it avoids
  // the occasional "Unexpected token 'export'" during server rendering.
  transpilePackages: ['three'],

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ]
  },
}

export default nextConfig
