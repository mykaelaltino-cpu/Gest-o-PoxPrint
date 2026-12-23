'use client'
import { useFormStatus } from 'react-dom'
export function Pending({ children, className, label }: { children: React.ReactNode; className: string; label: string }) {
  const { pending } = useFormStatus()
  return <button disabled={pending} aria-label={label} className={className + ' disabled:animate-pulse'}>{pending ? '…' : children}</button>
}
