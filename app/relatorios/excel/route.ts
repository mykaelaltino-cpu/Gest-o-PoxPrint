import ExcelJS from 'exceljs'
import { report } from '@/lib/report'
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, r = await report(q.get('id') ?? undefined, q.get('mes') ?? undefined)
  if (r.failed) return new Response('Falha ao gerar o relatório.', { status: 500 })
  const book = new ExcelJS.Workbook()
  for (const [name, head, rows] of [['Jornada', ['Data', 'Hora', 'Registro'], r.jornada], ['Tarefas', ['Tarefa', 'Prazo', 'Feita em', 'Situação'], r.lista]] as const) {
    const sheet = book.addWorksheet(name)
    sheet.addRows([[`Pox Print · ${r.nome} · ${r.mes}`], [...head], ...rows])
    sheet.columns.forEach((c, i) => { c.width = i ? 18 : 36 }); sheet.getRow(2).font = { bold: true }
  }
  return new Response(await book.xlsx.writeBuffer(), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="relatorio-${r.mes}.xlsx"` } })
}
