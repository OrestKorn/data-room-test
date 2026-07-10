import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { FolderLock, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { RenameDialog } from '@/components/shared/rename-dialog'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { useDeleteDataroom, useRenameDataroom } from '@/hooks/use-datarooms'
import type { Dataroom } from '@/types'

export function DataroomCard({ dataroom }: { dataroom: Dataroom }) {
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const renameDataroom = useRenameDataroom()
  const deleteDataroom = useDeleteDataroom()

  return (
    <>
      <Card className="group relative transition-colors hover:border-foreground/30">
        <Link to={`/datarooms/${dataroom.id}`} className="absolute inset-0" aria-label={`Open ${dataroom.name}`} />
        <CardContent className="flex items-start gap-3">
          <div className="rounded-md bg-secondary p-2">
            <FolderLock className="size-5 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium leading-tight">{dataroom.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Updated {formatDistanceToNow(new Date(dataroom.updatedAt), { addSuffix: true })}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative z-10 size-8 shrink-0 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100"
                aria-label="Dataroom actions"
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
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
        </CardContent>
      </Card>

      <RenameDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        title="Rename dataroom"
        label="Name"
        currentName={dataroom.name}
        onRename={async (name) => {
          try {
            await renameDataroom.mutateAsync({ id: dataroom.id, name })
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to rename dataroom.')
            throw err
          }
        }}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${dataroom.name}"?`}
        description="This permanently deletes the dataroom and every folder and file inside it. This action cannot be undone."
        onConfirm={async () => {
          try {
            await deleteDataroom.mutateAsync(dataroom.id)
            toast.success(`"${dataroom.name}" deleted.`)
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to delete dataroom.')
            throw err
          }
        }}
      />
    </>
  )
}
