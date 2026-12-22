import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Pox Print Gestão', short_name: 'Pox Print', start_url: '/dashboard', display: 'standalone', background_color: '#0d0f14', theme_color: '#0d0f14',
    icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }
}
