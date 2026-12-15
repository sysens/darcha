import { join } from 'node:path';
import type { NextConfig } from 'next';

const api = process.env.API_URL ?? 'http://localhost:4000';

export default {
  output: 'standalone',
  outputFileTracingRoot: join(import.meta.dirname, '..'),
  turbopack: { root: join(import.meta.dirname, '..') },
  poweredByHeader: false,
  images: { unoptimized: true }, // API suratni ikki o'lchamda webp qilib beradi
  // Ishlab chiqarishda /api va /uploads ni Caddy to'g'ridan-to'g'ri API'ga yuboradi; bu — lokal ishlash uchun.
  rewrites: async () => [
    { source: '/api/:path*', destination: `${api}/api/:path*` },
    { source: '/uploads/:path*', destination: `${api}/uploads/:path*` },
  ],
} satisfies NextConfig;
