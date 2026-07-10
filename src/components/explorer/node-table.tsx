import { FolderOpen } from 'lucide-react'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { NodeRow } from '@/components/explorer/node-row'
import { Skeleton } from '@/components/ui/skeleton'
import type { DataroomNode } from '@/types'

interface NodeTableProps {
  dataroomId: string
  nodes: DataroomNode[] | undefined
  isLoading: boolean
  onOpenFolder: (folderId: string) => void
  onViewFile: (node: DataroomNode) => void
}

export function NodeTable({ dataroomId, nodes, isLoading, onOpenFolder, onViewFile }: NodeTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 rounded-lg border border-border p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    )
  }

  if (!nodes || nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
        <div className="mb-4 rounded-full bg-secondary p-3">
          <FolderOpen className="size-6 text-muted-foreground" />
        </div>
        <p className="font-medium">This folder is empty</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Create a folder or upload a PDF to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead className="w-28">Size</TableHead>
            <TableHead className="w-40">Updated</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {nodes.map((node) => (
            <NodeRow
              key={node.id}
              dataroomId={dataroomId}
              node={node}
              onOpenFolder={onOpenFolder}
              onViewFile={onViewFile}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
