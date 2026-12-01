import CryptoJS from 'crypto-js'

export type NovelFormat = 'txt' | 'md'
export type TextEncoding = 'utf-8' | 'utf-16le' | 'utf-16be' | 'gbk' | 'gb18030'

export interface DecodedNovelText {
  text: string
  encoding: TextEncoding
}
export interface NovelChapter {
  id: string
  title: string
  content: string
  /** UTF-16 code-unit offset into the original normalized text. */
  characterOffset: number
  characterLength: number
}
export interface ParseNovelOptions {
  maxChunkLength?: number
}

export class NovelDecodeError extends Error {
  readonly code: 'TEXT_DECODER_UNAVAILABLE' | 'UNSUPPORTED_ENCODING' | 'INVALID_TEXT_ENCODING'
  constructor(code: NovelDecodeError['code'], message: string) {
    super(message)
    this.name = 'NovelDecodeError'
    this.code = code
  }
}

/** Infer supported local text format from a filename; no file access or upload occurs here. */
export const identifyNovelFormat = (fileName: string): NovelFormat | null => {
  const extension = fileName.trim().toLowerCase().split('.').pop()
  if (extension === 'txt') return 'txt'
  if (extension === 'md' || extension === 'markdown') return 'md'
  return null
}

const hasBom = (bytes: Uint8Array, bom: number[]) => bom.every((value, index) => bytes[index] === value)

const decodeWith = (bytes: Uint8Array, encoding: TextEncoding): string => {
  if (typeof TextDecoder === 'undefined') {
    throw new NovelDecodeError('TEXT_DECODER_UNAVAILABLE', '当前运行环境没有可用的 TextDecoder，无法安全解码文本文件')
  }
  let decoder: TextDecoder
  try {
    decoder = new TextDecoder(encoding, { fatal: true })
  } catch (error) {
    if (error instanceof RangeError || (error instanceof Error && /encoding|label|supported/i.test(error.message))) {
      throw new NovelDecodeError('UNSUPPORTED_ENCODING', '当前平台不支持 ' + encoding + ' 文本解码')
    }
    throw error
  }
  return decoder.decode(bytes)
}

/** Decode BOM-marked Unicode first; otherwise require valid UTF-8, then try platform GB18030/GBK decoders. */
export const decodeNovelBytes = (input: Uint8Array): DecodedNovelText => {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  if (hasBom(bytes, [0xef, 0xbb, 0xbf])) return { text: decodeWith(bytes.subarray(3), 'utf-8'), encoding: 'utf-8' }
  if (hasBom(bytes, [0xff, 0xfe])) return { text: decodeWith(bytes.subarray(2), 'utf-16le'), encoding: 'utf-16le' }
  if (hasBom(bytes, [0xfe, 0xff])) return { text: decodeWith(bytes.subarray(2), 'utf-16be'), encoding: 'utf-16be' }

  try {
    return { text: decodeWith(bytes, 'utf-8'), encoding: 'utf-8' }
  } catch (error) {
    if (error instanceof NovelDecodeError && error.code === 'UNSUPPORTED_ENCODING') throw error
  }

  const unsupported: string[] = []
  for (const encoding of ['gb18030', 'gbk'] as const) {
    try {
      return { text: decodeWith(bytes, encoding), encoding }
    } catch (error) {
      if (error instanceof NovelDecodeError && error.code === 'UNSUPPORTED_ENCODING') unsupported.push(encoding)
    }
  }
  if (unsupported.length === 2) throw new NovelDecodeError('UNSUPPORTED_ENCODING', '当前平台不支持 GBK/GB18030，无法解码此文件')
  throw new NovelDecodeError('INVALID_TEXT_ENCODING', '文件不是有效的 UTF-8、UTF-16、GBK 或 GB18030 文本，已停止导入')
}

const TITLE_PATTERNS = [
  /^第\s*[〇零一二三四五六七八九十百千万两\d]+\s*[章节回卷集部篇幕](?:\s*.*)?$/u,
  /^(?:chapter|chap\.)\s*(?:[0-9]+|[ivxlcdm]+)(?:\s*[:：、-]?\s*[^.!?。！？]{0,80})?$/iu,
  /^(?:prologue|epilogue|preface|序章|楔子|序言|前言|尾声|后记)(?:\s*[:：.、-]?\s*.*)?$/iu,
]

/** Match conservative standalone Chinese or English chapter headings. */
export const isNovelChapterTitle = (line: string): boolean => {
  const candidate = line
    .trim()
    .replace(/^#{1,6}\s*/, '')
    .replace(/[*_~\x60]/g, '')
    .trim()
  return candidate.length > 0 && candidate.length <= 100 && TITLE_PATTERNS.some(pattern => pattern.test(candidate))
}

/** Remove markup and active HTML content, yielding inert plain text for safe display. */
export const cleanMarkdownText = (markdown: string): string => {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': String.fromCharCode(39),
    '&#39;': String.fromCharCode(39),
  }
  const text = markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/^\s{0,3}\x60{3}[^\n]*\n?/gm, '')
    .replace(/^\s{0,3}~~~[^\n]*\n?/gm, '')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-+*]\s+|\d+[.)]\s+)/gm, '')
    .replace(/!\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/(?:\*\*|__|\*|_|~~|\x60)/g, '')
    .replace(/\\([\\\x60*_{}\x5B\x5D()#+.!>-])/g, '$1')
    .replace(/&(?:amp|lt|gt|quot|apos|#39);/gi, entity => entities[entity.toLowerCase()] || entity)
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

const normalizeLineBreaks = (text: string) => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')

const splitLongBlock = (block: string, maxLength: number): string[] => {
  const parts: string[] = []
  let remaining = block
  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf('\n', maxLength)
    if (splitAt < Math.floor(maxLength * 0.6)) splitAt = remaining.lastIndexOf(' ', maxLength)
    if (splitAt < Math.floor(maxLength * 0.6)) splitAt = maxLength
    parts.push(remaining.slice(0, splitAt).trim())
    remaining = remaining.slice(splitAt).trimStart()
  }
  if (remaining) parts.push(remaining)
  return parts
}

/** Split chaptered text by detected headings; otherwise use blank-line paragraph boundaries. */
export const parseNovelChapters = (input: string, options: ParseNovelOptions = {}): NovelChapter[] => {
  const text = normalizeLineBreaks(input)
  if (!text.trim()) return []
  const maxLength = Math.max(256, Math.floor(options.maxChunkLength || 20000))
  const lines = text.split('\n')
  const headings: { lineIndex: number; title: string; offset: number }[] = []
  let offset = 0
  lines.forEach((line, lineIndex) => {
    if (isNovelChapterTitle(line)) headings.push({ lineIndex, title: line.trim().replace(/^#{1,6}\s*/, ''), offset })
    offset += line.length + 1
  })
  const sections: { title: string; startLine: number; endLine: number; startOffset: number }[] = []
  if (headings.length) {
    if (headings[0].lineIndex > 0 && lines.slice(0, headings[0].lineIndex).join('\n').trim()) {
      sections.push({ title: '正文', startLine: 0, endLine: headings[0].lineIndex, startOffset: 0 })
    }
    headings.forEach((heading, index) =>
      sections.push({
        title: heading.title,
        startLine: heading.lineIndex + 1,
        endLine: headings[index + 1]?.lineIndex ?? lines.length,
        startOffset: heading.offset,
      }),
    )
  } else {
    const lineOffsets: number[] = []
    let lineOffset = 0
    lines.forEach(line => {
      lineOffsets.push(lineOffset)
      lineOffset += line.length + 1
    })
    let startLine = 0
    lines.forEach((line, index) => {
      if (line.trim()) {
        if (index === lines.length - 1)
          sections.push({ title: '', startLine, endLine: index + 1, startOffset: lineOffsets[startLine] || 0 })
        return
      }
      if (index > startLine) sections.push({ title: '', startLine, endLine: index, startOffset: lineOffsets[startLine] || 0 })
      startLine = index + 1
    })
  }

  const chapters: NovelChapter[] = []
  sections.forEach(section => {
    const content = lines.slice(section.startLine, section.endLine).join('\n').trim()
    if (!content) return
    const pieces = splitLongBlock(content, maxLength)
    let cursor = section.startOffset
    pieces.forEach((piece, partIndex) => {
      const title = pieces.length > 1 ? (section.title || '正文') + '（' + (partIndex + 1) + '）' : section.title
      const found = text.indexOf(piece, cursor)
      const pieceOffset = found >= 0 ? found : cursor
      chapters.push({
        id: 'chapter-' + (chapters.length + 1),
        title,
        content: piece,
        characterOffset: pieceOffset,
        characterLength: piece.length,
      })
      cursor = pieceOffset + piece.length
    })
  })
  return chapters
}

/** Calculate whole-book reading progress as a clamped percentage. */
export const calculateNovelProgress = (
  chapters: Pick<NovelChapter, 'characterLength'>[],
  chapterIndex: number,
  characterOffset: number,
): number => {
  const total = chapters.reduce((sum, chapter) => sum + Math.max(0, chapter.characterLength), 0)
  if (total <= 0) return 0
  const index = Math.min(Math.max(Math.floor(chapterIndex), 0), chapters.length - 1)
  const preceding = chapters.slice(0, index).reduce((sum, chapter) => sum + Math.max(0, chapter.characterLength), 0)
  const currentLength = Math.max(0, chapters[index]?.characterLength || 0)
  const position = preceding + Math.min(Math.max(characterOffset, 0), currentLength)
  return Math.round((position / total) * 10000) / 100
}

/** Clamp a saved position to the current chapter's UTF-16 code-unit length. */
export const clampChapterCharacterOffset = (chapter: Pick<NovelChapter, 'characterLength'>, characterOffset: number): number =>
  Math.min(Math.max(Math.floor(characterOffset), 0), Math.max(0, chapter.characterLength))

/** Stable SHA-256 identifiers for duplicate local imports and chapter cache verification. */
export const hashNovelBytes = (bytes: Uint8Array): string =>
  CryptoJS.SHA256(CryptoJS.lib.WordArray.create(Array.from(bytes))).toString(CryptoJS.enc.Hex)

export const hashNovelText = (text: string): string => CryptoJS.SHA256(text).toString(CryptoJS.enc.Hex)
