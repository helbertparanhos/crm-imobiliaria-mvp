/**
 * Regras de papel NO FRONT — servem para esconder UI (PRD §3, SPEC §6).
 *
 * ⚠️ Isto é UX, NÃO é segurança. A garantia real de que um corretor não lê o
 * dado de outro vem da RLS no Postgres (SPEC §7, Fase 3). Nunca trate um filtro
 * daqui como barreira de acesso.
 */

import type { Profile } from '@/types'

/** 'all' = enxerga toda a organização · 'own' = só os próprios registros. */
export type DataScope = 'all' | 'own'

export function dataScope(user: Profile): DataScope {
  return user.role === 'corretor' ? 'own' : 'all'
}

/** Aplica o escopo do papel a uma lista, comparando o dono de cada registro. */
export function scopeToUser<T>(items: T[], user: Profile, ownerOf: (item: T) => string): T[] {
  if (dataScope(user) === 'all') {
    return items
  }
  return items.filter((item) => ownerOf(item) === user.id)
}

/** O corretor só mexe no que é dele; gestor e admin mexem em tudo da org. */
export function canEditRecord(user: Profile, ownerId: string): boolean {
  return dataScope(user) === 'all' || ownerId === user.id
}

/** Reatribuir responsável por um contato/lead/tarefa. */
export function canReassign(user: Profile): boolean {
  return user.role !== 'corretor'
}

/** Convidar usuários e definir papéis (PRD §4.5). */
export function canManageUsers(user: Profile): boolean {
  return user.role === 'admin' || user.role === 'gestor'
}

/** Editar dados da organização. */
export function canManageOrganization(user: Profile): boolean {
  return user.role === 'admin' || user.role === 'gestor'
}

/** Criar/editar campos personalizados de contato. */
export function canManageCustomFields(user: Profile): boolean {
  return user.role === 'admin' || user.role === 'gestor'
}

/** Criar/reordenar/renomear etapas do funil. */
export function canManageStages(user: Profile): boolean {
  return user.role === 'admin' || user.role === 'gestor'
}

/** Billing, chaves e configs cross-conta — só Admin (PRD §4.5). */
export function canAccessCriticalSettings(user: Profile): boolean {
  return user.role === 'admin'
}

/** Ninguém altera o próprio papel (SPEC §6). */
export function canChangeRoleOf(user: Profile, targetId: string): boolean {
  return canManageUsers(user) && targetId !== user.id
}
