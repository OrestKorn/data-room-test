import { useRef } from 'react'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useUploadFiles } from '@/hooks/use-explorer'
import { DataroomError } from '@/lib/repository'

export function UploadButton({ dataroomId, parentId }: { dataroomId: string; parentId: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const uploadFiles = useUploadFiles(dataroomId)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const results = await uploadFiles.mutateAsync({ parentId, files: Array.from(files) })

    for (const { file, result } of results) {
      if (result.status === 'rejected') {
        const reason = result.reason
        toast.error(reason instanceof DataroomError ? reason.message : `Failed to upload "${file.name}".`)
      } else if (result.value.name !== file.name) {
        toast.info(`"${file.name}" already existed here — uploaded as "${result.value.name}".`)
      }
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <Button onClick={() => inputRef.current?.click()} disabled={uploadFiles.isPending}>
        <Upload className="size-4" />
        {uploadFiles.isPending ? 'Uploading…' : 'Upload PDF'}
      </Button>
    </>
  )
}
