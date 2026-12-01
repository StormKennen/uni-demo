import { beforeEach, describe, expect, it, vi } from 'vitest'
const state = new Map<string, unknown>()
const cache = new Map<string, { body: string; contentHash: string; contentVersion: number; byteLength: number }>()
vi.mock('@/utils/storage', () => ({
  getStorageSync: (key: string): unknown => state.get(key),
  setStorageSync: (key: string, value: unknown): void => { state.set(key, value) },
  removeStorageSync: (key: string): void => { state.delete(key) },
  getUserInfo: (): null => null,
}))
vi.mock('../api', () => ({ getNovelBookshelf: vi.fn() }))
vi.mock('../cacheAdapter', () => ({
  writeChapterCache: async (book: { ownerScope: string; id: string }, chapterId: string, body: string, contentHash: string, contentVersion = 1) => { const byteLength = new TextEncoder().encode(body).length; cache.set(book.ownerScope + ':' + book.id + ':' + chapterId, { body, contentHash, contentVersion, byteLength }); return byteLength },
  readChapterCache: async (book: { ownerScope: string; id: string }, chapterId: string) => cache.get(book.ownerScope + ':' + book.id + ':' + chapterId) || null,
  clearBookCache: async (book: { ownerScope: string; id: string }) => { for (const key of cache.keys()) if (key.startsWith(book.ownerScope + ':' + book.id + ':')) cache.delete(key) },
  clearChapterCache: async (book: { ownerScope: string; id: string }, chapterId: string) => { cache.delete(book.ownerScope + ':' + book.id + ':' + chapterId) },
  getOwnerCacheUsage: async () => 0,
}))
import { importLocalNovelBytes, listNovelBooks, readNovelChapter, saveNovelProgress } from '../localStore'

const encoded = (value: string) => new TextEncoder().encode(value)

describe('NovelLocalStorage index/body separation', () => {
  beforeEach(() => { state.clear(); cache.clear() })

  it('stores local bodies by chapter and only small descriptors in Storage', async () => {
    const source = '第一章 开始\n第一段故事。\n\n第二章 继续\n第二段故事。'
    const result = await importLocalNovelBytes('长篇.md', encoded(source))
    expect(result.book.chapterCount).toBe(2)
    expect(result.book.chapters.every(chapter => chapter.localCacheStatus === 'CACHED')).toBe(true)
    const serializedIndex = JSON.stringify(state.get('NOVEL_READER_INDEX_V2'))
    expect(serializedIndex).not.toContain('第一段故事。')
    const reopened = (await listNovelBooks())[0]
    expect(await readNovelChapter(reopened, reopened.chapters[0].id)).toMatchObject({ body: expect.stringContaining('第一段故事。') })
  })

  it('deduplicates an identical file by its raw-byte SHA256', async () => {
    const bytes = encoded('序章\n重复文件正文。')
    const first = await importLocalNovelBytes('重复.txt', bytes)
    const second = await importLocalNovelBytes('另一个名字.txt', bytes)
    expect(first.duplicate).toBe(false)
    expect(second.duplicate).toBe(true)
    expect(second.book.id).toBe(first.book.id)
  })

  it('saves character-offset progress without a page-number dependency', async () => {
    const source = '第一章\n正文字符位置。'
    const result = await importLocalNovelBytes('进度.txt', encoded(source))
    const chapter = result.book.chapters[0]
    const progress = saveNovelProgress(result.book.id, chapter.id, 4, chapter.contentVersion)
    expect(progress).toMatchObject({ chapterId: chapter.id, characterOffset: 4, revision: 1 })
  })
})
