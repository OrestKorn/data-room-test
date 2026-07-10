import { useState, type DragEvent, type ReactNode } from "react";
import { UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { useUploadFiles } from "@/hooks/use-explorer";
import { DataroomError } from "@/lib/repository";
import { cn } from "@/lib/utils";

export function Dropzone({
  dataroomId,
  parentId,
  children,
}: {
  dataroomId: string;
  parentId: string;
  children: ReactNode;
}) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const uploadFiles = useUploadFiles(dataroomId);

  const handleDragOver = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    const results = await uploadFiles.mutateAsync({ parentId, files });
    for (const { file, result } of results) {
      if (result.status === "rejected") {
        const reason = result.reason;
        toast.error(
          reason instanceof DataroomError
            ? reason.message
            : `Failed to upload "${file.name}".`,
        );
      } else if (result.value.name !== file.name) {
        toast.info(
          `"${file.name}" already existed here — uploaded as "${result.value.name}".`,
        );
      }
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative"
    >
      {children}
      {isDraggingOver && (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-foreground/40 bg-background/90 backdrop-blur-sm",
          )}
        >
          <UploadCloud className="size-8 text-muted-foreground" />
          <p className="font-medium">Drop PDF files to upload</p>
        </div>
      )}
    </div>
  );
}
