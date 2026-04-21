/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // JSON data lives on the local filesystem, so we opt out of static
    // caching on content routes by default (see `export const dynamic`
    // in the pages that read/write data).
  },
};

module.exports = nextConfig;
