import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  reactStrictMode: true,
  // There is no home page in the spec, so "/" opens the quiz list
  async redirects() {
    return [{ source: '/', destination: '/quizzes', permanent: false }];
  },
};

export default nextConfig;
