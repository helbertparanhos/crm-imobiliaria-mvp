import { FilterX } from 'lucide-react'

import { SearchInput } from '@/components/shared/search-input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { DEFAULT_CONTACT_FILTERS, type ContactFilters, type ContactsMeta } from '../types'

type ContactsFiltersProps = {
  filters: ContactFilters
  onChange: (patch: Partial<ContactFilters>) => void
  meta: ContactsMeta | undefined
}

export function ContactsFilters({ filters, onChange, meta }: ContactsFiltersProps) {
  const hasActiveFilter =
    filters.search !== '' ||
    filters.ownerId !== 'all' ||
    filters.source !== 'all' ||
    filters.tag !== 'all'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        value={filters.search}
        onChange={(search) => onChange({ search })}
        placeholder="Buscar por nome, e-mail ou telefone"
        aria-label="Buscar contatos"
        className="w-full sm:w-80"
      />

      {/* O filtro por responsável só faz sentido para quem vê mais de uma carteira. */}
      {meta?.canReassign && (
        <Select value={filters.ownerId} onValueChange={(ownerId) => onChange({ ownerId })}>
          <SelectTrigger className="w-[190px]" aria-label="Filtrar por responsável">
            <SelectValue placeholder="Responsável" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os responsáveis</SelectItem>
            {meta.owners.map((owner) => (
              <SelectItem key={owner.id} value={owner.id}>
                {owner.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={filters.source} onValueChange={(source) => onChange({ source })}>
        <SelectTrigger className="w-[170px]" aria-label="Filtrar por origem">
          <SelectValue placeholder="Origem" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as origens</SelectItem>
          {meta?.sources.map((source) => (
            <SelectItem key={source} value={source}>
              {source}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.tag} onValueChange={(tag) => onChange({ tag })}>
        <SelectTrigger className="w-[170px]" aria-label="Filtrar por tag">
          <SelectValue placeholder="Tag" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as tags</SelectItem>
          {meta?.tags.map((tag) => (
            <SelectItem key={tag} value={tag}>
              {tag}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilter && (
        <Button variant="ghost" size="sm" onClick={() => onChange(DEFAULT_CONTACT_FILTERS)}>
          <FilterX aria-hidden="true" />
          Limpar filtros
        </Button>
      )}
    </div>
  )
}
