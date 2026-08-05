/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Fully static build. Every route is client-rendered and talks straight to
  // Supabase, so there's no server to host. Drop `output`/`basePath` if this
  // ever moves to Vercel at a domain root.
  output: "export",
  basePath: "/foundling-trials",
  trailingSlash: true,
  images: { unoptimized: true },

  // Pin the trace root; there's a stray lockfile higher up in the home directory.
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
