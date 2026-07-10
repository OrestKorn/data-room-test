import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as repo from '@/lib/repository'
import type { DataroomNode } from '@/types'

export function nodesKey(dataroomId: string, parentId?: string) {
  return parentId ? (['nodes', dataroomId, parentId] as const) : (['nodes', dataroomId] as const)
}

export function useChildren(dataroomId: string, parentId: string) {
  return useQuery({
    queryKey: nodesKey(dataroomId, parentId),
    queryFn: () => repo.listChildren(dataroomId, parentId),
  })
}

export function useNode(nodeId: string | undefined) {
  return useQuery({
    queryKey: ['node', nodeId],
    queryFn: () => repo.getNode(nodeId!),
    enabled: !!nodeId,
  })
}

export function useNodePath(node: DataroomNode | undefined) {
  return useQuery({
    queryKey: ['path', node?.id],
    queryFn: () => repo.getPath(node!),
    enabled: !!node,
  })
}

export function useSearch(dataroomId: string, query: string) {
  return useQuery({
    queryKey: ['search', dataroomId, query],
    queryFn: () => repo.searchNodes(dataroomId, query),
    enabled: query.trim().length > 0,
  })
}

export function useFileBlob(nodeId: string | undefined) {
  return useQuery({
    queryKey: ['blob', nodeId],
    queryFn: () => repo.getFileBlob(nodeId!),
    enabled: !!nodeId,
    staleTime: Infinity,
  })
}

function invalidateDataroomNodes(queryClient: ReturnType<typeof useQueryClient>, dataroomId: string) {
  queryClient.invalidateQueries({ queryKey: nodesKey(dataroomId), exact: false })
  queryClient.invalidateQueries({ queryKey: ['search', dataroomId], exact: false })
  queryClient.invalidateQueries({ queryKey: ['node'], exact: false })
  queryClient.invalidateQueries({ queryKey: ['path'], exact: false })
}

export function useCreateFolder(dataroomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ parentId, name }: { parentId: string; name: string }) =>
      repo.createFolder(dataroomId, parentId, name),
    onSuccess: () => invalidateDataroomNodes(queryClient, dataroomId),
  })
}

export function useUploadFiles(dataroomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ parentId, files }: { parentId: string; files: File[] }) => {
      const results = await Promise.allSettled(
        files.map((file) => repo.uploadFile(dataroomId, parentId, file)),
      )
      return results.map((result, i) => ({ file: files[i], result }))
    },
    onSuccess: () => invalidateDataroomNodes(queryClient, dataroomId),
  })
}

export function useRenameNode(dataroomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ nodeId, name }: { nodeId: string; name: string }) => repo.renameNode(nodeId, name),
    onSuccess: () => invalidateDataroomNodes(queryClient, dataroomId),
  })
}

export function useDeleteNode(dataroomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (nodeId: string) => repo.deleteNode(nodeId),
    onSuccess: () => invalidateDataroomNodes(queryClient, dataroomId),
  })
}
