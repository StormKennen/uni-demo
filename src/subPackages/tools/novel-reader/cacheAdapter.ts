import type { CachedNovelBook } from './localStore'
// #ifdef H5
import {
  getNovelStorageUsage as getH5StorageUsage,
  readNovelText as readH5Text,
  removeNovelText as removeH5Book,
  removeNovelTextChapter as removeH5Chapter,
  saveNovelText as saveH5Text,
} from '@/utilsH5/novel-cache'
// #endif
// #ifdef MP-WEIXIN
import {
  readNovelText as readMpText,
  removeNovelText as removeMpBook,
  removeNovelTextChapter as removeMpChapter,
  saveNovelText as saveMpText,
} from '@/utils/novelFileCache'
// #endif

type BookKey = Pick<CachedNovelBook, 'id' | 'ownerScope'>
type ChapterData = { body: string; contentHash: string; byteLength: number; contentVersion: number } | null
type SaveAdapter = (
  ownerScope: string,
  bookId: string,
  chapterId: string,
  body: string,
  contentHash: string,
  version: number,
) => Promise<number>
type ReadAdapter = (ownerScope: string, bookId: string, chapterId: string) => Promise<ChapterData>
type DeleteChapterAdapter = (ownerScope: string, bookId: string, chapterId: string) => Promise<void>
type DeleteBookAdapter = (ownerScope: string, bookId: string) => Promise<void>
const unsupported = async (): Promise<never> => {
  throw new Error('当前平台不支持小说章节缓存')
}
let saveAdapter: SaveAdapter = unsupported
let readAdapter: ReadAdapter = async () => null
let deleteChapterAdapter: DeleteChapterAdapter = async () => undefined
let deleteBookAdapter: DeleteBookAdapter = async () => undefined
let usageAdapter: (ownerScope: string) => Promise<number> = async () => 0
// #ifdef H5
saveAdapter = saveH5Text
readAdapter = readH5Text
deleteChapterAdapter = removeH5Chapter
deleteBookAdapter = removeH5Book
usageAdapter = getH5StorageUsage
// #endif
// #ifdef MP-WEIXIN
saveAdapter = saveMpText
readAdapter = readMpText
deleteChapterAdapter = removeMpChapter
deleteBookAdapter = removeMpBook
// #endif

export const writeChapterCache = (book: BookKey, chapterId: string, text: string, contentHash: string, contentVersion = 1) =>
  saveAdapter(book.ownerScope, book.id, chapterId, text, contentHash, contentVersion)
export const readChapterCache = (book: BookKey, chapterId: string) => readAdapter(book.ownerScope, book.id, chapterId)
export const clearChapterCache = (book: BookKey, chapterId: string) => deleteChapterAdapter(book.ownerScope, book.id, chapterId)
export const clearBookCache = (book: BookKey) => deleteBookAdapter(book.ownerScope, book.id)
export const getOwnerCacheUsage = (ownerScope: string) => usageAdapter(ownerScope)
export interface NovelLocalStorage {
  saveChapter: typeof writeChapterCache
  readChapter: typeof readChapterCache
  removeChapter: typeof clearChapterCache
  removeBook: typeof clearBookCache
  usage: typeof getOwnerCacheUsage
}
export const novelLocalStorage: NovelLocalStorage = {
  saveChapter: writeChapterCache,
  readChapter: readChapterCache,
  removeChapter: clearChapterCache,
  removeBook: clearBookCache,
  usage: getOwnerCacheUsage,
}
