/** Aceita 1500, 1.500, 1.500,00, 150,50 e R$ 200. Vazio vale 0; texto inválido devolve null. */
export function money(value: string) {
  let t = value.replace(/R\$|\s/g, '')
  if (!t) return 0
  if (t.includes(',')) {
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{1,2}$/.test(t)) return null
    t = t.replace(/\./g, '').replace(',', '.')
  } else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : null
}
