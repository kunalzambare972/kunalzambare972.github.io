import type { NextConfig } from 'next';

const config: NextConfig = {
  // Plain static files in out/, deployable to any host.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
