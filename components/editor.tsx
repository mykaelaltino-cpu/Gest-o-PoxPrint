import { change } from '@/app/edit'
import { Pending } from './pending'
import { field, Submit } from './auth-card'
export function Editor({ table, id, path, values }: { table: string; id: string | number; path: string; values: Record<string, string | number> }) {
  const hidden = <><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><input type="hidden" name="path" value={path} /></>
  const type: Record<string, string> = { due: 'date', day: 'date', hour: 'time', at: 'datetime-local', progress: 'number' }
  const label: Record<string, string> = { title: 'Nome', due: 'Prazo', day: 'Data', hour: 'Hora', at: 'Data e hora', progress: 'Progresso (%)', priority: 'Prioridade', kind: 'Tipo' }
  const options: Record<string, string[]> = { priority: ['alta', 'media', 'baixa'], kind: ['Entrada', 'Intervalo', 'Retorno', 'Saída'] }
  return <details className="text-sm"><summary className="cursor-pointer text-primary">Editar</summary>
    <form action={change} className="mt-2 grid gap-2">{hidden}{Object.entries(values).map(([k, v]) => <label key={k}>{label[k]}{options[k] ? <select name={k} defaultValue={v} className={field}>{options[k].map(o => <option key={o}>{o}</option>)}</select> : <input name={k} type={type[k] ?? 'text'} min={0} max={k === 'progress' ? 100 : undefined} defaultValue={v} required className={field} />}</label>)}<Submit>Salvar</Submit></form>
    <details className="mt-2"><summary className="cursor-pointer text-destructive">Excluir</summary><form action={change}>{hidden}<input type="hidden" name="op" value="delete" /><Pending label="Confirmar exclusão" className="font-medium text-destructive">Confirmar exclusão</Pending></form></details></details>
}
