interface CachedText {
  key: string
  body: string
  byteLength: number
  contentHash: string
  contentVersion: number
  savedAt: number
}
const DATABASE = 'novel-reader-cache-v1'
const STORE = 'chapterText'
let databasePromise: Promise<IDBDatabase> | undefined
const makeKey = (ownerScope: string, bookId: string, chapterId: string) => ownerScope + '::' + bookId + '::' + chapterId
const database = (): Promise<IDBDatabase> => {
  if (databasePromise) return databasePromise
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('IndexedDB 打开失败'))
    request.onblocked = () => reject(new Error('IndexedDB 正在升级，请关闭其他标签页后重试'))
  })
  return databasePromise
}
export const saveNovelText = async (
  ownerScope: string,
  bookId: string,
  chapterId: string,
  body: string,
  contentHash: string,
  contentVersion = 1,
): Promise<number> => {
  const db = await database()
  const byteLength = new TextEncoder().encode(body).byteLength
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    const record: CachedText = {
      key: makeKey(ownerScope, bookId, chapterId),
      body,
      byteLength,
      contentHash,
      contentVersion,
      savedAt: Date.now(),
    }
    transaction.objectStore(STORE).put(record)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 写入失败'))
    transaction.onabort = () => reject(transaction.error || new Error('IndexedDB 写入中断'))
  })
  return byteLength
}
export const readNovelText = async (ownerScope: string, bookId: string, chapterId: string): Promise<CachedText | null> => {
  const db = await database()
  return new Promise((resolve, reject) => {
    const request = db
      .transaction(STORE, 'readonly')
      .objectStore(STORE)
      .get(makeKey(ownerScope, bookId, chapterId))
    request.onsuccess = () => resolve((request.result as CachedText | undefined) || null)
    request.onerror = () => reject(request.error || new Error('IndexedDB 读取失败'))
  })
}
export const removeNovelTextChapter = async (ownerScope: string, bookId: string, chapterId: string): Promise<void> => {
  const db = await database()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    transaction.objectStore(STORE).delete(makeKey(ownerScope, bookId, chapterId))
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 单章清理失败'))
  })
}
export const removeNovelText = async (ownerScope: string, bookId: string): Promise<void> => {
  const db = await database()
  const prefix = ownerScope + '::' + bookId + '::'
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    const store = transaction.objectStore(STORE)
    const request = store.openCursor()
    request.onsuccess = () => {
      const cursor = request.result
      if (!cursor) return
      if (String(cursor.key).startsWith(prefix)) cursor.delete()
      cursor.continue()
    }
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 清理失败'))
  })
}
export const getNovelStorageUsage = async (ownerScope: string): Promise<number> => {
  const db = await database()
  const prefix = ownerScope + '::'
  return new Promise((resolve, reject) => {
    let total = 0
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor()
    request.onsuccess = () => {
      const cursor = request.result
      if (!cursor) {
        resolve(total)
        return
      }
      if (String(cursor.key).startsWith(prefix)) total += Number((cursor.value as CachedText).byteLength) || 0
      cursor.continue()
    }
    request.onerror = () => reject(request.error || new Error('IndexedDB 空间统计失败'))
  })
}
