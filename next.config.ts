import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Every page reads live data from the database on each request.
  cacheComponents: false,
};

export default nextConfig;
