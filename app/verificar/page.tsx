import { Shell } from '@/components/auth-card'
import { MfaForm } from './form'
export default async function Page({ searchParams }: { searchParams: Promise<{ para?: string }> }) {
  const next = (await searchParams).para === 'senha' ? '/definir-senha' : '/dashboard'
  return <Shell title="Verificação em duas etapas"><MfaForm next={next} /></Shell>
}
