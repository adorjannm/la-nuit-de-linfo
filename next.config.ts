import path from 'node:path';
import type { NextConfig } from 'next';

// Static export only: no API routes, server actions, cookies or request-time data.
// cacheComponents / partialPrefetching are intentionally off: Next 16.5 does not
// support them with `output: 'export'`, and they disable `dynamicParams`.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // Keep `next dev` from rewriting the team-owned AGENTS.md on every machine.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    // Emergency worktrees (../wt/<slug>) share the main checkout's node_modules through a
    // junction; Turbopack only compiles files inside its root, so widen it to their parent.
    ...(process.env.LME_WT ? { root: path.resolve(process.cwd(), '..', '..') } : {}),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
