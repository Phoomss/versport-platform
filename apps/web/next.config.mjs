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
  experimental: {
    // Exclude build-time toolchain packages that Next.js 14 NFT otherwise pulls
    // into `.next/standalone` (~25 MB savings in the production web image).
    outputFileTracingExcludes: {
      '*': [
        'node_modules/.pnpm/@esbuild+*/**',
        'node_modules/.pnpm/esbuild@*/**',
        'node_modules/.pnpm/webpack@*/**',
        'node_modules/.pnpm/webpack-sources@*/**',
        'node_modules/.pnpm/terser@*/**',
        'node_modules/.pnpm/terser-webpack-plugin@*/**',
        'node_modules/.pnpm/@webassemblyjs+*/**',
        'node_modules/.pnpm/caniuse-lite@*/**',
        'node_modules/.pnpm/browserslist@*/**',
        'node_modules/.pnpm/electron-to-chromium@*/**',
        'node_modules/.pnpm/postcss@*/**',
        'node_modules/.pnpm/watchpack@*/**',
        'node_modules/.pnpm/enhanced-resolve@*/**',
        'node_modules/.pnpm/acorn*/**',
        'node_modules/.pnpm/eslint-scope@*/**',
        'node_modules/.pnpm/jest-worker@*/**',
        'node_modules/.pnpm/schema-utils@*/**',
        'node_modules/.pnpm/ajv*/**',
        'node_modules/.pnpm/@swc+core*/**',
      ],
    },
  },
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
