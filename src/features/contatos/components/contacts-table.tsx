import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal } from 'lucide-react'

import { TagBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import type { ContactFilters, ContactRow, ContactSortField } from '../types'

type ContactsTableProps = {
  rows: ContactRow[]
  filters: ContactFilters
  onSort: (field: ContactSortField) => void
  onOpenDetail: (id: string) => void
  onEdit: (row: ContactRow) => void
  onDelete: (row: ContactRow) => void
  canEdit: (ownerId: string) => boolean
}

export function ContactsTable({
  rows,
  filters,
  onSort,
  onOpenDetail,
  onEdit,
  onDelete,
  canEdit,
}: ContactsTableProps) {
  function SortButton({ field, children }: { field: ContactSortField; children: string }) {
    const active = filters.sortField === field
    const Icon = !active ? ArrowUpDown : filters.sortDirection === 'asc' ? ArrowUp : ArrowDown

    return (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 h-8 data-[active=true]:text-foreground"
        data-active={active}
        onClick={() => onSort(field)}
        aria-label={`Ordenar por ${children}`}
      >
        {children}
        <Icon className="size-3.5 opacity-60" aria-hidden="true" />
      </Button>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead><SortButton field="name">Nome</SortButton></TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead><SortButton field="source">Origem</SortButton></TableHead>
            <TableHead><SortButton field="owner">Responsável</SortButton></TableHead>
            <TableHead><SortButton field="stage">Etapa atual</SortButton></TableHead>
            <TableHead>Tags</TableHead>
            <TableHead className="w-12 text-right">
              <span className="sr-only">Ações</span>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <Button
                  variant="link"
                  className="h-auto p-0 font-medium"
                  onClick={() => onOpenDetail(row.id)}
                >
                  {row.name}
                </Button>
              </TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">{row.phone}</TableCell>
              <TableCell className="text-muted-foreground">{row.email}</TableCell>
              <TableCell className="whitespace-nowrap">{row.source}</TableCell>
              <TableCell className="whitespace-nowrap">{row.ownerName}</TableCell>
              <TableCell className="whitespace-nowrap">
                {row.currentStageName ?? <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {row.tags.map((tag) => (
                    <TagBadge key={tag}>{tag}</TagBadge>
                  ))}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Ações para ${row.name}`}>
                      <MoreHorizontal aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onOpenDetail(row.id)}>
                      Ver detalhes
                    </DropdownMenuItem>
                    {canEdit(row.ownerId) && (
                      <>
                        <DropdownMenuItem onSelect={() => onEdit(row)}>Editar</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(row)}>
                          Excluir
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
