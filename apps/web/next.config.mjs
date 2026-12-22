import { apiTransportMode, internalApiOrigin } from './transport-config.mjs';

const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
if (mode === 'real' && process.env.VERSPORT_API_INTERNAL_ORIGIN !== undefined) {
  internalApiOrigin(process.env.VERSPORT_API_INTERNAL_ORIGIN, process.env.NODE_ENV);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow isolated verification builds alongside the local development server.
  distDir: process.env.VERSPORT_NEXT_DIST_DIR ?? '.next',
  output: 'standalone',
  transpilePackages: ['@versport/shared'],
  async redirects() {
    return [
      { source: '/workspace', destination: '/me/workspaces', permanent: true },
      { source: '/account', destination: '/me/account', permanent: true },
    ];
  },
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
