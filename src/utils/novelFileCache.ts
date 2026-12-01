declare const wx: {
  env: { USER_DATA_PATH: string }
  getFileSystemManager(): {
    mkdir(options: { dirPath: string; recursive?: boolean; success: () => void; fail: (error: { errMsg?: string }) => void }): void
    writeFile(options: { filePath: string; data: string; encoding: 'utf8'; success: () => void; fail: (error: unknown) => void }): void
    readFile(options: {
      filePath: string
      encoding: 'utf8'
      success: (result: { data: string | ArrayBuffer }) => void
      fail: (error: { errMsg?: string }) => void
    }): void
    unlink(options: { filePath: string; success: () => void; fail: (error: { errMsg?: string }) => void }): void
    rmdir(options: { dirPath: string; recursive?: boolean; success: () => void; fail: (error: { errMsg?: string }) => void }): void
  }
}
interface ChapterMetadata {
  contentHash: string
  byteLength: number
  contentVersion: number
}
const ROOT = wx.env.USER_DATA_PATH + '/novel-reader-v1'
const clean = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)
const bookDirectory = (ownerScope: string, bookId: string) => ROOT + '/' + clean(ownerScope) + '/' + clean(bookId)
const chapterPath = (ownerScope: string, bookId: string, chapterId: string) =>
  bookDirectory(ownerScope, bookId) + '/' + clean(chapterId) + '.txt'
const metadataPath = (ownerScope: string, bookId: string, chapterId: string) => chapterPath(ownerScope, bookId, chapterId) + '.meta.json'
const fs = () => wx.getFileSystemManager()
const utf8ByteLength = (text: string) => {
  let bytes = 0
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index)
    if (code < 0x80) bytes += 1
    else if (code < 0x800) bytes += 2
    else if (
      code >= 0xd800 &&
      code <= 0xdbff &&
      index + 1 < text.length &&
      text.charCodeAt(index + 1) >= 0xdc00 &&
      text.charCodeAt(index + 1) <= 0xdfff
    ) {
      bytes += 4
      index += 1
    } else bytes += 3
  }
  return bytes
}
const ensureDirectory = (dirPath: string): Promise<void> =>
  new Promise((resolve, reject) =>
    fs().mkdir({
      dirPath,
      recursive: true,
      success: resolve,
      fail: error => {
        if (
          String(error.errMsg || '')
            .toLowerCase()
            .includes('exist')
        )
          resolve()
        else reject(error)
      },
    }),
  )

export const saveNovelText = async (
  ownerScope: string,
  bookId: string,
  chapterId: string,
  body: string,
  contentHash: string,
  contentVersion = 1,
): Promise<number> => {
  await ensureDirectory(ROOT)
  await ensureDirectory(ROOT + '/' + clean(ownerScope))
  await ensureDirectory(bookDirectory(ownerScope, bookId))
  const byteLength = utf8ByteLength(body)
  const metadata: ChapterMetadata = { contentHash, byteLength, contentVersion }
  await new Promise<void>((resolve, reject) =>
    fs().writeFile({ filePath: chapterPath(ownerScope, bookId, chapterId), data: body, encoding: 'utf8', success: resolve, fail: reject }),
  )
  await new Promise<void>((resolve, reject) =>
    fs().writeFile({
      filePath: metadataPath(ownerScope, bookId, chapterId),
      data: JSON.stringify(metadata),
      encoding: 'utf8',
      success: resolve,
      fail: reject,
    }),
  )
  return byteLength
}

export const readNovelText = async (
  ownerScope: string,
  bookId: string,
  chapterId: string,
): Promise<{ body: string; contentHash: string; byteLength: number; contentVersion: number } | null> => {
  const body = await new Promise<string | null>((resolve, reject) =>
    fs().readFile({
      filePath: chapterPath(ownerScope, bookId, chapterId),
      encoding: 'utf8',
      success: result => resolve(String(result.data)),
      fail: error => {
        if (
          String(error.errMsg || '')
            .toLowerCase()
            .includes('no such file')
        )
          resolve(null)
        else reject(error)
      },
    }),
  )
  if (body === null) return null
  const metadataText = await new Promise<string | null>((resolve, reject) =>
    fs().readFile({
      filePath: metadataPath(ownerScope, bookId, chapterId),
      encoding: 'utf8',
      success: result => resolve(String(result.data)),
      fail: error => {
        if (
          String(error.errMsg || '')
            .toLowerCase()
            .includes('no such file')
        )
          resolve(null)
        else reject(error)
      },
    }),
  )
  if (!metadataText) return null
  try {
    const metadata = JSON.parse(metadataText) as ChapterMetadata
    return { body, contentHash: metadata.contentHash, byteLength: metadata.byteLength, contentVersion: metadata.contentVersion }
  } catch {
    return null
  }
}

export const removeNovelTextChapter = async (ownerScope: string, bookId: string, chapterId: string): Promise<void> => {
  const unlink = (filePath: string) =>
    new Promise<void>((resolve, reject) =>
      fs().unlink({
        filePath,
        success: resolve,
        fail: error => {
          if (
            String(error.errMsg || '')
              .toLowerCase()
              .includes('no such file')
          )
            resolve()
          else reject(error)
        },
      }),
    )
  await Promise.all([unlink(chapterPath(ownerScope, bookId, chapterId)), unlink(metadataPath(ownerScope, bookId, chapterId))])
}

export const removeNovelText = async (ownerScope: string, bookId: string): Promise<void> =>
  new Promise((resolve, reject) =>
    fs().rmdir({
      dirPath: bookDirectory(ownerScope, bookId),
      recursive: true,
      success: resolve,
      fail: error => {
        if (
          String(error.errMsg || '')
            .toLowerCase()
            .includes('no such file')
        )
          resolve()
        else reject(error)
      },
    }),
  )
