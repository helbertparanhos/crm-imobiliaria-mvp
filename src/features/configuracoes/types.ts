import type {
  CustomFieldDef,
  CustomFieldType,
  Organization,
  PipelineStage,
  Profile,
  Role,
} from '@/types'

/** O que o papel atual pode fazer nesta tela (PRD §4.5). */
export type SettingsPermissions = {
  canManageOrganization: boolean
  canManageUsers: boolean
  canManageCustomFields: boolean
  canManageStages: boolean
  canAccessCriticalSettings: boolean
}

export type SettingsData = {
  organization: Organization
  profile: Profile
  users: Profile[]
  customFieldDefs: CustomFieldDef[]
  stages: PipelineStage[]
  permissions: SettingsPermissions
}

export type ProfileInput = {
  name: string
  email: string
}

export type InviteUserInput = {
  name: string
  email: string
  role: Role
}

export type CustomFieldInput = {
  label: string
  type: CustomFieldType
  /** Só usado quando `type === 'select'`. */
  options: string[]
}
