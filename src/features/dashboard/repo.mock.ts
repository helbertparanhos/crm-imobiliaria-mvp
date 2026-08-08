import {
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isPast,
  isWithinInterval,
  parseISO,
  subDays,
  subMonths,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

import { scopeToUser } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import { clone, db } from '@/mocks/db'
import { simulateRead } from '@/mocks/latency'

import type { DashboardData, DashboardPeriod, EvolutionDatum } from './types'

type Bucket = { start: Date; end: Date; label: string }

/** Divide o período em faixas legíveis: dias, semanas ou meses. */
function buildBuckets(period: DashboardPeriod, now: Date): Bucket[] {
  if (period === '7d') {
    return eachDayOfInterval({ start: subDays(now, 6), end: now }).map((day) => ({
      start: day,
      end: endOfDay(day),
      label: format(day, 'dd/MM', { locale: ptBR }),
    }))
  }

  if (period === '12m') {
    return eachMonthOfInterval({ start: subMonths(now, 11), end: now }).map((month) => ({
      start: month,
      end: endOfMonth(month),
      label: format(month, 'MMM/yy', { locale: ptBR }),
    }))
  }

  const days = period === '30d' ? 29 : 89

  return eachWeekOfInterval(
    { start: subDays(now, days), end: now },
    { weekStartsOn: 1 },
  ).map((week) => ({
    start: week,
    end: endOfWeek(week, { weekStartsOn: 1 }),
    label: format(week, 'dd/MM', { locale: ptBR }),
  }))
}

function periodStart(period: DashboardPeriod, now: Date): Date {
  switch (period) {
    case '7d':
      return subDays(now, 6)
    case '30d':
      return subDays(now, 29)
    case '90d':
      return subDays(now, 89)
    case '12m':
    default:
      return subMonths(now, 11)
  }
}

/**
 * Métricas do usuário da sessão. Corretor vê só a própria carteira; gestor e
 * admin veem a organização inteira (PRD §4.1).
 * Na Fase 3 o recorte vem da RLS, não daqui.
 */
export async function getDashboard(period: DashboardPeriod): Promise<DashboardData> {
  const user = getCurrentUser()
  const now = new Date()
  const start = periodStart(period, now)
  const range = { start, end: now }

  const contacts = scopeToUser(db.contacts, user, (contact) => contact.ownerId)
  const leads = scopeToUser(db.leads, user, (lead) => lead.assignedTo)
  const tasks = scopeToUser(db.tasks, user, (task) => task.assignedTo)

  const openLeads = leads.filter((lead) => lead.status === 'aberto')
  const closedInPeriod = leads.filter(
    (lead) => lead.closedAt !== null && isWithinInterval(parseISO(lead.closedAt), range),
  )
  const wonInPeriod = closedInPeriod.filter((lead) => lead.status === 'ganho')
  const pendingTasks = tasks.filter((task) => task.status === 'pendente')

  const stages = [...db.stages].sort((a, b) => a.order - b.order)
  const byStage = stages
    .filter((stage) => !stage.isWon && !stage.isLost)
    .map((stage) => ({
      stageId: stage.id,
      stageName: stage.name,
      count: openLeads.filter((lead) => lead.stageId === stage.id).length,
    }))

  const evolution: EvolutionDatum[] = buildBuckets(period, now).map((bucket) => {
    const interval = { start: bucket.start, end: bucket.end }

    return {
      label: bucket.label,
      criados: leads.filter((lead) => isWithinInterval(parseISO(lead.createdAt), interval)).length,
      ganhos: leads.filter(
        (lead) =>
          lead.status === 'ganho' &&
          lead.closedAt !== null &&
          isWithinInterval(parseISO(lead.closedAt), interval),
      ).length,
    }
  })

  return simulateRead(
    clone({
      kpis: {
        totalContacts: contacts.length,
        newContacts: contacts.filter((c) => isWithinInterval(parseISO(c.createdAt), range)).length,
        openLeads: openLeads.length,
        openLeadsValue: openLeads.reduce((sum, lead) => sum + lead.estimatedValue, 0),
        wonLeads: wonInPeriod.length,
        wonValue: wonInPeriod.reduce((sum, lead) => sum + lead.estimatedValue, 0),
        lostLeads: closedInPeriod.filter((lead) => lead.status === 'perdido').length,
        pendingTasks: pendingTasks.length,
        overdueTasks: pendingTasks.filter((task) => isPast(endOfDay(parseISO(task.dueDate)))).length,
      },
      byStage,
      evolution,
    }),
  )
}
