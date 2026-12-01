import { describe, expect, it } from 'vitest'
import {
  calculateNovelProgress,
  cleanMarkdownText,
  clampChapterCharacterOffset,
  decodeNovelBytes,
  identifyNovelFormat,
  isNovelChapterTitle,
  NovelDecodeError,
  parseNovelChapters,
} from '../index'

const bytes = (...values: number[]) => new Uint8Array(values)

describe('novel-reader engine', () => {
  it('recognizes TXT and Markdown extensions case-insensitively', () => {
    expect(identifyNovelFormat('story.TXT')).toBe('txt')
    expect(identifyNovelFormat('story.markdown')).toBe('md')
    expect(identifyNovelFormat('story.pdf')).toBeNull()
  })

  it('decodes UTF-8, UTF-8 BOM and UTF-16 BOM files', () => {
    expect(decodeNovelBytes(bytes(0xef, 0xbb, 0xbf, 0xe4, 0xb8, 0xad))).toEqual({ text: '中', encoding: 'utf-8' })
    expect(decodeNovelBytes(bytes(0xff, 0xfe, 0x2d, 0x4e))).toEqual({ text: '中', encoding: 'utf-16le' })
    expect(decodeNovelBytes(bytes(0xfe, 0xff, 0x4e, 0x2d))).toEqual({ text: '中', encoding: 'utf-16be' })
    expect(decodeNovelBytes(bytes(0xe4, 0xb8, 0xad)).text).toBe('中')
  })

  it('tries the platform GB encodings and explicitly rejects undecodable data', () => {
    expect(decodeNovelBytes(bytes(0xd6, 0xd0, 0xce, 0xc4)).text).toBe('中文')
    expect(() => decodeNovelBytes(bytes(0xff, 0xff, 0xff))).toThrowError(NovelDecodeError)
    try {
      decodeNovelBytes(bytes(0xff, 0xff, 0xff))
    } catch (error) {
      expect((error as NovelDecodeError).code).toBe('INVALID_TEXT_ENCODING')
    }
  })

  it('detects Chinese and English chapter headings without treating prose as headings', () => {
    expect(isNovelChapterTitle('第一百二十章 归来')).toBe(true)
    expect(isNovelChapterTitle('Chapter 12: The Return')).toBe(true)
    expect(isNovelChapterTitle('Chapter 12 was a turning point in history.')).toBe(false)
    const chapters = parseNovelChapters('第一章 开始\n正文一\n第二章 继续\n正文二')
    expect(chapters.map(chapter => chapter.title)).toEqual(['第一章 开始', '第二章 继续'])
    expect(chapters[1].characterOffset).toBe('第一章 开始\n正文一\n第二章 继续\n'.length)
  })

  it('splits untitled text at paragraph boundaries and chunks very large blocks', () => {
    const paras = parseNovelChapters('第一段内容\n仍是第一段\n\n第二段内容')
    expect(paras.map(chapter => chapter.content)).toEqual(['第一段内容\n仍是第一段', '第二段内容'])
    const long = '甲'.repeat(600)
    const parts = parseNovelChapters(long, { maxChunkLength: 300 })
    expect(parts).toHaveLength(2)
    expect(parts.map(part => part.characterLength)).toEqual([300, 300])
    expect(parts[1].characterOffset).toBe(300)
  })

  it('calculates and clamps character-based progress', () => {
    const chapters = [{ characterLength: 100 }, { characterLength: 300 }]
    expect(calculateNovelProgress(chapters, 1, 100)).toBe(50)
    expect(calculateNovelProgress(chapters, 9, 900)).toBe(100)
    expect(clampChapterCharacterOffset({ characterLength: 20 }, 99)).toBe(20)
    expect(clampChapterCharacterOffset({ characterLength: 20 }, -2)).toBe(0)
  })

  it('cleans Markdown and strips active HTML while preserving readable text', () => {
    expect(cleanMarkdownText('# **Hello**\n\n[Read](javascript:alert(1)) ![cover](x.png)\n<script>alert(1)</script>')).toBe(
      'Hello\n\nRead cover',
    )
  })
})
