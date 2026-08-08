import {
  endOfDay,
  format,
  formatDistanceToNow,
  isPast,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

function toDate(value: string | Date): Date {
  return typeof value === 'string' ? parseISO(value) : value
}

/** Data por extenso em pt-BR (ex.: "sábado, 8 de agosto de 2026"). */
export function formatLongDate(date: Date): string {
  return format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

export function formatDate(value: string | Date): string {
  return format(toDate(value), 'dd/MM/yyyy', { locale: ptBR })
}

export function formatDateTime(value: string | Date): string {
  return format(toDate(value), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

/** Prazo em linguagem natural: "Hoje", "Amanhã", "Ontem" ou a data. */
export function formatDueDate(value: string | Date): string {
  const date = toDate(value)

  if (isToday(date)) return 'Hoje'
  if (isTomorrow(date)) return 'Amanhã'
  if (isYesterday(date)) return 'Ontem'

  return formatDate(date)
}

/** Ex.: "há 3 dias". */
export function formatRelative(value: string | Date): string {
  return formatDistanceToNow(toDate(value), { addSuffix: true, locale: ptBR })
}

/** Vencida = o dia do prazo já terminou. */
export function isOverdue(value: string | Date): boolean {
  return isPast(endOfDay(toDate(value)))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

/** Versão compacta para KPIs e eixos de gráfico: R$ 1,2 mi. */
export function formatCurrencyCompact(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `R$ ${(value / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
  }
  if (Math.abs(value) >= 1_000) {
    return `R$ ${(value / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} mil`
  }
  return formatCurrency(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value)
}

/** ISO → `yyyy-MM-dd`, formato exigido por `<input type="date">`. */
export function toDateInputValue(value: string | Date | null | undefined): string {
  if (!value) return ''
  return format(toDate(value), 'yyyy-MM-dd')
}

/** `yyyy-MM-dd` → ISO, fixando meio-dia para não escorregar de fuso. */
export function fromDateInputValue(value: string): string {
  return new Date(`${value}T12:00:00`).toISOString()
}
