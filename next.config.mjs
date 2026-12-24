/** @type {import('next').NextConfig} */
const nextConfig = {
  // Impede que o app seja aberto dentro de outro site (clickjacking) e vaze o endereço com o token.
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] }]
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
