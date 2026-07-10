import { FileText, Folder, SearchX } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import type { DataroomNode, PathSegment } from '@/types'

interface SearchResultsProps {
  dataroomName: string
  query: string
  results: Array<{ node: DataroomNode; path: PathSegment[] }> | undefined
  isLoading: boolean
  onOpenFolder: (folderId: string) => void
  onViewFile: (node: DataroomNode) => void
}

export function SearchResults({
  dataroomName,
  query,
  results,
  isLoading,
  onOpenFolder,
  onViewFile,
}: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 rounded-lg border border-border p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    )
  }

  if (!results || results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
        <div className="mb-4 rounded-full bg-secondary p-3">
          <SearchX className="size-6 text-muted-foreground" />
        </div>
        <p className="font-medium">No results for "{query}"</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Try a different name, or check the spelling.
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
            <TableHead>Location</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map(({ node, path }) => (
            <TableRow
              key={node.id}
              className="cursor-pointer"
              onClick={() => (node.type === 'folder' ? onOpenFolder(node.id) : onViewFile(node))}
            >
              <TableCell className="w-64 max-w-64">
                <div className="flex min-w-0 items-center gap-2.5">
                  {node.type === 'folder' ? (
                    <Folder className="size-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className="truncate">{node.name}</span>
                </div>
              </TableCell>
              <TableCell className="w-full max-w-0 truncate text-muted-foreground">
                {[dataroomName, ...path.map((p) => p.name)].join(' / ')}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
