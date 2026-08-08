import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Data por extenso em pt-BR (ex.: "sábado, 8 de agosto de 2026"). */
export function formatLongDate(date: Date): string {
  return format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
}
