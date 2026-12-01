<template>
  <PageLayout :title="book?.title || '小说阅读'">
    <view class="reader" :class="'theme-' + settings.theme" :style="readingStyle">
      <view v-if="showChrome" class="reader-head">
        <text class="nav-action" @click="goBack">返回</text>
        <view class="chapter-heading"><text class="book-title">{{ book?.title }}</text><text class="chapter-title">{{ chapter?.title || '' }}</text></view>
        <text class="nav-action" @click="toggleChrome">Aa</text>
      </view>
      <view v-if="loading" class="reader-state">正在读取当前章节…</view>
      <view v-else-if="waiting" class="reader-state">
        <text class="state-title">本章正在等待服务器采集</text>
        <text class="state-copy">已缓存章节优先从设备读取；当前章节未就绪时会显示真实任务状态。</text>
        <button class="state-button" @click="retryChapter">刷新章节状态</button>
        <button class="state-link" @click="openDownloads">查看下载任务</button>
      </view>
      <view v-else-if="errorMessage" class="reader-state">
        <text class="state-title">章节暂时不可用</text><text class="state-copy">{{ errorMessage }}</text>
        <button class="state-button" @click="retryChapter">重试</button>
      </view>
      <view v-else-if="body" class="reading-area">
        <swiper v-if="settings.mode === 'paged'" class="page-area" :current="pageIndex" :duration="180" @change="onPageChange">
          <swiper-item v-for="(page, index) in pages" :key="index">
            <view class="page-content"><text class="reading-text">{{ page.text }}</text></view>
          </swiper-item>
        </swiper>
        <scroll-view v-else class="page-area scroll-mode" scroll-y :scroll-top="scrollTop" @scroll="onScroll">
          <view class="page-content"><text class="reading-text">{{ body }}</text></view>
        </scroll-view>
        <view v-if="settings.mode === 'paged'" class="tap-zones">
          <view class="tap-zone left" @click.stop="turnPage(-1)" />
          <view class="tap-zone center" @click.stop="toggleChrome" />
          <view class="tap-zone right" @click.stop="turnPage(1)" />
        </view>
        <view class="measure-host"><view class="page-content"><text class="reading-text">{{ measureText }}</text></view></view>
      </view>
      <view v-else class="reader-state"><text class="state-copy">没有可显示的章节正文。</text><button class="state-button" @click="openCatalog">打开目录</button></view>
      <view v-if="showChrome && chapter" class="reader-foot">
        <view class="progress-track"><view class="progress-value" :style="{ width: progress + '%' }" /></view>
        <view class="toolbar">
          <text class="toolbar-item" @click="openCatalog">目录</text>
          <text class="toolbar-item" @click="previousChapter">上一章</text>
          <text class="toolbar-item" @click="nextChapter">下一章</text>
          <text class="toolbar-item" @click="addBookmark">书签</text>
          <text class="toolbar-item" @click="openSettings">设置</text>
        </view>
        <text class="page-count">{{ settings.mode === 'paged' ? (pageIndex + 1) + ' / ' + pages.length + ' 页' : (chapterIndex + 1) + ' / ' + (book?.chapterCount || book?.chapters.length || 0) + ' 章' }}</text>
      </view>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { computed, getCurrentInstance, nextTick, onUnmounted, ref, watch } from 'vue'
  import { onHide, onLoad, onShow } from '@dcloudio/uni-app'
  import { getStorageSync, setStorageSync } from '@/utils/storage'
  import { calculateNovelProgress } from '@/engine/novel-reader'
  import { getNovelBook, mergeNetworkCatalogPage, readNovelChapter, saveNovelProgress, storeRemoteChapterOffline, addNovelBookmark, linkServerBookmark, type CachedNovelBook, type NovelChapterIndex } from './localStore'
  import { createNovelBookmark, getNovelChapter, getNovelChapters, getNovelProgress, putNovelProgress, type NovelProgressView } from './api'

  interface ReaderSettings { mode: 'scroll' | 'paged'; fontSize: number; lineHeight: number; margin: number; theme: 'light' | 'eye' | 'paper' | 'night' }
  interface PageSlice { text: string; startOffset: number }
  interface Rect { width: number; height: number }
  const instance = getCurrentInstance()
  const settingsKey = 'NOVEL_READER_SETTINGS_V2'
  const defaultSettings: ReaderSettings = { mode: 'scroll', fontSize: 34, lineHeight: 1.75, margin: 36, theme: 'paper' }
  const storedSettings = getStorageSync(settingsKey) as Partial<ReaderSettings> | undefined
  const settings = ref<ReaderSettings>({ ...defaultSettings, ...(storedSettings || {}) })
  const book = ref<CachedNovelBook | null>(null)
  const chapter = ref<NovelChapterIndex | null>(null)
  const chapterIndex = ref(0)
  const chapterIdQuery = ref('')
  const requestedOffset = ref(0)
  const hasExplicitOffset = ref(false)
  const body = ref('')
  const measureText = ref('')
  const pages = ref<PageSlice[]>([])
  const pageIndex = ref(0)
  const scrollTop = ref(0)
  const containerHeight = ref(0)
  const currentCharacterOffset = ref(0)
  const loading = ref(false)
  const waiting = ref(false)
  const errorMessage = ref('')
  const showChrome = ref(true)
  const cloudRevision = ref(0)
  let progressTimer: ReturnType<typeof setTimeout> | undefined
  let waitingTimer: ReturnType<typeof setInterval> | undefined
  let paginationRun = 0
  const readingStyle = computed(() => ({ '--reader-font-size': settings.value.fontSize + 'rpx', '--reader-line-height': String(settings.value.lineHeight), '--reader-margin': settings.value.margin + 'rpx' }))
  const progress = computed(() => {
    if (!book.value || !chapter.value) return 0
    if (book.value.source === 'network') {
      const fraction = currentCharacterOffset.value / Math.max(1, chapter.value.characterLength)
      return Math.min(100, Math.round(((chapter.value.chapterIndex + fraction) / Math.max(1, book.value.chapterCount)) * 10000) / 100)
    }
    return calculateNovelProgress(book.value.chapters.map(item => ({ characterLength: item.characterLength })), chapterIndex.value, currentCharacterOffset.value)
  })

  onLoad((query: Record<string, string | undefined>) => {
    chapterIdQuery.value = query.chapterId || ''
    const offset = Number(query.offset)
    hasExplicitOffset.value = query.offset !== undefined
    requestedOffset.value = Number.isFinite(offset) && offset > 0 ? Math.floor(offset) : 0
    const index = Number(query.chapterIndex)
    if (Number.isFinite(index) && index >= 0) chapterIndex.value = Math.floor(index)
    const id = query.bookId || ''
    if (id) void loadBookAndChapter(id)
  })
  onShow(() => {
    const saved = getStorageSync(settingsKey) as Partial<ReaderSettings> | undefined
    if (saved) settings.value = { ...settings.value, ...saved }
    if (settings.value.mode === 'paged' && body.value) void buildMeasuredPages()
    if (waiting.value) startWaitingPoll()
  })
  onHide(() => { stopWaitingPoll(); persistProgress() })
  onUnmounted(() => { stopWaitingPoll(); if (progressTimer) clearTimeout(progressTimer); persistProgress() })
  watch(() => [settings.value.mode, settings.value.fontSize, settings.value.lineHeight, settings.value.margin] as const, () => {
    setStorageSync(settingsKey, settings.value)
    if (settings.value.mode === 'paged' && body.value) void buildMeasuredPages()
  })

  const rectFor = (selector: string): Promise<Rect | null> => new Promise(resolve => {
    let query = uni.createSelectorQuery()
    if (instance?.proxy) query = query.in(instance.proxy)
    query.select(selector).boundingClientRect((rect) => {
      if (!rect || !('width' in rect) || !('height' in rect)) resolve(null)
      else resolve({ width: rect.width, height: rect.height })
    }).exec()
  })
  const breakAtParagraph = (text: string, start: number, maxEnd: number) => {
    if (maxEnd >= text.length) return maxEnd
    const floor = start + Math.floor((maxEnd - start) * 0.65)
    let boundary = text.lastIndexOf('\n\n', maxEnd)
    if (boundary >= floor) return boundary + 2
    boundary = text.lastIndexOf('\n', maxEnd)
    if (boundary >= floor) return boundary + 1
    return maxEnd
  }
  const buildMeasuredPages = async () => {
    if (!body.value) { pages.value = []; pageIndex.value = 0; return }
    const run = ++paginationRun
    await nextTick()
    const rect = await rectFor('.page-area')
    if (!rect || rect.width <= 0 || rect.height <= 0) return
    containerHeight.value = rect.height
    const widthRpx = rect.width * 750 / Math.max(1, uni.getSystemInfoSync().windowWidth)
    const lines = rect.height / Math.max(1, settings.value.fontSize * settings.value.lineHeight / 750 * uni.getSystemInfoSync().windowWidth)
    const columns = widthRpx / Math.max(1, settings.value.fontSize * 0.55)
    const estimate = Math.max(500, Math.floor(lines * columns * 0.78))
    const result: PageSlice[] = []
    let start = 0
    while (start < body.value.length && run === paginationRun) {
      let end = breakAtParagraph(body.value, start, Math.min(body.value.length, start + estimate))
      let measured = false
      for (let attempt = 0; attempt < 8; attempt += 1) {
        measureText.value = body.value.slice(start, end)
        await nextTick()
        const textRect = await rectFor('.measure-host')
        if (!textRect || textRect.height <= rect.height || end - start <= 300) { measured = true; break }
        end = start + Math.max(300, Math.floor((end - start) * 0.78))
        end = breakAtParagraph(body.value, start, end)
      }
      if (!measured && end <= start) end = Math.min(body.value.length, start + estimate)
      if (end <= start) end = Math.min(body.value.length, start + 1)
      result.push({ text: body.value.slice(start, end), startOffset: start })
      start = end
    }
    if (run !== paginationRun) return
    pages.value = result
    const target = Math.max(0, result.findIndex(page => requestedOffset.value >= page.startOffset && requestedOffset.value <= page.startOffset + page.text.length))
    pageIndex.value = target
    currentCharacterOffset.value = Math.max(0, Math.min(requestedOffset.value - (result[target]?.startOffset || 0), result[target]?.text.length || 0))
  }

  const restoreScrollPosition = async () => {
    if (!body.value || settings.value.mode !== 'scroll') return
    await nextTick()
    const area = await rectFor('.page-area')
    const content = await rectFor('.page-content')
    if (!area || !content) return
    containerHeight.value = area.height
    const maxScroll = Math.max(0, content.height - area.height)
    scrollTop.value = Math.floor(maxScroll * Math.min(1, requestedOffset.value / Math.max(1, body.value.length)))
  }

  const loadBookAndChapter = async (id: string) => {
    loading.value = true
    errorMessage.value = ''
    try {
      book.value = await getNovelBook(id)
      if (!book.value) throw new Error('小说不存在或当前账户无权访问')
      if (book.value.source === 'network') {
        try {
          const remoteProgress = await getNovelProgress(id)
          if (remoteProgress) cloudRevision.value = remoteProgress.revision
          if (!chapterIdQuery.value) {
            const localAt = book.value.progress.lastReadAt || 0
            const remoteAt = remoteProgress?.lastReadAt ? Date.parse(remoteProgress.lastReadAt) || 0 : 0
            if (remoteProgress?.chapterId && remoteAt >= localAt) {
              chapterIdQuery.value = remoteProgress.chapterId
              chapterIndex.value = remoteProgress.chapterIndex
              requestedOffset.value = remoteProgress.characterOffset
              hasExplicitOffset.value = true
            } else if (book.value.progress.chapterId) {
              chapterIdQuery.value = book.value.progress.chapterId
              chapterIndex.value = book.value.progress.chapterIndex
              requestedOffset.value = book.value.progress.characterOffset
              hasExplicitOffset.value = true
            }
          }
        } catch { /* 云端进度不可用时继续使用设备记录 */ }
      }
      await loadCurrentChapter()
    } catch (error) { errorMessage.value = error instanceof Error ? error.message : '无法打开小说' }
    finally { loading.value = false }
  }
  const loadCatalogPageForIndex = async (targetIndex: number) => {
    if (!book.value || book.value.source !== 'network') return null
    const pageNumber = Math.floor(targetIndex / 100) + 1
    const page = await getNovelChapters(book.value.id, pageNumber, 100)
    book.value = await mergeNetworkCatalogPage(book.value.id, page)
    return book.value.chapters.find(item => item.chapterIndex === targetIndex) || null
  }
  const loadCurrentChapter = async () => {
    if (!book.value) return
    waiting.value = false
    errorMessage.value = ''
    let found = chapterIdQuery.value ? book.value.chapters.find(item => item.id === chapterIdQuery.value) || null : book.value.chapters.find(item => item.chapterIndex === chapterIndex.value) || null
    if (!found && book.value.source === 'network') found = await loadCatalogPageForIndex(chapterIndex.value)
    if (!found && book.value.source === 'local') found = book.value.chapters[Math.min(chapterIndex.value, book.value.chapters.length - 1)] || null
    if (!found) throw new Error('当前章节目录尚未就绪或章节已移除')
    chapter.value = found
    chapterIndex.value = found.chapterIndex
    chapterIdQuery.value = found.id
    const cached = await readNovelChapter(book.value, found.id)
    if (cached) {
      body.value = cached.body
      if (!hasExplicitOffset.value && book.value.progress.chapterId === found.id) requestedOffset.value = book.value.progress.characterOffset
      requestedOffset.value = Math.min(requestedOffset.value, body.value.length)
      currentCharacterOffset.value = requestedOffset.value
      if (settings.value.mode === 'paged') await buildMeasuredPages()
      else await restoreScrollPosition()
      scheduleProgressSave()
      return
    }
    if (book.value.source === 'local') {
      errorMessage.value = '本地章节文件缺失或校验不通过，请重新导入原文件。'
      return
    }
    const remote = await getNovelChapter(book.value.id, found.id)
    if (remote.cacheStatus !== 'CACHED' || !remote.content) {
      waiting.value = remote.cacheStatus === 'QUEUED' || remote.cacheStatus === 'COLLECTING'
      errorMessage.value = remote.errorCode === 'UNAVAILABLE' ? '来源当前不可访问。' : ''
      if (waiting.value) startWaitingPoll()
      return
    }
    body.value = remote.content
    currentCharacterOffset.value = Math.min(requestedOffset.value, body.value.length)
    if (book.value.allowOffline && remote.contentHash) {
      await storeRemoteChapterOffline(book.value.id, found.id, body.value, remote.contentHash, remote.contentVersion, found)
      book.value = await getNovelBook(book.value.id)
    }
    if (settings.value.mode === 'paged') await buildMeasuredPages()
      else await restoreScrollPosition()
    scheduleProgressSave()
  }

  const pollChapter = async () => {
    if (!book.value || !chapter.value || loading.value || !waiting.value) return
    try {
      const remote = await getNovelChapter(book.value.id, chapter.value.id)
      if (remote.cacheStatus === 'CACHED' && remote.content) {
        waiting.value = false
        stopWaitingPoll()
        body.value = remote.content
        if (book.value.allowOffline && remote.contentHash) {
          await storeRemoteChapterOffline(book.value.id, chapter.value.id, body.value, remote.contentHash, remote.contentVersion, chapter.value)
          book.value = await getNovelBook(book.value.id)
        }
        if (settings.value.mode === 'paged') await buildMeasuredPages()
      else await restoreScrollPosition()
        scheduleProgressSave()
      } else if (remote.cacheStatus === 'FAILED' || remote.cacheStatus === 'UNAVAILABLE') {
        waiting.value = false
        stopWaitingPoll()
        errorMessage.value = '来源不可用或采集失败，请在任务页查看原因。'
      }
    } catch { /* 离线时保留等待界面和本地进度 */ }
  }
  const startWaitingPoll = () => { stopWaitingPoll(); if (waiting.value) waitingTimer = setInterval(() => { void pollChapter() }, 5000) }
  const stopWaitingPoll = () => { if (waitingTimer) clearInterval(waitingTimer); waitingTimer = undefined }
  const retryChapter = () => { void loadCurrentChapter() }
  const scheduleProgressSave = () => { if (progressTimer) clearTimeout(progressTimer); progressTimer = setTimeout(() => { void persistProgress() }, 2500) }
  const persistProgress = async () => {
    if (!book.value || !chapter.value || !body.value) return
    const offset = Math.max(0, Math.min(currentCharacterOffset.value, body.value.length))
    const local = saveNovelProgress(book.value.id, chapter.value.id, offset, chapter.value.contentVersion)
    if (!local || book.value.source !== 'network') return
    const bodyProgress = { chapterId: chapter.value.id, chapterIndex: chapter.value.chapterIndex, paragraphIndex: 0, characterOffset: offset, contentVersion: chapter.value.contentVersion, progressPercent: book.value.chapterCount ? ((chapter.value.chapterIndex + offset / Math.max(1, body.value.length)) * 100) / book.value.chapterCount : 0 }
    try {
      const saved = await putNovelProgress(book.value.id, { ...bodyProgress, expectedRevision: cloudRevision.value })
      cloudRevision.value = saved.revision
    } catch {
      try {
        const latest = await getNovelProgress(book.value.id)
        if (!latest) return
        cloudRevision.value = latest.revision
        const saved = await putNovelProgress(book.value.id, { ...bodyProgress, expectedRevision: latest.revision })
        cloudRevision.value = saved.revision
      } catch { /* 云端不可用时，设备进度仍已本地保存 */ }
    }
  }
  const onScroll = (event: { detail: { scrollTop: number; scrollHeight?: number } }) => {
    const maxScroll = Math.max(1, (event.detail.scrollHeight || 1) - containerHeight.value)
    currentCharacterOffset.value = Math.min(body.value.length, Math.max(0, Math.floor((event.detail.scrollTop / maxScroll) * body.value.length)))
    scheduleProgressSave()
  }
  const onPageChange = (event: { detail: { current: number } }) => {
    pageIndex.value = event.detail.current
    const page = pages.value[pageIndex.value]
    if (page) currentCharacterOffset.value = Math.min(body.value.length, page.startOffset)
    scheduleProgressSave()
  }
  const turnPage = (step: number) => {
    if (settings.value.mode !== 'paged') return
    const next = pageIndex.value + step
    if (next >= 0 && next < pages.value.length) pageIndex.value = next
    else if (step > 0) void moveChapter(1)
    else if (step < 0) void moveChapter(-1)
  }
  const moveChapter = async (step: number) => {
    if (!book.value || !chapter.value) return
    await persistProgress()
    const nextIndex = chapter.value.chapterIndex + step
    if (nextIndex < 0 || nextIndex >= book.value.chapterCount) { uni.showToast({ title: step > 0 ? '已经是最后一章' : '已经是第一章', icon: 'none' }); return }
    chapterIndex.value = nextIndex
    chapterIdQuery.value = ''
    requestedOffset.value = 0
    hasExplicitOffset.value = false
    body.value = ''
    pages.value = []
    loading.value = true
    try { await loadCurrentChapter() } catch (error) { errorMessage.value = error instanceof Error ? error.message : '章节加载失败' }
    finally { loading.value = false }
  }
  const previousChapter = () => moveChapter(-1)
  const nextChapter = () => moveChapter(1)
  const toggleChrome = () => { showChrome.value = !showChrome.value }
  const openCatalog = () => book.value && uni.navigateTo({ url: '/subPackages/tools/novel-reader/catalog?bookId=' + encodeURIComponent(book.value.id) })
  const openDownloads = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/downloads?bookId=' + encodeURIComponent(book.value?.id || '') })
  const openSettings = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/settings' })
  const goBack = () => uni.navigateBack()
  const addBookmark = async () => {
    if (!book.value || !chapter.value) return
    const offset = Math.min(currentCharacterOffset.value, body.value.length)
    const excerpt = body.value.slice(offset, offset + 100).trim()
    const local = addNovelBookmark(book.value.id, chapter.value.id, offset, chapter.value.contentVersion, excerpt)
    if (book.value.source === 'network') {
      try { const remote = await createNovelBookmark(book.value.id, { chapterId: chapter.value.id, characterOffset: offset, contentVersion: chapter.value.contentVersion }); linkServerBookmark(local.id, remote.bookmarkId) }
      catch { uni.showToast({ title: '已保存本地书签，云端同步稍后重试', icon: 'none' }); return }
    }
    uni.showToast({ title: '书签已保存', icon: 'success' })
    void local
  }


</script>
<style scoped lang="scss">
.reader { min-height: calc(100vh - 100rpx); display: flex; flex-direction: column; background: var(--theme-bg); color: var(--theme-text); }
.theme-eye { background: #e5efdd; color: #29422d; } .theme-paper { background: #f2e8d5; color: #4b4030; } .theme-night { background: #10151b; color: #dfe6ed; }
.reader-head { min-height: 88rpx; padding: 0 24rpx; display: flex; align-items: center; justify-content: space-between; border-bottom: 1rpx solid var(--theme-border); }
.nav-action { min-width: 74rpx; min-height: 72rpx; display: flex; align-items: center; justify-content: center; color: var(--theme-brand); font-size: 22rpx; }
.chapter-heading { min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4rpx; }
.book-title { max-width: 420rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--theme-text-secondary); font-size: 19rpx; }
.chapter-title { max-width: 480rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--theme-text); font-size: 22rpx; font-weight: 600; }
.reading-area { position: relative; flex: 1; min-height: 0; }
.page-area { width: 100%; height: calc(100vh - 250rpx); }
.page-content { box-sizing: border-box; padding: 38rpx var(--reader-margin, 36rpx) 48rpx; }
.reading-text { color: inherit; font-size: var(--reader-font-size, 34rpx); line-height: var(--reader-line-height, 1.75); white-space: pre-wrap; text-align: justify; }
.scroll-mode .reading-text { display: block; padding-bottom: 220rpx; }
.measure-host { position: fixed; left: -10000rpx; top: 0; width: 100%; visibility: hidden; pointer-events: none; }
.measure-host .page-content { min-height: 0; }
.tap-zones { position: absolute; inset: 0; display: flex; }
.tap-zone { height: 100%; } .tap-zone.left,.tap-zone.right { width: 28%; } .tap-zone.center { flex: 1; }
.reader-foot { padding: 0 24rpx env(safe-area-inset-bottom); background: inherit; }
.progress-track { height: 5rpx; background: var(--theme-border); } .progress-value { height: 100%; background: var(--theme-brand); }
.toolbar { min-height: 88rpx; display: flex; align-items: center; justify-content: space-between; }
.toolbar-item { min-width: 68rpx; min-height: 72rpx; display: flex; justify-content: center; align-items: center; color: var(--theme-text-secondary); font-size: 20rpx; }
.page-count { display: block; padding-bottom: 10rpx; color: var(--theme-text-tertiary); text-align: center; font-size: 18rpx; }
.reader-state { min-height: calc(100vh - 230rpx); padding: 36rpx; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 16rpx; text-align: center; }
.state-title { color: var(--theme-text); font-size: 27rpx; font-weight: 650; } .state-copy { color: var(--theme-text-secondary); font-size: 22rpx; line-height: 1.65; }
.state-button,.state-link { margin: 6rpx 0 0; min-width: 230rpx; color: var(--theme-brand); background: var(--theme-surface); font-size: 22rpx; }
