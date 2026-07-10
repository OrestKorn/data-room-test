import { useEffect, useMemo } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useFileBlob } from '@/hooks/use-explorer'
import type { FileNode } from '@/types'

export function PdfViewerDialog({
  file,
  onOpenChange,
}: {
  file: FileNode | null
  onOpenChange: (open: boolean) => void
}) {
  const { data: blob, isLoading } = useFileBlob(file?.id)

  const objectUrl = useMemo(() => (blob ? URL.createObjectURL(blob) : undefined), [blob])
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  return (
    <Dialog open={!!file} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90vh] w-[95vw] !max-w-4xl flex-col gap-2 p-4">
        <DialogHeader className="flex-row items-center justify-between gap-4 space-y-0">
          <DialogTitle className="truncate">{file?.name}</DialogTitle>
          {objectUrl && (
            <Button asChild variant="outline" size="sm" className="mr-6">
              <a href={objectUrl} download={file?.name}>
                <Download className="size-4" />
                Download
              </a>
            </Button>
          )}
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-border bg-secondary">
          {isLoading ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : objectUrl ? (
            <iframe src={objectUrl} title={file?.name} className="h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Couldn't load this file.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
