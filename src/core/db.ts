/**
 * IndexedDB-layer: хранение скачанного контента (конспекты, вопросы) для автономной работы (оффлайн-режим)
 * и кэш прогресса. Для малых настроек используется LocalStorage (через zustand persist).
 */

const DB_NAME = 'bioverce-db'
const DB_VERSION = 1
const STORE_CONTENT = 'content'
const STORE_PROGRESS = 'progress'

let dbPromise: Promise<IDBDatabase | null> | null = null

export function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_CONTENT)) {
        db.createObjectStore(STORE_CONTENT, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
        db.createObjectStore(STORE_PROGRESS, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

async function put(store: string, value: { id: string }): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(value as never)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function getAll<T>(store: string): Promise<T[]> {
  const db = await openDb()
  if (!db) return []
  return new Promise<T[]>((resolve, reject) => {
    const tx = db.transaction(store, 'readonly')
    const req = tx.objectStore(store).getAll()
    req.onsuccess = () => resolve(req.result as T[])
    req.onerror = () => reject(req.error)
  })
}

async function clearStore(store: string): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).clear()
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/** Сохранение адаптированного контента для离线-доступа */
export async function cacheContent(entries: { id: string; kind: string; data: unknown }[]): Promise<void> {
  for (const e of entries) {
    await put(STORE_CONTENT, { id: `${e.kind}:${e.id}`, kind: e.kind, data: e.data } as never)
  }
}

export async function getCachedContent<T>(kind: string, id: string): Promise<T | null> {
  const all = await getAll<{ id: string; kind: string; data: T }>(STORE_CONTENT)
  const hit = all.find((x) => x.id === `${kind}:${id}`)
  return hit ? hit.data : null
}

export async function getAllCachedContent(kind: string): Promise<{ id: string; data: unknown }[]> {
  const all = await getAll<{ id: string; kind: string; data: unknown }>(STORE_CONTENT)
  return all.filter((x) => x.kind === kind)
}

/** Кэш прогресса (синхронизация при возврате в сеть) */
export async function saveProgressSnapshot(snapshot: unknown): Promise<void> {
  await put(STORE_PROGRESS, { id: 'snapshot', data: snapshot } as never)
}

export async function loadProgressSnapshot<T>(): Promise<T | null> {
  const all = await getAll<{ id: string; data: T }>(STORE_PROGRESS)
  const hit = all.find((x) => x.id === 'snapshot')
  return hit ? hit.data : null
}

export async function clearCache(): Promise<{ content: number }> {
  const before = (await getAllCachedContent('*')).length
  await clearStore(STORE_CONTENT)
  return { content: before }
}

export async function cacheSize(): Promise<number> {
  const all = await getAll(STORE_CONTENT)
  let size = 0
  for (const item of all) {
    try {
      size += JSON.stringify(item).length
    } catch {
      /* ignore */
    }
  }
  return size
}
