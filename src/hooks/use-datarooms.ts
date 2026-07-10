import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as repo from '@/lib/repository'

export const datarooomsKey = ['datarooms'] as const

export function useDatarooms() {
  return useQuery({
    queryKey: datarooomsKey,
    queryFn: repo.listDatarooms,
  })
}

export function useDataroom(id: string | undefined) {
  return useQuery({
    queryKey: ['datarooms', id],
    queryFn: () => repo.getDataroom(id!),
    enabled: !!id,
  })
}

export function useCreateDataroom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => repo.createDataroom(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: datarooomsKey }),
  })
}

export function useRenameDataroom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => repo.renameDataroom(id, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: datarooomsKey }),
  })
}

export function useDeleteDataroom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => repo.deleteDataroom(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: datarooomsKey }),
  })
}
