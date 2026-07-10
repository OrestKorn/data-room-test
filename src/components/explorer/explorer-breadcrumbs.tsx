import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import type { PathSegment } from '@/types'

interface ExplorerBreadcrumbsProps {
  dataroomName: string
  ancestors: PathSegment[]
  currentFolder?: PathSegment
  onNavigate: (folderId: string | null) => void
}

export function ExplorerBreadcrumbs({
  dataroomName,
  ancestors,
  currentFolder,
  onNavigate,
}: ExplorerBreadcrumbsProps) {
  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap overflow-x-auto">
        <BreadcrumbItem>
          {currentFolder || ancestors.length > 0 ? (
            <BreadcrumbLink asChild>
              <button type="button" onClick={() => onNavigate(null)} className="cursor-pointer">
                {dataroomName}
              </button>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage>{dataroomName}</BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {ancestors.map((segment) => (
          <span key={segment.id} className="flex items-center gap-1.5">
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <button type="button" onClick={() => onNavigate(segment.id)} className="cursor-pointer">
                  {segment.name}
                </button>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </span>
        ))}
        {currentFolder && (
          <span className="flex items-center gap-1.5">
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[200px] truncate">{currentFolder.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </span>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
