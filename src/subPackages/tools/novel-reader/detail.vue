<template>
  <PageLayout title="小说详情">
    <view class="page">
      <view v-if="loading" class="state">正在读取小说状态…</view>
      <view v-else-if="book" class="content">
        <view class="book-header">
          <view class="cover"><text class="cover-glyph">{{ book.title.slice(0, 1) }}</text><text class="cover-small">ONLINE</text></view>
          <view class="heading"><text class="title">{{ book.title }}</text><text class="author">{{ book.author || '作者未提供' }}</text><text class="source">{{ sourceName }} · {{ policyStatus }}</text></view>
        </view>
        <text class="description">{{ book.description || '来源未提供作品简介。' }}</text>
        <view class="stats">
          <view><text class="stat-number">{{ book.chapterCount }}</text><text class="stat-label">目录章节</text></view>
          <view><text class="stat-number">{{ book.serverCachedChapterCount }}</text><text class="stat-label">服务器缓存</text></view>
          <view><text class="stat-number">{{ cachedLocalCount }}</text><text class="stat-label">本地离线</text></view>
        </view>
        <view class="task" v-if="task">
          <view class="task-heading"><text class="task-title">后台采集</text><text class="task-status">{{ statusLabel(task.status) }}</text></view>
          <view class="progress"><view class="progress-value" :style="{ width: task.progress + '%' }" /></view>
          <text class="task-meta">已缓存 {{ task.completedChapters }} / {{ task.eligibleChapters }} 章 · 失败 {{ task.failedChapters }} 章</text>
          <text v-if="task.errorMessage" class="error">{{ task.errorMessage }}</text>
          <view class="task-actions"><button v-if="['RUNNING', 'QUEUED'].includes(task.status)" @click="controlTask('pause')">暂停</button><button v-if="task.status === 'PAUSED'" @click="controlTask('resume')">继续</button><button v-if="['FAILED', 'PARTIAL_FAILED'].includes(task.status)" @click="controlTask('retry')">重试失败章节</button></view>
        </view>
        <view class="primary-actions"><button class="primary" @click="startReading">继续阅读</button><button class="secondary" @click="openCatalog">目录</button></view>
        <view class="section-title">缓存管理</view>
        <view class="cache-row"><view><text class="cache-label">来源许可</text><text class="cache-desc">{{ book.allowOffline ? '允许将已缓存章节下载到本地' : '仅允许在线阅读，不可离线保存' }}</text></view><button v-if="book.allowOffline" class="text-button" @click="cacheNext">缓存后续</button></view>
        <view class="cache-row"><view><text class="cache-label">目录状态</text><text class="cache-desc">{{ isCatalogPending ? '仍在发现后续目录页' : '目录已同步' }} · catalog v{{ book.catalogVersion }}</text></view><button class="text-button" @click="refreshCatalog">更新</button></view>
      </view>
      <view v-else class="error-state"><text>{{ errorMessage || '小说状态暂不可用' }}</text><button @click="reload">重试</button></view>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { onLoad, onShow } from '@dcloudio/uni-app'
  import { getNovelBook as getLocalBook, storeNetworkNovel, type CachedNovelBook } from './localStore'
  import { getNovelBook, getNovelChapters, getNovelTask, pauseNovelTask, resumeNovelTask, retryNovelTask, refreshNovelCatalog, type NovelTaskView } from './api'
  import type { NovelChapterIndex } from './localStore'
  const bookId = ref('')
  const book = ref<CachedNovelBook | null>(null)
  const task = ref<NovelTaskView | null>(null)
  const loading = ref(false)
  const errorMessage = ref('')
  const sourceName = ref('')
  const policyStatus = ref('')
  const cachedLocalCount = computed(() => book.value?.chapters.filter(chapter => chapter.localCacheStatus === 'CACHED').length || 0)
  const isCatalogPending = computed(() => {
    const current = task.value
    return !!current && ['COLLECT_CATALOG', 'REFRESH_BOOK'].includes(current.taskType) && !['COMPLETED', 'FAILED', 'PARTIAL_FAILED', 'CANCELLED'].includes(current.status)
  })
  const statusLabels: Record<string, string> = { PENDING: '等待启动', DISCOVERING: '发现目录', QUEUED: '排队中', RUNNING: '采集中', PAUSE_REQUESTED: '正在暂停', PAUSED: '已暂停', COMPLETED: '已完成', PARTIAL_FAILED: '部分失败', FAILED: '失败', CANCEL_REQUESTED: '正在取消', CANCELLED: '已取消' }
  const statusLabel = (status: string) => statusLabels[status] || status
  onLoad((query: Record<string, string | undefined>) => { bookId.value = query.bookId || '' })
  onShow(() => { if (bookId.value) void reload() })
  const reload = async () => {
    if (!bookId.value) return
    loading.value = true
    errorMessage.value = ''
    try {
      const [remote, chapters] = await Promise.all([getNovelBook(bookId.value), getNovelChapters(bookId.value, 1, 100)])
      const local = await getLocalBook(bookId.value)
      const source = remote.source as { sourceId?: string; name?: string; policyStatus?: string; authorizationScope?: { allowOffline?: boolean } } | null
      sourceName.value = source?.name || ''
      policyStatus.value = source?.policyStatus || ''
      const chapterIndex: NovelChapterIndex[] = chapters.items.map(item => ({ id: item.chapterId, chapterIndex: item.chapterIndex, title: item.title, characterOffset: 0, characterLength: item.characterLength, wordCount: item.wordCount, contentHash: item.contentHash, contentVersion: item.contentVersion, localCacheStatus: 'NOT_CACHED', serverCacheStatus: item.cacheStatus }))
      book.value = await storeNetworkNovel({ id: bookId.value, title: String(remote.title || '未命名小说'), author: String(remote.author || ''), description: String(remote.description || ''), sourceId: source?.sourceId || String(remote.sourceId || ''), chapterCount: Number(remote.chapterCount) || chapters.pagination.total, chapters: chapterIndex, serverCachedChapterCount: Number(remote.cachedChapterCount) || 0, catalogVersion: Number(remote.catalogVersion) || chapters.catalogVersion, allowOffline: !!source?.authorizationScope?.allowOffline, policyStatus: source?.policyStatus || 'pending_review' })
      const remoteTask = remote.latestTask as NovelTaskView | null
      task.value = remoteTask || null
      if (remoteTask?.taskId) task.value = await getNovelTask(remoteTask.taskId)
      if (local && local.localCachedBytes > 0 && book.value.localCachedBytes === 0) book.value = { ...book.value, localCachedBytes: local.localCachedBytes }
    } catch (error) {
      const local = await getLocalBook(bookId.value)
      if (local) book.value = local
      else errorMessage.value = error instanceof Error ? error.message : '小说状态读取失败'
    } finally { loading.value = false }
  }
  const startReading = () => { if (book.value) uni.navigateTo({ url: '/subPackages/tools/novel-reader/reader?bookId=' + encodeURIComponent(book.value.id) }) }
  const openCatalog = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/catalog?bookId=' + encodeURIComponent(bookId.value) })
  const controlTask = async (action: 'pause' | 'resume' | 'retry') => {
    if (!task.value) return
    try {
      task.value = action === 'pause' ? await pauseNovelTask(task.value.taskId) : action === 'resume' ? await resumeNovelTask(task.value.taskId) : await retryNovelTask(task.value.taskId)
    } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : '任务状态操作失败', icon: 'none' }) }
  }
  const refreshCatalog = async () => {
    try { task.value = await refreshNovelCatalog(bookId.value).then(result => result.task); await reload() } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : '目录更新失败', icon: 'none' }) }
  }
  const cacheNext = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/downloads?bookId=' + encodeURIComponent(bookId.value) })
</script>
<style scoped lang="scss">
.page { min-height: 100vh; box-sizing: border-box; padding: 28rpx 32rpx 52rpx; background: var(--theme-bg); }
.content { display: flex; flex-direction: column; }
.book-header { display: flex; gap: 22rpx; padding: 14rpx 0 24rpx; }
.cover { width: 144rpx; height: 196rpx; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 16rpx; background: var(--theme-brand); color: var(--theme-surface); }
.cover-glyph { font-size: 56rpx; font-weight: 700; } .cover-small { margin-top: 12rpx; font-size: 15rpx; letter-spacing: 3rpx; }
.heading { min-width: 0; flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12rpx; }
.title { color: var(--theme-text); font-size: 31rpx; font-weight: 700; line-height: 1.35; } .author,.source { color: var(--theme-text-secondary); font-size: 22rpx; }
.description { color: var(--theme-text-secondary); font-size: 23rpx; line-height: 1.7; padding: 12rpx 0 24rpx; }
.stats { display: flex; justify-content: space-around; padding: 20rpx 10rpx; border-radius: 18rpx; background: var(--theme-surface); }
.stats view { display: flex; flex-direction: column; align-items: center; gap: 8rpx; } .stat-number { color: var(--theme-text); font-size: 28rpx; font-weight: 700; } .stat-label { color: var(--theme-text-secondary); font-size: 20rpx; }
.task { margin-top: 22rpx; padding: 22rpx; border-radius: 18rpx; background: var(--theme-surface); }
.task-heading { display: flex; justify-content: space-between; } .task-title { color: var(--theme-text); font-size: 25rpx; font-weight: 650; } .task-status { color: var(--theme-brand); font-size: 22rpx; }
.progress { height: 8rpx; margin-top: 18rpx; border-radius: 8rpx; background: var(--theme-border); } .progress-value { height: 100%; border-radius: inherit; background: var(--theme-brand); }
.task-meta,.error { display: block; margin-top: 12rpx; color: var(--theme-text-secondary); font-size: 21rpx; } .error { color: var(--theme-danger); }
.task-actions { display: flex; gap: 12rpx; margin-top: 14rpx; } .task-actions button { margin: 0; min-width: 120rpx; font-size: 21rpx; color: var(--theme-brand); background: var(--theme-surface-2); }
.primary-actions { display: flex; gap: 14rpx; margin: 24rpx 0 30rpx; } .primary,.secondary { flex: 1; margin: 0; min-height: 80rpx; border-radius: 16rpx; font-size: 24rpx; }
.primary { background: var(--theme-brand); color: var(--theme-surface); } .secondary { background: var(--theme-surface-2); color: var(--theme-brand); }
.section-title { margin: 10rpx 0 12rpx; color: var(--theme-text); font-size: 27rpx; font-weight: 650; }
.cache-row { min-height: 96rpx; display: flex; align-items: center; justify-content: space-between; border-bottom: 1rpx solid var(--theme-border); }
.cache-row view { display: flex; flex-direction: column; gap: 8rpx; } .cache-label { color: var(--theme-text); font-size: 23rpx; } .cache-desc { color: var(--theme-text-secondary); font-size: 20rpx; }
.text-button { margin: 0; padding: 0 12rpx; color: var(--theme-brand); background: transparent; font-size: 21rpx; }
.state,.error-state { min-height: 55vh; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 20rpx; color: var(--theme-text-secondary); }
</style>
