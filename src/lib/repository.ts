import { v4 as uuid } from 'uuid'
import { getDB } from '@/lib/db'
import { resolveUniqueName } from '@/lib/name-utils'
import type { Dataroom, DataroomNode, FileNode, FolderNode, PathSegment } from '@/types'

export class DataroomError extends Error {}

export const ACCEPTED_FILE_TYPE = 'application/pdf'
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024

function now() {
  return new Date().toISOString()
}

function assertValidName(name: string) {
  const trimmed = name.trim()
  if (!trimmed) throw new DataroomError('Name cannot be empty.')
  if (trimmed.length > 255) throw new DataroomError('Name is too long.')
  if (/[/\\]/.test(trimmed)) throw new DataroomError('Name cannot contain "/" or "\\".')
  return trimmed
}

export async function listDatarooms(): Promise<Dataroom[]> {
  const db = await getDB()
  const all = await db.getAll('datarooms')
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getDataroom(id: string): Promise<Dataroom | undefined> {
  const db = await getDB()
  return db.get('datarooms', id)
}

export async function createDataroom(name: string): Promise<Dataroom> {
  const trimmed = assertValidName(name)
  const db = await getDB()
  const existing = await db.getAll('datarooms')
  const uniqueName = resolveUniqueName(
    trimmed,
    existing.map((d) => d.name),
  )
  const dataroom: Dataroom = {
    id: uuid(),
    name: uniqueName,
    createdAt: now(),
    updatedAt: now(),
  }
  await db.put('datarooms', dataroom)
  return dataroom
}

export async function renameDataroom(id: string, name: string): Promise<Dataroom> {
  const trimmed = assertValidName(name)
  const db = await getDB()
  const dataroom = await db.get('datarooms', id)
  if (!dataroom) throw new DataroomError('Dataroom not found.')

  const siblings = (await db.getAll('datarooms')).filter((d) => d.id !== id)
  const uniqueName = resolveUniqueName(
    trimmed,
    siblings.map((d) => d.name),
  )
  const updated: Dataroom = { ...dataroom, name: uniqueName, updatedAt: now() }
  await db.put('datarooms', updated)
  return updated
}

export async function deleteDataroom(id: string): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(['datarooms', 'nodes', 'blobs'], 'readwrite')

  const nodes = await tx.objectStore('nodes').index('by-dataroom').getAll(id)
  await Promise.all(
    nodes.flatMap((node) => [
      tx.objectStore('nodes').delete(node.id),
      node.type === 'file' ? tx.objectStore('blobs').delete(node.id) : Promise.resolve(),
    ]),
  )
  await tx.objectStore('datarooms').delete(id)
  await tx.done
}

export async function listChildren(dataroomId: string, parentId: string): Promise<DataroomNode[]> {
  const db = await getDB()
  const children = await db.getAllFromIndex('nodes', 'by-parent', parentId)
  return children
    .filter((n) => n.dataroomId === dataroomId)
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
      return a.name.localeCompare(b.name)
    })
}

export async function getNode(nodeId: string): Promise<DataroomNode | undefined> {
  const db = await getDB()
  return db.get('nodes', nodeId)
}

export async function createFolder(
  dataroomId: string,
  parentId: string,
  name: string,
): Promise<FolderNode> {
  const trimmed = assertValidName(name)
  const siblings = await listChildren(dataroomId, parentId)
  const uniqueName = resolveUniqueName(
    trimmed,
    siblings.map((n) => n.name),
  )

  const folder: FolderNode = {
    id: uuid(),
    dataroomId,
    parentId,
    type: 'folder',
    name: uniqueName,
    createdAt: now(),
    updatedAt: now(),
  }

  const db = await getDB()
  await db.put('nodes', folder)
  await touchDataroom(dataroomId)
  return folder
}

export async function uploadFile(
  dataroomId: string,
  parentId: string,
  file: File,
): Promise<FileNode> {
  const isPdf = file.type === ACCEPTED_FILE_TYPE || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    throw new DataroomError('Only PDF files are supported.')
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new DataroomError(
      `"${file.name}" is too large. The maximum file size is ${MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB.`,
    )
  }

  const trimmed = assertValidName(file.name)
  const siblings = await listChildren(dataroomId, parentId)
  const uniqueName = resolveUniqueName(
    trimmed,
    siblings.map((n) => n.name),
  )

  const fileNode: FileNode = {
    id: uuid(),
    dataroomId,
    parentId,
    type: 'file',
    name: uniqueName,
    size: file.size,
    mimeType: ACCEPTED_FILE_TYPE,
    createdAt: now(),
    updatedAt: now(),
  }

  const db = await getDB()
  const tx = db.transaction(['nodes', 'blobs'], 'readwrite')
  await tx.objectStore('nodes').put(fileNode)
  await tx.objectStore('blobs').put(file, fileNode.id)
  await tx.done
  await touchDataroom(dataroomId)
  return fileNode
}

export async function renameNode(nodeId: string, name: string): Promise<DataroomNode> {
  const trimmed = assertValidName(name)
  const db = await getDB()
  const node = await db.get('nodes', nodeId)
  if (!node) throw new DataroomError('Item not found.')

  const siblings = (await listChildren(node.dataroomId, node.parentId)).filter(
    (n) => n.id !== nodeId,
  )
  const uniqueName = resolveUniqueName(
    trimmed,
    siblings.map((n) => n.name),
  )

  const updated = { ...node, name: uniqueName, updatedAt: now() } as DataroomNode
  await db.put('nodes', updated)
  await touchDataroom(node.dataroomId)
  return updated
}

async function collectDescendantIds(dataroomId: string, folderId: string): Promise<string[]> {
  const db = await getDB()
  const ids: string[] = []
  let frontier = [folderId]
  while (frontier.length > 0) {
    const childLists = await Promise.all(
      frontier.map((id) => db.getAllFromIndex('nodes', 'by-parent', id)),
    )
    const children = childLists.flat().filter((n) => n.dataroomId === dataroomId)
    ids.push(...children.map((c) => c.id))
    frontier = children.map((c) => c.id)
  }
  return ids
}

export async function deleteNode(nodeId: string): Promise<void> {
  const db = await getDB()
  const node = await db.get('nodes', nodeId)
  if (!node) return

  const idsToDelete =
    node.type === 'folder' ? [nodeId, ...(await collectDescendantIds(node.dataroomId, nodeId))] : [nodeId]

  const tx = db.transaction(['nodes', 'blobs'], 'readwrite')
  const allNodes = await Promise.all(idsToDelete.map((id) => tx.objectStore('nodes').get(id)))
  await Promise.all(
    idsToDelete.flatMap((id, i) => {
      const n = allNodes[i]
      return [
        tx.objectStore('nodes').delete(id),
        n?.type === 'file' ? tx.objectStore('blobs').delete(id) : Promise.resolve(),
      ]
    }),
  )
  await tx.done
  await touchDataroom(node.dataroomId)
}

export async function getFileBlob(nodeId: string): Promise<Blob | undefined> {
  const db = await getDB()
  return db.get('blobs', nodeId)
}

export async function getPath(node: DataroomNode): Promise<PathSegment[]> {
  const db = await getDB()
  const segments: PathSegment[] = []
  let currentParentId = node.parentId
  while (currentParentId !== node.dataroomId) {
    const parent = await db.get('nodes', currentParentId)
    if (!parent) break
    segments.unshift({ id: parent.id, name: parent.name })
    currentParentId = parent.parentId
  }
  return segments
}

export async function searchNodes(
  dataroomId: string,
  query: string,
): Promise<Array<{ node: DataroomNode; path: PathSegment[] }>> {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return []

  const db = await getDB()
  const allNodes = await db.getAllFromIndex('nodes', 'by-dataroom', dataroomId)
  const matches = allNodes.filter((n) => n.name.toLowerCase().includes(trimmed))

  return Promise.all(
    matches.map(async (node) => ({ node, path: await getPath(node) })),
  )
}

async function touchDataroom(dataroomId: string): Promise<void> {
  const db = await getDB()
  const dataroom = await db.get('datarooms', dataroomId)
  if (!dataroom) return
  await db.put('datarooms', { ...dataroom, updatedAt: now() })
}
