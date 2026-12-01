import { clearBookCache, clearChapterCache, getOwnerCacheUsage, readChapterCache, writeChapterCache } from './cacheAdapter'
import { getNovelBookshelf } from './api'
import { getStorageSync, removeStorageSync, setStorageSync, getUserInfo } from '@/utils/storage'
import {
  calculateNovelProgress,
  cleanMarkdownText,
  decodeNovelBytes,
  hashNovelBytes,
  hashNovelText,
  identifyNovelFormat,
  parseNovelChapters,
  type NovelFormat,
} from '@/engine/novel-reader'

export interface NovelChapterIndex {
  id: string
  chapterIndex: number
  title: string
  characterOffset: number
  characterLength: number
  wordCount: number
  contentHash: string
  contentVersion: number
  localCacheStatus: 'NOT_CACHED' | 'CACHED' | 'CORRUPT'
  serverCacheStatus?: 'NOT_CACHED' | 'QUEUED' | 'COLLECTING' | 'CACHED' | 'FAILED' | 'UNAVAILABLE'
}
export interface NovelProgress {
  chapterId: string | null
  chapterIndex: number
  paragraphIndex: number
  characterOffset: number
  contentVersion: number
  progressPercent: number
  revision: number
  lastReadAt: number | null
}
export interface CachedNovelBook {
  id: string
  title: string
  author: string
  description: string
  source: 'local' | 'network'
  format: NovelFormat | 'network'
  ownerScope: string
  sourceUrl?: string
  sourceId?: string
  fileHash?: string
  addedAt: number
  lastReadAt: number | null
  chapterCount: number
  chapters: NovelChapterIndex[]
  progress: NovelProgress
  localCachedBytes: number
  serverCachedChapterCount: number
  catalogVersion: number
  allowOffline: boolean
  policyStatus?: string
}
export interface NovelLocalBookmark {
  id: string
  serverBookmarkId?: string
  ownerScope: string
  bookId: string
  chapterId: string
  characterOffset: number
  contentVersion: number
  excerpt: string
  note: string
  createdAt: number
}
const BOOKS_KEY = 'NOVEL_READER_INDEX_V2'
const BOOKMARKS_KEY = 'NOVEL_READER_BOOKMARKS_V2'
const LEGACY_BOOKS_KEY = 'NOVEL_READER_BOOKS_V1'
const DEVICE_SCOPE = 'device-local'
const readIndex = (): CachedNovelBook[] => {
  const value = getStorageSync(BOOKS_KEY)
  return Array.isArray(value) ? (value as CachedNovelBook[]) : []
}
const currentUserScope = (): string => {
  const user = getUserInfo()
  const id = user && typeof user === 'object' && 'id' in user ? String(user.id || '') : ''
  return id ? 'user-' + id : 'guest-device'
}
const visibleToCurrentIdentity = (book: CachedNovelBook) => book.ownerScope === DEVICE_SCOPE || book.ownerScope === currentUserScope()
const writeIndex = (books: CachedNovelBook[]) => {
  setStorageSync(BOOKS_KEY, books)
  const saved = getStorageSync(BOOKS_KEY)
  if (!Array.isArray(saved) || saved.length !== books.length) throw new Error('书架索引存储空间不足，请先清理缓存')
}
const makeId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12)
const titleFromFile = (name: string) => name.replace(/\.(txt|md|markdown)$/i, '').trim() || '未命名小说'

export const listNovelBooks = async (): Promise<CachedNovelBook[]> => {
  await migrateLegacyBooks()
  return readIndex()
    .filter(visibleToCurrentIdentity)
    .sort((left, right) => (right.lastReadAt || right.addedAt) - (left.lastReadAt || left.addedAt))
}
export const getNovelBook = async (id: string): Promise<CachedNovelBook | null> => {
  await migrateLegacyBooks()
  const book = readIndex().find(item => item.id === id && visibleToCurrentIdentity(item))
  return book || null
}
export const saveNovelBookIndex = (book: CachedNovelBook) => {
  const books = readIndex()
  writeIndex(books.some(item => item.id === book.id) ? books.map(item => (item.id === book.id ? book : item)) : [book, ...books])
}
export const getCurrentNetworkOwnerScope = () => currentUserScope()

export const importLocalNovelBytes = async (
  fileName: string,
  bytes: Uint8Array,
): Promise<{ book: CachedNovelBook; duplicate: boolean; encoding: string }> => {
  const format = identifyNovelFormat(fileName)
  if (!format) throw new Error('仅支持 TXT 和 Markdown 文件')
  if (bytes.byteLength > 20 * 1024 * 1024) throw new Error('电子书不能超过 20 MB')
  const decoded = decodeNovelBytes(bytes)
  const sourceText = format === 'md' ? cleanMarkdownText(decoded.text) : decoded.text.replace(/^\uFEFF/, '')
  const chapters = parseNovelChapters(sourceText, { maxChunkLength: 24000 })
  if (!chapters.length) throw new Error('文件内容为空或不能解析为正文')
  const fileHash = hashNovelBytes(bytes)
  const existing = readIndex().find(item => item.ownerScope === DEVICE_SCOPE && item.fileHash === fileHash)
  if (existing) return { book: existing, duplicate: true, encoding: decoded.encoding }
  const id = makeId()
  const created: NovelChapterIndex[] = []
  let byteCount = 0
  try {
    for (const [chapterIndex, chapter] of chapters.entries()) {
      const contentHash = hashNovelText(chapter.content)
      const byteLength = await writeChapterCache(
        { id, ownerScope: DEVICE_SCOPE } as CachedNovelBook,
        chapter.id,
        chapter.content,
        contentHash,
      )
      byteCount += byteLength
      created.push({
        id: chapter.id,
        chapterIndex,
        title: chapter.title || '正文 ' + (chapterIndex + 1),
        characterOffset: chapter.characterOffset,
        characterLength: chapter.characterLength,
        wordCount: chapter.characterLength,
        contentHash,
        contentVersion: 1,
        localCacheStatus: 'CACHED',
      })
    }
    const book: CachedNovelBook = {
      id,
      title: titleFromFile(fileName),
      author: '',
      description: '',
      source: 'local',
      format,
      ownerScope: DEVICE_SCOPE,
      fileHash,
      addedAt: Date.now(),
      lastReadAt: null,
      chapterCount: created.length,
      chapters: created,
      progress: {
        chapterId: created[0]?.id || null,
        chapterIndex: 0,
        paragraphIndex: 0,
        characterOffset: 0,
        contentVersion: 1,
        progressPercent: 0,
        revision: 0,
        lastReadAt: null,
      },
      localCachedBytes: byteCount,
      serverCachedChapterCount: 0,
      catalogVersion: 1,
      allowOffline: true,
    }
    saveNovelBookIndex(book)
    return { book, duplicate: false, encoding: decoded.encoding }
  } catch (error) {
    await clearBookCache({ id, ownerScope: DEVICE_SCOPE } as CachedNovelBook).catch(() => undefined)
    throw error
  }
}

export const storeNetworkNovel = async (
  input: Omit<CachedNovelBook, 'ownerScope' | 'source' | 'format' | 'addedAt' | 'lastReadAt' | 'progress' | 'localCachedBytes'> & {
    serverProgress?: Partial<NovelProgress>
  },
): Promise<CachedNovelBook> => {
  const ownerScope = currentUserScope()
  if (ownerScope === 'guest-device') throw new Error('网络小说需要登录后加入书架')
  const old = readIndex().find(item => item.id === input.id && item.ownerScope === ownerScope)
  const { serverProgress, ...networkInput } = input
  const offlineAllowed = input.allowOffline && input.policyStatus === 'approved'
  if (old && (old.catalogVersion !== input.catalogVersion || !offlineAllowed)) await clearBookCache(old)
  const previousById = new Map((old?.chapters || []).map(chapter => [chapter.id, chapter]))
  const incomingIds = new Set(input.chapters.map(chapter => chapter.id))
  const incoming = input.chapters.map(chapter => {
    const previous = previousById.get(chapter.id)
    const sameVersion = previous && previous.contentVersion === chapter.contentVersion && previous.contentHash === chapter.contentHash
    return { ...chapter, localCacheStatus: offlineAllowed && sameVersion ? previous.localCacheStatus : ('NOT_CACHED' as const) }
  })
  const chapters =
    old && old.catalogVersion === input.catalogVersion
      ? [...incoming, ...old.chapters.filter(chapter => !incomingIds.has(chapter.id))].sort((a, b) => a.chapterIndex - b.chapterIndex)
      : incoming
  const progress = old?.progress || {
    chapterId: serverProgress?.chapterId || null,
    chapterIndex: serverProgress?.chapterIndex || 0,
    paragraphIndex: serverProgress?.paragraphIndex || 0,
    characterOffset: serverProgress?.characterOffset || 0,
    contentVersion: serverProgress?.contentVersion || 1,
    progressPercent: serverProgress?.progressPercent || 0,
    revision: serverProgress?.revision || 0,
    lastReadAt: typeof serverProgress?.lastReadAt === 'number' ? serverProgress.lastReadAt : null,
  }
  let localCachedBytes = offlineAllowed && old && old.catalogVersion === input.catalogVersion ? old.localCachedBytes : 0
  if (offlineAllowed && old && old.catalogVersion === input.catalogVersion) {
    for (const previous of old.chapters) {
      if (previous.localCacheStatus !== 'CACHED') continue
      const current = input.chapters.find(chapter => chapter.id === previous.id)
      if (!current || (current.contentVersion === previous.contentVersion && current.contentHash === previous.contentHash)) continue
      const cached = await readChapterCache(old, previous.id)
      await clearChapterCache(old, previous.id)
      localCachedBytes = Math.max(0, localCachedBytes - (cached?.byteLength || 0))
    }
  }
  const book: CachedNovelBook = {
    ...networkInput,
    chapters,
    source: 'network',
    format: 'network',
    ownerScope,
    addedAt: old?.addedAt || Date.now(),
    lastReadAt: old?.lastReadAt || null,
    progress,
    localCachedBytes,
    allowOffline: offlineAllowed,
  }
  saveNovelBookIndex(book)
  return book
}

export const syncNetworkBookshelf = async (): Promise<number> => {
  if (currentUserScope() === 'guest-device') return 0
  const response = await getNovelBookshelf(1, 50)
  let synced = 0
  for (const item of response.items) {
    const id = typeof item.bookId === 'string' ? item.bookId : ''
    if (!id) continue
    const source =
      item.source && typeof item.source === 'object'
        ? (item.source as {
            sourceId?: string
            policyStatus?: string
            authorizationScope?: { allowCache?: boolean; allowOffline?: boolean }
          })
        : null
    const old = readIndex().find(book => book.id === id && book.ownerScope === currentUserScope())
    const summaryProgress =
      item.progress && typeof item.progress === 'object'
        ? (item.progress as { chapterIndex?: number; progressPercent?: number; lastReadAt?: string | number | null })
        : null
    await storeNetworkNovel({
      id,
      title: typeof item.title === 'string' ? item.title : '未命名小说',
      author: typeof item.author === 'string' ? item.author : '',
      description: '',
      sourceId: source?.sourceId || String(item.sourceId || ''),
      chapterCount: Number(item.chapterCount) || 0,
      chapters: old?.chapters || [],
      serverCachedChapterCount: Number(item.cachedChapterCount) || 0,
      catalogVersion: Number(item.catalogVersion) || old?.catalogVersion || 1,
      allowOffline: !!(source?.authorizationScope?.allowOffline || item.allowOffline),
      policyStatus: source?.policyStatus || String(item.sourceStatus || 'pending_review'),
      serverProgress: summaryProgress
        ? {
            chapterIndex: Number(summaryProgress.chapterIndex) || 0,
            progressPercent: Number(summaryProgress.progressPercent) || 0,
            lastReadAt:
              typeof summaryProgress.lastReadAt === 'number'
                ? summaryProgress.lastReadAt
                : summaryProgress.lastReadAt
                  ? Date.parse(summaryProgress.lastReadAt) || null
                  : null,
          }
        : undefined,
    })
    synced += 1
  }
  return synced
}

export const mergeNetworkCatalogPage = async (
  bookId: string,
  page: {
    catalogVersion: number
    items: Array<{
      chapterId: string
      chapterIndex: number
      title: string
      wordCount: number
      characterLength: number
      contentHash: string
      contentVersion: number
      cacheStatus: NovelChapterIndex['serverCacheStatus']
    }>
    pagination: { total: number }
  },
): Promise<CachedNovelBook> => {
  const old = await getNovelBook(bookId)
  if (!old || old.source !== 'network') throw new Error('网络小说不存在或当前账户无权访问')
  const chapters: NovelChapterIndex[] = page.items.map(item => ({
    id: item.chapterId,
    chapterIndex: item.chapterIndex,
    title: item.title,
    characterOffset: 0,
    characterLength: item.characterLength,
    wordCount: item.wordCount,
    contentHash: item.contentHash,
    contentVersion: item.contentVersion,
    localCacheStatus: 'NOT_CACHED',
    serverCacheStatus: item.cacheStatus,
  }))
  return storeNetworkNovel({
    id: old.id,
    title: old.title,
    author: old.author,
    description: old.description,
    sourceId: old.sourceId,
    chapterCount: page.pagination.total || old.chapterCount,
    chapters,
    serverCachedChapterCount: old.serverCachedChapterCount,
    catalogVersion: page.catalogVersion,
    allowOffline: old.allowOffline,
    policyStatus: old.policyStatus || 'pending_review',
  })
}

export const storeRemoteChapterOffline = async (
  bookId: string,
  chapterId: string,
  text: string,
  contentHash: string,
  contentVersion: number,
  descriptor?: Omit<NovelChapterIndex, 'localCacheStatus'>,
) => {
  const books = readIndex()
  const index = books.findIndex(book => book.id === bookId && visibleToCurrentIdentity(book))
  if (index < 0) throw new Error('小说不存在或当前账户无权访问')
  const book = books[index]
  if (!book.allowOffline) throw new Error('书源未授权离线缓存')
  if (hashNovelText(text) !== contentHash) throw new Error('章节内容校验失败，未保存离线文件')
  const previous = await readChapterCache(book, chapterId)
  const size = await writeChapterCache(book, chapterId, text, contentHash, contentVersion)
  const existing = book.chapters.some(chapter => chapter.id === chapterId)
  const downloaded: NovelChapterIndex | null = existing
    ? null
    : descriptor
      ? { ...descriptor, id: chapterId, contentHash, contentVersion, localCacheStatus: 'CACHED' }
      : null
  const chapters = existing
    ? book.chapters.map(chapter =>
        chapter.id === chapterId ? { ...chapter, localCacheStatus: 'CACHED' as const, contentHash, contentVersion } : chapter,
      )
    : downloaded
      ? [...book.chapters, downloaded].sort((left, right) => left.chapterIndex - right.chapterIndex)
      : book.chapters
  books[index] = { ...book, chapters, localCachedBytes: Math.max(0, book.localCachedBytes - (previous?.byteLength || 0) + size) }
  writeIndex(books)
}

export const readNovelChapter = async (
  book: CachedNovelBook,
  chapterId: string,
): Promise<{ body: string; contentHash: string; contentVersion: number } | null> => {
  const cached = await readChapterCache(book, chapterId)
  if (!cached) return null
  if (hashNovelText(cached.body) !== cached.contentHash) {
    await clearSingleChapter(book, chapterId, cached.byteLength)
    return null
  }
  const descriptor = book.chapters.find(chapter => chapter.id === chapterId)
  if (!descriptor || descriptor.contentHash !== cached.contentHash || descriptor.contentVersion !== cached.contentVersion) return null
  return { body: cached.body, contentHash: cached.contentHash, contentVersion: cached.contentVersion }
}
const clearSingleChapter = async (book: CachedNovelBook, chapterId: string, previousBytes: number) => {
  await clearChapterCache(book, chapterId)
  const books = readIndex()
  const index = books.findIndex(item => item.id === book.id && item.ownerScope === book.ownerScope)
  if (index >= 0) {
    books[index] = {
      ...books[index],
      localCachedBytes: Math.max(0, books[index].localCachedBytes - previousBytes),
      chapters: books[index].chapters.map(chapter => (chapter.id === chapterId ? { ...chapter, localCacheStatus: 'CORRUPT' } : chapter)),
    }
    writeIndex(books)
  }
}

export const saveNovelProgress = (bookId: string, chapterId: string, characterOffset: number, contentVersion: number) => {
  const books = readIndex()
  const index = books.findIndex(item => item.id === bookId && visibleToCurrentIdentity(item))
  if (index < 0) return null
  const book = books[index]
  const chapterIndex = book.chapters.findIndex(chapter => chapter.id === chapterId)
  if (chapterIndex < 0) return null
  const chapter = book.chapters[chapterIndex]
  const offset = Math.max(0, Math.min(Math.floor(characterOffset), chapter.characterLength))
  const now = Date.now()
  const progress = {
    chapterId,
    chapterIndex,
    paragraphIndex: 0,
    characterOffset: offset,
    contentVersion,
    progressPercent: calculateNovelProgress(
      book.chapters.map(item => ({ characterLength: item.characterLength })),
      chapterIndex,
      offset,
    ),
    revision: (book.progress.revision || 0) + 1,
    lastReadAt: now,
  }
  books[index] = { ...book, progress, lastReadAt: now }
  writeIndex(books)
  return progress
}

export const addNovelBookmark = (bookId: string, chapterId: string, offset: number, contentVersion: number, excerpt: string, note = '') => {
  const book = readIndex().find(item => item.id === bookId && visibleToCurrentIdentity(item))
  if (!book) throw new Error('小说不存在或无权访问')
  const bookmarks = (getStorageSync(BOOKMARKS_KEY) as NovelLocalBookmark[] | undefined) || []
  const bookmark: NovelLocalBookmark = {
    id: makeId(),
    ownerScope: book.ownerScope,
    bookId,
    chapterId,
    characterOffset: Math.max(0, Math.floor(offset)),
    contentVersion,
    excerpt: excerpt.slice(0, 500),
    note: note.slice(0, 1000),
    createdAt: Date.now(),
  }
  setStorageSync(BOOKMARKS_KEY, [...bookmarks, bookmark])
  return bookmark
}
export const listNovelBookmarks = (bookId: string) => {
  const book = readIndex().find(item => item.id === bookId && visibleToCurrentIdentity(item))
  if (!book) return []
  return ((getStorageSync(BOOKMARKS_KEY) as NovelLocalBookmark[] | undefined) || []).filter(
    item => item.bookId === bookId && item.ownerScope === book.ownerScope,
  )
}
export const linkServerBookmark = (bookmarkId: string, serverBookmarkId: string) => {
  const items = (getStorageSync(BOOKMARKS_KEY) as NovelLocalBookmark[] | undefined) || []
  setStorageSync(
    BOOKMARKS_KEY,
    items.map(item => (item.id === bookmarkId ? { ...item, serverBookmarkId } : item)),
  )
}
export const removeNovelBookmark = (bookmarkId: string) =>
  setStorageSync(
    BOOKMARKS_KEY,
    ((getStorageSync(BOOKMARKS_KEY) as NovelLocalBookmark[] | undefined) || []).filter(item => item.id !== bookmarkId),
  )

export const clearNovelOfflineCache = async (bookId: string) => {
  const books = readIndex()
  const index = books.findIndex(item => item.id === bookId && visibleToCurrentIdentity(item))
  if (index < 0) throw new Error('小说不存在或当前账户无权访问')
  const book = books[index]
  await clearBookCache(book)
  books[index] = { ...book, localCachedBytes: 0, chapters: book.chapters.map(chapter => ({ ...chapter, localCacheStatus: 'NOT_CACHED' })) }
  writeIndex(books)
}

export const removeNovelBook = async (bookId: string) => {
  const books = readIndex()
  const book = books.find(item => item.id === bookId && visibleToCurrentIdentity(item))
  if (!book) return
  await clearBookCache(book)
  writeIndex(books.filter(item => item.id !== bookId))
  const bookmarks = (getStorageSync(BOOKMARKS_KEY) as NovelLocalBookmark[] | undefined) || []
  setStorageSync(
    BOOKMARKS_KEY,
    bookmarks.filter(item => item.bookId !== bookId),
  )
}
export const getNovelLocalStorageBytes = async () => {
  const books = readIndex().filter(visibleToCurrentIdentity)
  let total = books.reduce((sum, book) => sum + (book.localCachedBytes || 0), 0)
  if (total === 0) total = await getOwnerCacheUsage(DEVICE_SCOPE)
  return total
}

export const migrateLegacyBooks = async () => {
  const legacy = getStorageSync(LEGACY_BOOKS_KEY) as
    | Array<{
        id?: string
        title?: string
        content?: string
        source?: 'local' | 'network'
        sourceUrl?: string
        chapterIndex?: number
        paragraphIndex?: number
        scrollTop?: number
      }>
    | undefined
  if (!Array.isArray(legacy) || !legacy.length) return
  const books = readIndex()
  for (const old of legacy) {
    if (!old || typeof old.content !== 'string' || books.some(book => book.id === old.id && book.ownerScope === DEVICE_SCOPE)) continue
    const parsed = parseNovelChapters(old.content, { maxChunkLength: 24000 })
    const id = old.id || makeId()
    const chapters: NovelChapterIndex[] = []
    let byteCount = 0
    for (const [chapterIndex, chapter] of parsed.entries()) {
      const contentHash = hashNovelText(chapter.content)
      byteCount += await writeChapterCache({ id, ownerScope: DEVICE_SCOPE } as CachedNovelBook, chapter.id, chapter.content, contentHash)
      chapters.push({
        id: chapter.id,
        chapterIndex,
        title: chapter.title || '正文 ' + (chapterIndex + 1),
        characterOffset: chapter.characterOffset,
        characterLength: chapter.characterLength,
        wordCount: chapter.characterLength,
        contentHash,
        contentVersion: 1,
        localCacheStatus: 'CACHED',
      })
    }
    const book: CachedNovelBook = {
      id,
      title: old.title || '未命名小说',
      author: '',
      description: '',
      source: 'local',
      format: 'txt',
      ownerScope: DEVICE_SCOPE,
      addedAt: Date.now(),
      lastReadAt: null,
      chapterCount: chapters.length,
      chapters,
      progress: {
        chapterId: chapters[old.chapterIndex || 0]?.id || null,
        chapterIndex: old.chapterIndex || 0,
        paragraphIndex: old.paragraphIndex || 0,
        characterOffset: 0,
        contentVersion: 1,
        progressPercent: 0,
        revision: 0,
        lastReadAt: null,
      },
      localCachedBytes: byteCount,
      serverCachedChapterCount: 0,
      catalogVersion: 1,
      allowOffline: true,
    }
    books.push(book)
  }
  writeIndex(books)
  removeStorageSync(LEGACY_BOOKS_KEY)
}
