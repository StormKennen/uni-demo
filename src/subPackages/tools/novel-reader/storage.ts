export interface NovelChapter {
  title: string
  content: string
}
export interface NovelBook {
  id: string
  title: string
  source: 'local' | 'network'
  sourceUrl?: string
  addedAt: number
  chapterIndex: number
  paragraphIndex: number
  scrollTop: number
  content: string
}
const BOOKS_KEY = 'NOVEL_READER_BOOKS_V1'
export const MAX_BOOK_CHARS = 4_000_000

export const splitNovel = (text: string): NovelChapter[] => {
  const normalized = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .trim()
  if (!normalized) return []
  const lines = normalized.split('\n')
  const chapters: NovelChapter[] = []
  let title = '正文'
  let body: string[] = []
  const heading = /^\s*(第[零〇一二三四五六七八九十百千万两\d]+[章节回卷集部篇].*|序章|楔子|番外.*)\s*$/
  for (const line of lines) {
    const match = line.trim().match(heading)
    if (match && body.join('').trim()) {
      chapters.push({ title, content: body.join('\n').trim() })
      title = match[1]
      body = []
    } else if (match && !body.join('').trim()) title = match[1]
    else body.push(line)
  }
  if (body.join('').trim()) chapters.push({ title, content: body.join('\n').trim() })
  return chapters.length ? chapters : [{ title: '正文', content: normalized }]
}
export const getBooks = (): NovelBook[] => {
  try {
    return (uni.getStorageSync(BOOKS_KEY) as NovelBook[]) || []
  } catch {
    return []
  }
}
export const getBook = (id: string) => getBooks().find(book => book.id === id)
export const saveBook = (book: NovelBook) => {
  const books = getBooks()
  uni.setStorageSync(
    BOOKS_KEY,
    books.some(item => item.id === book.id) ? books.map(item => (item.id === book.id ? book : item)) : [book, ...books],
  )
}
export const removeBook = (id: string) =>
  uni.setStorageSync(
    BOOKS_KEY,
    getBooks().filter(book => book.id !== id),
  )
export const makeBook = (title: string, content: string, source: NovelBook['source'], sourceUrl?: string): NovelBook => ({
  id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
  title: title.trim().replace(/\.txt$/i, '') || '未命名小说',
  source,
  sourceUrl,
  addedAt: Date.now(),
  chapterIndex: 0,
  paragraphIndex: 0,
  scrollTop: 0,
  content,
})
export const formatBytes = (size: number) =>
  size < 1024 * 1024 ? (size / 1024).toFixed(0) + ' KB' : (size / 1024 / 1024).toFixed(1) + ' MB'
