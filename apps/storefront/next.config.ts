import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@novacart/ui', '@novacart/design-tokens', '@novacart/contracts'],
  poweredByHeader: false,
  reactStrictMode: true,
  // The repository keeps its own AGENTS.md at the root; do not generate another.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Cloud preview proxies request the dev server through their own hostname.
  // Supplied per process instead of committing an environment-specific host.
  allowedDevOrigins: process.env.DEV_ALLOWED_ORIGIN ? [process.env.DEV_ALLOWED_ORIGIN] : undefined,
};

export default nextConfig;
