import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Eye, FileText, Folder, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { TableCell, TableRow } from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { RenameDialog } from '@/components/shared/rename-dialog'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { useDeleteNode, useRenameNode } from '@/hooks/use-explorer'
import { formatBytes } from '@/lib/format'
import type { DataroomNode } from '@/types'

interface NodeRowProps {
  dataroomId: string
  node: DataroomNode
  onOpenFolder: (folderId: string) => void
  onViewFile: (node: DataroomNode) => void
}

export function NodeRow({ dataroomId, node, onOpenFolder, onViewFile }: NodeRowProps) {
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const renameNode = useRenameNode(dataroomId)
  const deleteNode = useDeleteNode(dataroomId)

  const isFolder = node.type === 'folder'

  const handleActivate = () => {
    if (isFolder) onOpenFolder(node.id)
    else onViewFile(node)
  }

  return (
    <>
      <TableRow className="cursor-pointer" onClick={handleActivate}>
        <TableCell className="w-full max-w-0">
          <div className="flex min-w-0 items-center gap-2.5">
            {isFolder ? (
              <Folder className="size-4 shrink-0 text-muted-foreground" />
            ) : (
              <FileText className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="truncate font-normal">{node.name}</span>
          </div>
        </TableCell>
        <TableCell className="text-muted-foreground">
          {node.type === 'file' ? formatBytes(node.size) : '—'}
        </TableCell>
        <TableCell className="text-muted-foreground">
          {formatDistanceToNow(new Date(node.updatedAt), { addSuffix: true })}
        </TableCell>
        <TableCell className="w-10" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${node.name}`}>
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {node.type === 'file' && (
                <DropdownMenuItem onSelect={() => onViewFile(node)}>
                  <Eye className="size-4" />
                  View
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
                <Pencil className="size-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setDeleteOpen(true)}>
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      <RenameDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        title={`Rename ${isFolder ? 'folder' : 'file'}`}
        label="Name"
        currentName={node.name}
        onRename={async (name) => {
          try {
            await renameNode.mutateAsync({ nodeId: node.id, name })
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to rename.')
            throw err
          }
        }}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${node.name}"?`}
        description={
          isFolder
            ? 'This permanently deletes the folder and everything inside it. This action cannot be undone.'
            : 'This permanently deletes the file. This action cannot be undone.'
        }
        onConfirm={async () => {
          try {
            await deleteNode.mutateAsync(node.id)
            toast.success(`"${node.name}" deleted.`)
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to delete.')
            throw err
          }
        }}
      />
    </>
  )
}
