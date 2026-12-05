import type { BackupRecord, Project, StoredAsset } from '../types'

const DB_NAME = 'internity-wrapped'
let dbp: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1)
      r.onupgradeneeded = () => {
        const db = r.result
        if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('assets')) db.createObjectStore('assets', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('backups')) db.createObjectStore('backups', { keyPath: 'key' })
      }
      r.onsuccess = () => res(r.result)
      r.onerror = () => rej(r.error)
    })
  }
  return dbp
}

async function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise<T>((res, rej) => {
    const t = db.transaction(store, mode)
    const rq = fn(t.objectStore(store))
    t.oncomplete = () => res(rq.result)
    t.onerror = () => rej(t.error)
    t.onabort = () => rej(t.error)
  })
}

export const listProjects = async (): Promise<Project[]> =>
  (await run<Project[]>('projects', 'readonly', (s) => s.getAll())).sort((a, b) => b.updatedAt - a.updatedAt)
export const getProject = (id: string) => run<Project | undefined>('projects', 'readonly', (s) => s.get(id))
export const putProject = (p: Project) => run('projects', 'readwrite', (s) => s.put(p))
export const deleteProject = (id: string) => run('projects', 'readwrite', (s) => s.delete(id))

export const putAsset = (id: string, blob: Blob) =>
  run('assets', 'readwrite', (s) => s.put({ id, blob, type: blob.type, createdAt: Date.now() } satisfies StoredAsset))
export const getAsset = (id: string) => run<StoredAsset | undefined>('assets', 'readonly', (s) => s.get(id))
export const deleteAsset = (id: string) => run('assets', 'readwrite', (s) => s.delete(id))

export async function putBackup(p: Project) {
  const rec: BackupRecord = { key: `${p.id}:${Date.now()}`, projectId: p.id, at: Date.now(), project: p }
  await run('backups', 'readwrite', (s) => s.put(rec))
  const all = await listBackups(p.id)
  for (const old of all.slice(8)) await run('backups', 'readwrite', (s) => s.delete(old.key))
}
export async function listBackups(projectId: string): Promise<BackupRecord[]> {
  const all = await run<BackupRecord[]>('backups', 'readonly', (s) => s.getAll())
  return all.filter((b) => b.projectId === projectId).sort((a, b) => b.at - a.at)
}
