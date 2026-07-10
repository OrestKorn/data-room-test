import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useDataroom } from '@/hooks/use-datarooms'
import { useChildren, useNode, useNodePath, useSearch } from '@/hooks/use-explorer'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { ExplorerBreadcrumbs } from '@/components/explorer/explorer-breadcrumbs'
import { CreateFolderDialog } from '@/components/explorer/create-folder-dialog'
import { UploadButton } from '@/components/explorer/upload-button'
import { SearchBar } from '@/components/explorer/search-bar'
import { NodeTable } from '@/components/explorer/node-table'
import { SearchResults } from '@/components/explorer/search-results'
import { Dropzone } from '@/components/explorer/dropzone'
import { PdfViewerDialog } from '@/components/explorer/pdf-viewer-dialog'
import { Button } from '@/components/ui/button'
import type { DataroomNode, FileNode } from '@/types'

export function ExplorerPage() {
  const { dataroomId } = useParams<{ dataroomId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const folderParam = searchParams.get('folder')
  const currentFolderId = folderParam || dataroomId!

  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 200)
  const [viewingFile, setViewingFile] = useState<FileNode | null>(null)

  const { data: dataroom, isLoading: dataroomLoading } = useDataroom(dataroomId)
  const isAtRoot = currentFolderId === dataroomId
  const { data: currentFolder, isLoading: folderLoading, isFetched: folderFetched } = useNode(
    isAtRoot ? undefined : currentFolderId,
  )
  const { data: ancestors } = useNodePath(currentFolder)
  const { data: children, isLoading: childrenLoading } = useChildren(dataroomId!, currentFolderId)
  const { data: searchResults, isLoading: searchLoading } = useSearch(dataroomId!, debouncedQuery)

  const folderIsInvalid =
    !isAtRoot && folderFetched && (!currentFolder || currentFolder.dataroomId !== dataroomId)
  useEffect(() => {
    if (folderIsInvalid) setSearchParams({}, { replace: true })
  }, [folderIsInvalid, setSearchParams])

  const handleNavigate = (folderId: string | null) => {
    setQuery('')
    if (!folderId || folderId === dataroomId) {
      setSearchParams({})
    } else {
      setSearchParams({ folder: folderId })
    }
  }

  const handleOpenFolder = (folderId: string) => handleNavigate(folderId)

  const handleViewFile = (node: DataroomNode) => {
    if (node.type === 'file') setViewingFile(node)
  }

  const isSearching = debouncedQuery.trim().length > 0

  const breadcrumbAncestors = useMemo(() => ancestors ?? [], [ancestors])

  if (dataroomLoading || folderIsInvalid) return null

  if (!dataroom) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="font-medium">Dataroom not found</p>
        <p className="mt-1 text-sm text-muted-foreground">It may have been deleted.</p>
        <Button variant="outline" className="mt-6" onClick={() => navigate('/')}>
          <ArrowLeft className="size-4" />
          Back to Datarooms
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="inline size-3.5 -translate-y-px" /> All Datarooms
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ExplorerBreadcrumbs
          dataroomName={dataroom.name}
          ancestors={breadcrumbAncestors}
          currentFolder={!isAtRoot && currentFolder ? { id: currentFolder.id, name: currentFolder.name } : undefined}
          onNavigate={handleNavigate}
        />
        <SearchBar value={query} onChange={setQuery} />
      </div>

      <div className="mb-4 flex items-center gap-2">
        <CreateFolderDialog dataroomId={dataroomId!} parentId={currentFolderId} />
        <UploadButton dataroomId={dataroomId!} parentId={currentFolderId} />
      </div>

      {isSearching ? (
        <SearchResults
          dataroomName={dataroom.name}
          query={debouncedQuery}
          results={searchResults}
          isLoading={searchLoading}
          onOpenFolder={handleOpenFolder}
          onViewFile={handleViewFile}
        />
      ) : (
        <Dropzone dataroomId={dataroomId!} parentId={currentFolderId}>
          <NodeTable
            dataroomId={dataroomId!}
            nodes={children}
            isLoading={childrenLoading || (!isAtRoot && folderLoading)}
            onOpenFolder={handleOpenFolder}
            onViewFile={handleViewFile}
          />
        </Dropzone>
      )}

      <PdfViewerDialog file={viewingFile} onOpenChange={(open) => !open && setViewingFile(null)} />
    </div>
  )
}
