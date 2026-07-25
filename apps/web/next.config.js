/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile the workspace package so Next.js resolves its TypeScript sources
  transpilePackages: ["@recoverpoint/core"],
};

module.exports = nextConfig;
