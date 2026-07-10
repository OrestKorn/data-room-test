export type NodeType = 'folder' | 'file'

export interface Dataroom {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

interface BaseNode {
  id: string
  dataroomId: string
  parentId: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface FolderNode extends BaseNode {
  type: 'folder'
}

export interface FileNode extends BaseNode {
  type: 'file'
  size: number
  mimeType: string
}

export type DataroomNode = FolderNode | FileNode

export interface PathSegment {
  id: string
  name: string
}
