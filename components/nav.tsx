'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
export function Nav({ links }: { links: string[][] }) {
  const path = usePathname()
  return <>{links.map(([href, label]) => <Link key={href} href={href} className={`rounded-lg px-3 py-2 text-sm ${path.startsWith(href) ? 'bg-primary font-medium text-primary-foreground' : 'text-white/70 hover:bg-white/10'}`}>{label}</Link>)}</>
}
