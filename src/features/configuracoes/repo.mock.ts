import {
  canAccessCriticalSettings,
  canChangeRoleOf,
  canManageCustomFields,
  canManageOrganization,
  canManageStages,
  canManageUsers,
} from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import { clone, db, nextId } from '@/mocks/db'
import { simulateRead, simulateWrite } from '@/mocks/latency'
import type { CustomFieldDef, PipelineStage, Profile, Role } from '@/types'

import type { CustomFieldInput, InviteUserInput, ProfileInput, SettingsData } from './types'

/** Cores disponíveis para novas etapas, na ordem em que são consumidas. */
const STAGE_COLORS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const

function slugify(label: string): string {
  return label
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export async function getSettings(): Promise<SettingsData> {
  const user = getCurrentUser()

  return simulateRead(
    clone({
      organization: db.organization,
      profile: user,
      users: [...db.profiles].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      customFieldDefs: [...db.customFieldDefs].sort((a, b) => a.order - b.order),
      stages: [...db.stages].sort((a, b) => a.order - b.order),
      permissions: {
        canManageOrganization: canManageOrganization(user),
        canManageUsers: canManageUsers(user),
        canManageCustomFields: canManageCustomFields(user),
        canManageStages: canManageStages(user),
        canAccessCriticalSettings: canAccessCriticalSettings(user),
      },
    }),
  )
}

// --- Conta -----------------------------------------------------------------

export async function updateOrganizationName(name: string): Promise<void> {
  db.organization.name = name
  await simulateWrite(null)
}

// --- Perfil do próprio usuário ---------------------------------------------

export async function updateOwnProfile(input: ProfileInput): Promise<Profile> {
  const user = getCurrentUser()
  const profile = db.profiles.find((p) => p.id === user.id)

  if (!profile) {
    throw new Error('Perfil não encontrado')
  }

  profile.name = input.name
  profile.email = input.email

  return simulateWrite(clone(profile))
}

// --- Usuários e papéis ------------------------------------------------------

export async function inviteUser(input: InviteUserInput): Promise<Profile> {
  const user = getCurrentUser()

  const profile: Profile = {
    id: nextId('prof'),
    organizationId: user.organizationId,
    name: input.name,
    email: input.email,
    // Só Admin cria outro Admin; Gestor convida no máximo Gestor/Corretor.
    role: user.role === 'admin' ? input.role : input.role === 'admin' ? 'gestor' : input.role,
    active: true,
    createdAt: new Date().toISOString(),
  }

  db.profiles.push(profile)

  return simulateWrite(clone(profile))
}

export async function updateUserRole(targetId: string, role: Role): Promise<Profile> {
  const user = getCurrentUser()

  // Ninguém altera o próprio papel (SPEC §6).
  if (!canChangeRoleOf(user, targetId)) {
    throw new Error('Você não pode alterar este papel')
  }

  const profile = db.profiles.find((p) => p.id === targetId)

  if (!profile) {
    throw new Error('Usuário não encontrado')
  }

  profile.role = role

  return simulateWrite(clone(profile))
}

export async function toggleUserActive(targetId: string): Promise<Profile> {
  const user = getCurrentUser()

  if (targetId === user.id) {
    throw new Error('Você não pode desativar a si mesmo')
  }

  const profile = db.profiles.find((p) => p.id === targetId)

  if (!profile) {
    throw new Error('Usuário não encontrado')
  }

  profile.active = !profile.active

  return simulateWrite(clone(profile))
}

// --- Campos personalizados --------------------------------------------------

export async function createCustomField(input: CustomFieldInput): Promise<CustomFieldDef> {
  const user = getCurrentUser()
  const highestOrder = db.customFieldDefs.reduce((max, def) => Math.max(max, def.order), 0)

  const def: CustomFieldDef = {
    id: nextId('cf'),
    organizationId: user.organizationId,
    entity: 'contact',
    key: slugify(input.label) || nextId('campo'),
    label: input.label,
    type: input.type,
    options: input.type === 'select' ? input.options : [],
    order: highestOrder + 1,
  }

  db.customFieldDefs.push(def)

  return simulateWrite(clone(def))
}

export async function deleteCustomField(id: string): Promise<void> {
  const index = db.customFieldDefs.findIndex((def) => def.id === id)

  if (index >= 0) {
    const [removed] = db.customFieldDefs.splice(index, 1)

    // Some também o valor guardado em cada contato.
    if (removed) {
      for (const contact of db.contacts) {
        delete contact.customFields[removed.key]
      }
    }
  }

  await simulateWrite(null)
}

// --- Etapas do funil --------------------------------------------------------

export async function createStage(name: string): Promise<PipelineStage> {
  const user = getCurrentUser()
  const openStages = db.stages.filter((s) => !s.isWon && !s.isLost)
  const highestOpenOrder = openStages.reduce((max, s) => Math.max(max, s.order), 0)

  const stage: PipelineStage = {
    id: nextId('stage'),
    organizationId: user.organizationId,
    name,
    order: highestOpenOrder + 1,
    color: STAGE_COLORS[db.stages.length % STAGE_COLORS.length] ?? 'chart-1',
    isWon: false,
    isLost: false,
  }

  // A nova etapa entra antes das de fechamento; as seguintes descem uma posição.
  for (const other of db.stages) {
    if (other.order >= stage.order) {
      other.order += 1
    }
  }

  db.stages.push(stage)

  return simulateWrite(clone(stage))
}

export async function renameStage(id: string, name: string): Promise<PipelineStage> {
  const stage = db.stages.find((s) => s.id === id)

  if (!stage) {
    throw new Error('Etapa não encontrada')
  }

  stage.name = name

  return simulateWrite(clone(stage))
}

/** Reordena trocando de lugar com a etapa vizinha. */
export async function moveStage(id: string, direction: 'up' | 'down'): Promise<void> {
  const ordered = [...db.stages].sort((a, b) => a.order - b.order)
  const index = ordered.findIndex((s) => s.id === id)
  const neighbourIndex = direction === 'up' ? index - 1 : index + 1

  const current = ordered[index]
  const neighbour = ordered[neighbourIndex]

  if (current && neighbour) {
    const currentOrder = current.order
    current.order = neighbour.order
    neighbour.order = currentOrder
  }

  await simulateWrite(null)
}

export async function deleteStage(id: string): Promise<void> {
  const leadsInStage = db.leads.filter((lead) => lead.stageId === id).length

  if (leadsInStage > 0) {
    throw new Error(
      `Esta etapa ainda tem ${leadsInStage} lead(s). Mova-os antes de excluí-la.`,
    )
  }

  const index = db.stages.findIndex((s) => s.id === id)

  if (index >= 0) {
    db.stages.splice(index, 1)
  }

  await simulateWrite(null)
}
