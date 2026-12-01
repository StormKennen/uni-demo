<template>
  <PageLayout title="下载任务">
    <view class="page">
      <view class="summary"><text class="title">下载与采集</text><text class="caption">服务器采集和本地离线下载分别统计，不用模拟进度。</text></view>
      <view class="storage"><text>本设备缓存</text><text>{{ formatSize(localBytes) }}</text><text class="storage-sub">服务器缓存 {{ formatSize(serverBytes) }} / {{ formatSize(serverQuota) }}</text></view>
      <view class="tabs"><text :class="{active: tab === 'server'}" @click="tab = 'server'">服务器采集</text><text :class="{active: tab === 'local'}" @click="tab = 'local'">本地离线</text></view>
      <view v-if="loading" class="state">正在同步真实任务状态…</view>
      <view v-else-if="tab === 'server' && tasks.length" class="task-list">
        <view v-for="task in tasks" :key="task.taskId" class="task-card">
          <view class="task-head"><text class="task-name">{{ bookTitle(task.bookId) }}</text><text class="task-status">{{ statusLabel(task.status) }}</text></view>
          <text class="task-kind">{{ ['COLLECT_CATALOG', 'REFRESH_BOOK'].includes(task.taskType) ? '目录发现 / 章节采集' : task.taskType === 'PRIORITY_CHAPTER' ? '优先章节' : '全书章节采集' }}</text>
          <view class="progress"><view class="progress-value" :style="{ width: task.progress + '%' }" /></view>
          <text class="task-count">已缓存 {{ task.completedChapters }} · 失败 {{ task.failedChapters }} · 跳过 {{ task.skippedChapters }} / {{ task.eligibleChapters }} 章</text>
          <text v-if="task.cursor.catalogPending" class="task-count">目录页 {{ task.cursor.catalogPageCount }} · 后续目录待发现</text>
          <text v-if="task.errorMessage" class="error">{{ task.errorMessage }}</text>
          <view class="actions">
            <button v-if="['QUEUED','RUNNING','PAUSE_REQUESTED'].includes(task.status)" @click="act(task, 'pause')">暂停</button>
            <button v-if="task.status === 'PAUSED'" @click="act(task, 'resume')">继续</button>
            <button v-if="['FAILED','PARTIAL_FAILED'].includes(task.status)" @click="act(task, 'retry')">重试失败章节</button>
            <button v-if="['QUEUED','RUNNING','PAUSED'].includes(task.status)" @click="act(task, 'cancel')">取消</button>
          </view>
        </view>
      </view>
      <view v-else-if="tab === 'local' && localBooks.length" class="task-list">
        <view v-for="book in localBooks" :key="book.id" class="task-card">
          <view class="task-head"><text class="task-name">{{ book.title }}</text><text class="task-status">{{ cachedCount(book) }}/{{ book.chapterCount }} 章</text></view>
          <view class="progress"><view class="progress-value" :style="{ width: localProgress(book) + '%' }" /></view>
          <text class="task-count">本地已占用 {{ formatSize(book.localCachedBytes) }}，服务端状态不会自动等同于本地缓存。</text>
          <view class="actions"><button :disabled="!book.allowOffline || downloadingBookId === book.id" @click="cacheNext(book)">缓存后续20章</button><button :disabled="!book.allowOffline || downloadingBookId === book.id" @click="cacheAll(book)">缓存全书</button></view>
          <text v-if="downloadingBookId === book.id" class="task-count">本次下载已持久缓存 {{ downloadDone }}/{{ downloadTotal }} 章</text>
          <button class="clear" @click="clearLocal(book)">清理本书离线缓存</button>
        </view>
      </view>
      <view v-else class="state">{{ tab === 'server' ? '当前没有服务器采集任务。网络小说需要授权书源并确认导入。' : '当前没有可下载到本地的网络书籍。' }}</view>
      <text v-if="errorMessage" class="error-note">{{ errorMessage }}</text>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { ref, onUnmounted } from 'vue'
  import { onLoad, onShow, onHide } from '@dcloudio/uni-app'
  import { clearNovelOfflineCache, getNovelLocalStorageBytes, listNovelBooks, storeRemoteChapterOffline, type CachedNovelBook } from './localStore'
  import { cancelNovelTask, getNovelChapterBatch, getNovelOfflineManifest, getNovelStorage, getNovelTasks, pauseNovelTask, resumeNovelTask, retryNovelTask, type NovelTaskView } from './api'
  import { getStorageSync } from '@/utils/storage'
  const tab = ref<'server' | 'local'>('server')
  const loading = ref(false)
  const errorMessage = ref('')
  const tasks = ref<NovelTaskView[]>([])
  const localBooks = ref<CachedNovelBook[]>([])
  const localBytes = ref(0)
  const serverBytes = ref(0)
  const serverQuota = ref(0)
  const downloadingBookId = ref('')
  const downloadDone = ref(0)
  const downloadTotal = ref(0)
  const titles = ref<Record<string, string>>({})
  let timer: ReturnType<typeof setInterval> | undefined
  let pageVisible = true
  const statusMap: Record<string, string> = { PENDING: '等待启动', DISCOVERING: '发现目录', QUEUED: '排队中', RUNNING: '采集中', PAUSE_REQUESTED: '正在暂停', PAUSED: '已暂停', COMPLETED: '已完成', PARTIAL_FAILED: '部分失败', FAILED: '失败', CANCEL_REQUESTED: '正在取消', CANCELLED: '已取消' }
  const statusLabel = (value: string) => statusMap[value] || value
  const formatSize = (bytes: number) => bytes < 1024 * 1024 ? Math.round(bytes / 1024) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB'
  const cachedCount = (book: CachedNovelBook) => book.chapters.filter(item => item.localCacheStatus === 'CACHED').length
  const localProgress = (book: CachedNovelBook) => book.chapterCount ? Math.round(cachedCount(book) * 100 / book.chapterCount) : 0
  const bookTitle = (id: string) => titles.value[id] || '小说 ' + id.slice(-6)
  onLoad((query: Record<string, string | undefined>) => { if (query.bookId) tab.value = 'server' })
  onShow(() => { pageVisible = true; void refresh(); startPolling() })
  onHide(() => { pageVisible = false; stopPolling() })
  onUnmounted(() => stopPolling())
  const refresh = async () => {
    loading.value = true
    errorMessage.value = ''
    try {
      const [server, storage, books] = await Promise.all([getNovelTasks(1, 100), getNovelStorage(), listNovelBooks()])
      tasks.value = server.items
      serverBytes.value = storage.usedBytes
      serverQuota.value = storage.quotaBytes
      localBooks.value = books.filter(book => book.source === 'network')
      localBytes.value = books.reduce((sum, book) => sum + book.localCachedBytes, 0)
      titles.value = books.reduce<Record<string, string>>((result, book) => { result[book.id] = book.title; return result }, {})
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '无法同步服务器任务。离线缓存可继续使用。'
      localBooks.value = await listNovelBooks().then(items => items.filter(book => book.source === 'network'))
      localBytes.value = localBooks.value.reduce((sum, book) => sum + book.localCachedBytes, 0)
    } finally { loading.value = false }
  }
  const startPolling = () => { stopPolling(); timer = setInterval(() => { if (!loading.value) void refresh() }, 5000) }
  const stopPolling = () => { if (timer) clearInterval(timer); timer = undefined }
  const act = async (task: NovelTaskView, action: 'pause' | 'resume' | 'cancel' | 'retry') => {
    try {
      if (action === 'pause') await pauseNovelTask(task.taskId)
      else if (action === 'resume') await resumeNovelTask(task.taskId)
      else if (action === 'cancel') await cancelNovelTask(task.taskId)
      else await retryNovelTask(task.taskId)
      await refresh()
    } catch (error) { errorMessage.value = error instanceof Error ? error.message : '任务操作失败'; uni.showToast({ title: errorMessage.value, icon: 'none' }) }
  }
  const ensureWifiPermission = async () => {
    const preferences = getStorageSync('NOVEL_READER_SETTINGS_V2') as { wifiOnly?: boolean } | undefined
    if (!preferences?.wifiOnly) return
    const network = await new Promise<string>((resolve, reject) => uni.getNetworkType({ success: result => resolve(result.networkType), fail: reject }))
    if (network !== 'wifi') throw new Error('设置为仅WiFi下载，请连接WiFi后继续')
  }
  const cacheChapters = async (book: CachedNovelBook, all: boolean) => {
    if (downloadingBookId.value) return
    if (!book.allowOffline) { uni.showToast({ title: '该书源未授权离线缓存', icon: 'none' }); return }
    downloadingBookId.value = book.id
    downloadDone.value = 0
    errorMessage.value = ''
    try {
      await ensureWifiPermission()
      const manifest = await getNovelOfflineManifest(book.id)
      const localCached = new Set(book.chapters.filter(item => item.localCacheStatus === 'CACHED').map(item => item.id))
      const afterIndex = book.progress.chapterIndex || 0
      const candidates = manifest.chapters.filter(item => item.serverCacheStatus === 'CACHED' && !localCached.has(item.chapterId) && (all || item.chapterIndex >= afterIndex)).slice(0, all ? manifest.totalChapters : 20)
      downloadTotal.value = candidates.length
      if (!candidates.length) { uni.showToast({ title: '没有已就绪且未下载的章节', icon: 'none' }); return }
      for (let start = 0; start < candidates.length; start += 3) {
        if (!pageVisible) break
        const usage = await getNovelLocalStorageBytes()
        if (usage >= 200 * 1024 * 1024) throw new Error('本设备小说缓存已达到 200 MB，请先清理空间')
        const batch = candidates.slice(start, start + 3)
        const result = await getNovelChapterBatch(book.id, batch.map(item => item.chapterId))
        for (const item of result.items) {
          if (item.cacheStatus !== 'CACHED' || !item.content || !item.contentHash) continue
          const meta = manifest.chapters.find(chapter => chapter.chapterId === item.chapterId)
          if (!meta) continue
          await storeRemoteChapterOffline(book.id, item.chapterId, item.content, item.contentHash, item.contentVersion, { id: meta.chapterId, chapterIndex: meta.chapterIndex, title: meta.title, characterOffset: 0, characterLength: meta.characterLength, wordCount: meta.wordCount, contentHash: meta.contentHash, contentVersion: meta.contentVersion, serverCacheStatus: meta.serverCacheStatus })
          downloadDone.value += 1
        }
        localBooks.value = await listNovelBooks().then(items => items.filter(item => item.source === 'network'))
      }
      uni.showToast({ title: pageVisible ? '离线章节已写入设备' : '已保存部分章节，可稍后继续', icon: 'success' })
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '离线下载失败，可稍后重试'
    } finally {
      downloadingBookId.value = ''
      await refresh()
    }
  }
  const cacheNext = (book: CachedNovelBook) => cacheChapters(book, false)
  const cacheAll = (book: CachedNovelBook) => cacheChapters(book, true)
  const clearLocal = async (book: CachedNovelBook) => uni.showModal({ title: '清理本地缓存', content: '清除《' + book.title + '》的离线章节，不影响服务器采集缓存。', success: async result => { if (!result.confirm) return; try { await clearNovelOfflineCache(book.id); await refresh() } catch { uni.showToast({ title: '清理失败，请重试', icon: 'none' }) } } })
</script>
<style scoped lang="scss">
.page { min-height: 100vh; box-sizing: border-box; padding: 28rpx 30rpx 50rpx; background: var(--theme-bg); }
.summary { display: flex; flex-direction: column; gap: 10rpx; padding: 10rpx 4rpx 22rpx; }
.title { color: var(--theme-text); font-size: 31rpx; font-weight: 700; } .caption { color: var(--theme-text-secondary); font-size: 22rpx; line-height: 1.55; }
.storage { display: flex; flex-wrap: wrap; gap: 14rpx; padding: 20rpx; border-radius: 18rpx; color: var(--theme-text); background: var(--theme-surface); font-size: 22rpx; }
.storage-sub { width: 100%; color: var(--theme-text-secondary); font-size: 19rpx; }
.tabs { display: flex; gap: 26rpx; padding: 24rpx 8rpx 14rpx; color: var(--theme-text-secondary); font-size: 23rpx; }
.tabs .active { color: var(--theme-brand); font-weight: 650; }
.task-list { display: flex; flex-direction: column; gap: 16rpx; }
.task-card { padding: 22rpx; border-radius: 18rpx; background: var(--theme-surface); }
.task-head { display: flex; justify-content: space-between; gap: 16rpx; }
.task-name { color: var(--theme-text); font-size: 24rpx; font-weight: 650; } .task-status { color: var(--theme-brand); font-size: 21rpx; }
.task-kind,.task-count { display: block; margin-top: 10rpx; color: var(--theme-text-secondary); font-size: 20rpx; }
.progress { height: 8rpx; margin-top: 14rpx; border-radius: 8rpx; background: var(--theme-border); }
.progress-value { height: 100%; border-radius: inherit; background: var(--theme-brand); }
.error,.error-note { display: block; margin-top: 12rpx; color: var(--theme-danger); font-size: 20rpx; }
.actions { display: flex; gap: 10rpx; margin-top: 16rpx; } .actions button,.clear { margin: 0; color: var(--theme-brand); background: var(--theme-surface-2); font-size: 20rpx; }
.clear { margin-top: 14rpx; }
.state { min-height: 42vh; display: flex; align-items: center; justify-content: center; color: var(--theme-text-secondary); font-size: 22rpx; text-align: center; line-height: 1.6; }
</style>
