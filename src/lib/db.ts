import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Dataroom, DataroomNode } from '@/types'

interface DataroomSchema extends DBSchema {
  datarooms: {
    key: string
    value: Dataroom
  }
  nodes: {
    key: string
    value: DataroomNode
    indexes: {
      'by-parent': string
      'by-dataroom': string
    }
  }
  blobs: {
    key: string
    value: Blob
  }
}

const DB_NAME = 'dataroom-app'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<DataroomSchema>> | null = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<DataroomSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('datarooms', { keyPath: 'id' })

        const nodes = db.createObjectStore('nodes', { keyPath: 'id' })
        nodes.createIndex('by-parent', 'parentId')
        nodes.createIndex('by-dataroom', 'dataroomId')

        db.createObjectStore('blobs')
      },
    })
  }
  return dbPromise
}
