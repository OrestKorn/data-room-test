import { FolderLock } from 'lucide-react'
import { useDatarooms } from '@/hooks/use-datarooms'
import { CreateDataroomDialog } from '@/components/datarooms/create-dataroom-dialog'
import { DataroomCard } from '@/components/datarooms/dataroom-card'
import { Skeleton } from '@/components/ui/skeleton'

export function DataroomsPage() {
  const { data: datarooms, isLoading } = useDatarooms()

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Datarooms</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Secure spaces for organizing due-diligence documents.
          </p>
        </div>
        <CreateDataroomDialog />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[76px] rounded-xl" />
          ))}
        </div>
      ) : !datarooms || datarooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-center">
          <div className="mb-4 rounded-full bg-secondary p-3">
            <FolderLock className="size-6 text-muted-foreground" />
          </div>
          <p className="font-medium">No datarooms yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Create your first dataroom to start organizing folders and documents.
          </p>
          <div className="mt-6">
            <CreateDataroomDialog />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {datarooms.map((dataroom) => (
            <DataroomCard key={dataroom.id} dataroom={dataroom} />
          ))}
        </div>
      )}
    </div>
  )
}
