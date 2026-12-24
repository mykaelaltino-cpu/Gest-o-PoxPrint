/** O Supabase limita as linhas por consulta: busca em blocos até acabar. A consulta precisa ter ordem fixa. */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = []
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + 999)
    if (error) return { data: rows, error }
    if (!data?.length) return { data: rows, error: null }
    rows.push(...data)
  }
}
