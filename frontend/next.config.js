/** @type {import('next').NextConfig} */
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
module.exports = {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: '/uploads/:path*', destination: `${API}/uploads/:path*` }];
  },
};
