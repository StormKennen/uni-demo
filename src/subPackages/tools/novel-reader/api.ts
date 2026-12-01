import http from '@/services/http'

export interface ApiPage<T> {
  items: T[]
  pagination: { page: number; pageSize: number; total: number; totalPages: number }
}
export interface NovelSourceView {
  sourceId: string
  name: string
  domains: string[]
  enabled: boolean
  policyStatus: string
  policyVerifiedAt: string | null
  authorizationScope: { allowCache: boolean; allowOffline: boolean; expiresAt: string | null }
}
export interface NovelChapterView {
  chapterId: string
  chapterKey: string
  chapterIndex: number
  title: string
  wordCount: number
  characterLength: number
  contentHash: string
  contentVersion: number
  cacheStatus: 'NOT_CACHED' | 'QUEUED' | 'COLLECTING' | 'CACHED' | 'FAILED' | 'UNAVAILABLE'
}
export interface NovelTaskView {
  taskId: string
  bookId: string
  taskType: string
  status: string
  totalChapters: number
  eligibleChapters: number
  completedChapters: number
  failedChapters: number
  skippedChapters: number
  progress: number
  errorCode: string
  errorMessage: string
  cursor: { chapterIndex: number; catalogPageCount: number; catalogPending: boolean }
}
export interface NovelPreview {
  title: string
  author: string
  description: string
  coverUrl: string
  source: NovelSourceView
  chapterCount: number
  chapterCountIsPartial: boolean
  hasMoreCatalogPages: boolean
  previewChapters: Array<{ chapterKey: string; chapterIndex: number; title: string }>
  canCache: boolean
  canOffline: boolean
  catalogVersion: number
}
export interface NovelImportResult {
  bookId: string
  title: string
  chapterCount: number
  chapterCountIsPartial: boolean
  cachedChapterCount: number
  task: NovelTaskView | null
  priorityTask: NovelTaskView | null
  source: NovelSourceView
  created: boolean
}
export interface NovelChapterResult {
  chapterId: string
  chapterIndex?: number
  title?: string
  content?: string
  contentHash?: string
  contentVersion: number
  cacheStatus: string
  taskId?: string | null
  errorCode?: string
}
export interface NovelProgressView {
  chapterId: string | null
  chapterIndex: number
  paragraphIndex: number
  characterOffset: number
  contentVersion: number
  progressPercent: number
  revision: number
  lastReadAt: string | null
}

const asData = <T>(value: unknown) => value as T
export const previewNovelLink = async (url: string) => asData<NovelPreview>(await http.post('/novels/imports/preview', { url }))
export const importNovelLink = async (url: string, customTitle = '') =>
  asData<NovelImportResult>(await http.post('/novels/imports', { url, customTitle }))
export const getNovelSources = async () => asData<NovelSourceView[]>(await http.get('/novels/sources'))
export const getNovelBookshelf = async (page = 1, pageSize = 50, q = '') =>
  asData<ApiPage<Record<string, unknown>>>(await http.get('/novels/bookshelf', { page, pageSize, q }))
export const removeNovelFromBookshelf = async (bookId: string) =>
  asData<{ removed: boolean }>(await http.delete('/novels/bookshelf/' + encodeURIComponent(bookId)))
export const getNovelBook = async (bookId: string) =>
  asData<Record<string, unknown>>(await http.get('/novels/books/' + encodeURIComponent(bookId)))
export const getNovelChapters = async (bookId: string, page = 1, pageSize = 100) =>
  asData<{ catalogVersion: number; items: NovelChapterView[]; pagination: ApiPage<NovelChapterView>['pagination'] }>(
    await http.get('/novels/books/' + encodeURIComponent(bookId) + '/chapters', { page, pageSize }),
  )
export const getNovelChapter = async (bookId: string, chapterId: string) =>
  asData<NovelChapterResult>(await http.get('/novels/books/' + encodeURIComponent(bookId) + '/chapters/' + encodeURIComponent(chapterId)))
export const requestNovelChapter = async (bookId: string, chapterId: string) =>
  asData<{ taskId: string | null; status: string; errorCode: string }>(
    await http.post('/novels/books/' + encodeURIComponent(bookId) + '/chapters/' + encodeURIComponent(chapterId) + '/collect', {}),
  )
export const refreshNovelCatalog = async (bookId: string) =>
  asData<{ task: NovelTaskView }>(await http.post('/novels/books/' + encodeURIComponent(bookId) + '/refresh', {}))
export const getNovelTasks = async (page = 1, pageSize = 50) =>
  asData<ApiPage<NovelTaskView>>(await http.get('/novels/tasks', { page, pageSize }))
export const getNovelTask = async (taskId: string) => asData<NovelTaskView>(await http.get('/novels/tasks/' + encodeURIComponent(taskId)))
export const pauseNovelTask = async (taskId: string) =>
  asData<NovelTaskView>(await http.post('/novels/tasks/' + encodeURIComponent(taskId) + '/pause', {}))
export const resumeNovelTask = async (taskId: string) =>
  asData<NovelTaskView>(await http.post('/novels/tasks/' + encodeURIComponent(taskId) + '/resume', {}))
export const cancelNovelTask = async (taskId: string) =>
  asData<NovelTaskView>(await http.post('/novels/tasks/' + encodeURIComponent(taskId) + '/cancel', {}))
export const retryNovelTask = async (taskId: string) =>
  asData<NovelTaskView>(await http.post('/novels/tasks/' + encodeURIComponent(taskId) + '/retry', { failedOnly: true }))
export const getNovelProgress = async (bookId: string) =>
  asData<NovelProgressView | null>(await http.get('/novels/books/' + encodeURIComponent(bookId) + '/progress'))
export const putNovelProgress = async (
  bookId: string,
  progress: Omit<NovelProgressView, 'revision' | 'lastReadAt'> & { expectedRevision: number },
) => asData<NovelProgressView>(await http.put('/novels/books/' + encodeURIComponent(bookId) + '/progress', progress))
export interface NovelManifestChapter {
  chapterId: string
  chapterIndex: number
  title: string
  wordCount: number
  characterLength: number
  contentHash: string
  contentVersion: number
  serverCacheStatus: 'NOT_CACHED' | 'QUEUED' | 'COLLECTING' | 'CACHED' | 'FAILED' | 'UNAVAILABLE'
}
export const getNovelOfflineManifest = async (bookId: string) =>
  asData<{ catalogVersion: number; totalChapters: number; chapters: NovelManifestChapter[] }>(
    await http.get('/novels/books/' + encodeURIComponent(bookId) + '/offline-manifest'),
  )
export const getNovelChapterBatch = async (bookId: string, chapterIds: string[]) =>
  asData<{ items: Array<NovelChapterResult & { chapterIndex?: number }>; responseBytes: number }>(
    await http.post('/novels/books/' + encodeURIComponent(bookId) + '/chapters/batch', { chapterIds }),
  )

export const getNovelStorage = async () =>
  asData<{ cachedChapterCount: number; usedBytes: number; quotaBytes: number }>(await http.get('/novels/storage'))

export interface NovelBookmarkView {
  bookmarkId: string
  chapterId: string
  characterOffset: number
  contentVersion: number
  excerpt: string
  note: string
  createdAt: string
}
export const getNovelBookmarks = async (bookId: string, page = 1, pageSize = 100) =>
  asData<ApiPage<NovelBookmarkView>>(await http.get('/novels/books/' + encodeURIComponent(bookId) + '/bookmarks', { page, pageSize }))
export const createNovelBookmark = async (
  bookId: string,
  input: { chapterId: string; characterOffset: number; contentVersion: number; note?: string },
) => asData<NovelBookmarkView>(await http.post('/novels/books/' + encodeURIComponent(bookId) + '/bookmarks', input))
export const deleteNovelBookmark = async (bookId: string, bookmarkId: string) =>
  asData<{ deleted: boolean }>(
    await http.delete('/novels/books/' + encodeURIComponent(bookId) + '/bookmarks/' + encodeURIComponent(bookmarkId)),
  )

export const clearNovelServerCache = async (bookId: string) =>
  asData<{ cleared: boolean }>(await http.delete('/novels/books/' + encodeURIComponent(bookId) + '/cache'))
