/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@versport/shared'],
  async headers() {
    return [
      {
        // Deny framing across the app by default (DEC-SEC-004)
        source: '/((?!obs/overlay/).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // SRS-IF-UI-04: Allow transparent OBS Browser Source framing ONLY on /obs/overlay/:token
        source: '/obs/overlay/:path*',
        headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }],
      },
    ];
  },
};

export default nextConfig;
