import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useCurrentUser } from '@/lib/session'

import {
  createTask,
  deleteTask,
  getTaskFormData,
  listTasks,
  toggleTaskStatus,
  updateTask,
} from '../repo'
import type { TaskFilter, TaskInput } from '../types'

export const taskKeys = {
  list: (userId: string, filter: TaskFilter) => ['tasks', userId, 'list', filter] as const,
  formData: (userId: string) => ['tasks', userId, 'form-data'] as const,
}

export function useTasks(filter: TaskFilter) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: taskKeys.list(user.id, filter),
    queryFn: () => listTasks(filter),
  })
}

export function useTaskFormData() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: taskKeys.formData(user.id),
    queryFn: () => getTaskFormData(),
  })
}

/** Tarefas aparecem no histórico do contato e nos KPIs do dashboard. */
function useInvalidateTasks() {
  const queryClient = useQueryClient()

  return () => {
    for (const key of [['tasks'], ['contacts'], ['dashboard']]) {
      void queryClient.invalidateQueries({ queryKey: key })
    }
  }
}

export function useCreateTask() {
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: (input: TaskInput) => createTask(input),
    onSuccess: (task) => {
      invalidate()
      toast.success(`Tarefa "${task.title}" criada.`)
    },
    onError: () => {
      toast.error('Não foi possível criar a tarefa.')
    },
  })
}

export function useUpdateTask() {
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TaskInput }) => updateTask(id, input),
    onSuccess: () => {
      invalidate()
      toast.success('Tarefa atualizada.')
    },
    onError: () => {
      toast.error('Não foi possível salvar a tarefa.')
    },
  })
}

export function useToggleTask() {
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: (id: string) => toggleTaskStatus(id),
    onSuccess: (task) => {
      invalidate()
      toast.success(
        task.status === 'concluida' ? 'Tarefa concluída.' : 'Tarefa reaberta.',
      )
    },
    onError: () => {
      toast.error('Não foi possível alterar a tarefa.')
    },
  })
}

export function useDeleteTask() {
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      invalidate()
      toast.success('Tarefa excluída.')
    },
    onError: () => {
      toast.error('Não foi possível excluir a tarefa.')
    },
  })
}
