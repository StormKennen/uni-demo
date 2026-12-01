<template>
  <PageLayout title="小说书架">
    <view class="page">
      <view class="hero">
        <text class="eyebrow">READING SHELF</text>
        <text class="headline">把故事，留在手边。</text>
        <text class="subtitle">本地离线 · 网络分章缓存 · 随时续读</text>
      </view>
      <view class="actions">
        <button class="primary" @click="openImport">导入小说</button>
        <button class="secondary" @click="openDownloads">下载任务</button>
      </view>
      <view class="search-wrap">
        <input v-model="keyword" class="search" placeholder="搜索书名或作者" confirm-type="search" />
        <text class="refresh" @click="reload">刷新</text>
      </view>
      <view class="shelf-head">
        <text class="section-title">我的书架</text>
        <text class="count">{{ filteredBooks.length }} 本</text>
      </view>
      <view v-if="loading" class="state"><text>正在读取书架…</text></view>
      <view v-else-if="filteredBooks.length" class="book-list">
        <view v-for="book in filteredBooks" :key="book.id" class="book-card" @click="openBook(book)" @longpress="removeBook(book)">
          <view class="cover" :class="coverClass(book)"><text class="cover-glyph">{{ book.title.slice(0, 1) }}</text><text class="cover-small">{{ book.source === 'local' ? 'LOCAL' : 'ONLINE' }}</text></view>
          <view class="book-info">
            <text class="book-title">{{ book.title }}</text>
            <text class="book-author">{{ book.author || (book.source === 'local' ? '本地电子书' : '网络书源') }}</text>
            <text class="book-meta">{{ book.source === 'local' ? '本地文件' : '授权网络书源' }} · {{ book.chapterCount }} 章</text>
            <view class="book-progress"><view class="progress-track"><view class="progress-value" :style="{ width: book.progress.progressPercent + '%' }" /></view><text>{{ book.progress.progressPercent }}%</text></view>
            <text v-if="book.source === 'network'" class="cache-status">本地 {{ cachedCount(book) }}/{{ book.chapterCount }} 章 · 服务端 {{ book.serverCachedChapterCount }} 章</text>
            <text v-else class="cache-status">已离线缓存 {{ formatSize(book.localCachedBytes) }}</text>
          </view>
          <text class="more" @click.stop="removeBook(book)">移除</text>
        </view>
      </view>
      <view v-else class="empty">
        <view class="empty-mark">阅</view>
        <text class="empty-title">还没有加入小说</text>
        <text class="empty-copy">导入 TXT / MD，或从已审核授权的网络书源开始阅读。</text>
        <button class="primary empty-action" @click="openImport">选择一本小说</button>
      </view>
      <text v-if="syncMessage" class="sync-note">{{ syncMessage }}</text>
      <text class="footnote">原始本地文件不会上传；网络正文只在来源授权范围内缓存。</text>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { onShow } from '@dcloudio/uni-app'
  import { reportToolVisit } from '@/utils/tracker'
  import { listNovelBooks, removeNovelBook, syncNetworkBookshelf, type CachedNovelBook } from './localStore'
  import { removeNovelFromBookshelf } from './api'
  const books = ref<CachedNovelBook[]>([])
  const keyword = ref('')
  const loading = ref(false)
  const syncMessage = ref('')
  const filteredBooks = computed(() => books.value.filter(book => !keyword.value.trim() || (book.title + ' ' + book.author).toLowerCase().includes(keyword.value.trim().toLowerCase())))
  const reload = async () => {
    loading.value = true
    syncMessage.value = ''
    try {
      try { await syncNetworkBookshelf() } catch { syncMessage.value = '网络书架暂未同步，离线书籍仍可继续阅读。' }
      books.value = await listNovelBooks()
    } finally { loading.value = false }
  }
  onShow(() => { reportToolVisit('novel-reader'); void reload() })
  const openImport = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/import' })
  const openDownloads = () => uni.navigateTo({ url: '/subPackages/tools/novel-reader/downloads' })
  const openBook = (book: CachedNovelBook) => uni.navigateTo({ url: (book.source === 'local' ? '/subPackages/tools/novel-reader/reader' : '/subPackages/tools/novel-reader/detail') + '?bookId=' + encodeURIComponent(book.id) })
  const coverClass = (book: CachedNovelBook) => 'cover-' + (Math.abs(book.id.charCodeAt(0)) % 4)
  const cachedCount = (book: CachedNovelBook) => book.chapters.filter(chapter => chapter.localCacheStatus === 'CACHED').length
  const formatSize = (size: number) => size < 1024 * 1024 ? Math.round(size / 1024) + ' KB' : (size / 1024 / 1024).toFixed(1) + ' MB'
  const removeBook = (book: CachedNovelBook) => uni.showModal({ title: '移除小说', content: '将从本设备书架和离线缓存中移除《' + book.title + '》。原始导入文件不受影响。', success: async result => { if (!result.confirm) return; try { if (book.source === 'network') await removeNovelFromBookshelf(book.id); await removeNovelBook(book.id); await reload() } catch { uni.showToast({ title: '移除失败，请确认网络后重试', icon: 'none' }) } } })
</script>
<style scoped lang="scss">
.page { min-height: 100vh; box-sizing: border-box; padding: 28rpx 32rpx 50rpx; background: var(--theme-bg); }
.hero { display: flex; flex-direction: column; padding: 20rpx 8rpx 30rpx; }
.eyebrow { color: var(--theme-brand); font-size: 20rpx; letter-spacing: 3rpx; font-weight: 650; }
.headline { margin-top: 16rpx; color: var(--theme-text); font-size: 40rpx; font-weight: 700; }
.subtitle { margin-top: 12rpx; color: var(--theme-text-secondary); font-size: 24rpx; }
.actions { display: flex; gap: 16rpx; margin-bottom: 28rpx; }
.primary,.secondary { flex: 1; margin: 0; min-height: 82rpx; line-height: 82rpx; border-radius: 16rpx; font-size: 25rpx; font-weight: 600; }
.primary { color: var(--theme-surface); background: var(--theme-brand); }
.secondary { color: var(--theme-brand); background: var(--theme-surface-2); }
.search-wrap { display: flex; align-items: center; gap: 16rpx; padding: 0 18rpx; min-height: 76rpx; border-radius: 16rpx; background: var(--theme-surface); }
.search { flex: 1; min-width: 0; color: var(--theme-text); font-size: 24rpx; }
.refresh { min-width: 64rpx; min-height: 64rpx; display: flex; align-items: center; justify-content: center; color: var(--theme-brand); font-size: 22rpx; }
.shelf-head { display: flex; align-items: baseline; margin: 32rpx 4rpx 18rpx; }
.section-title { color: var(--theme-text); font-size: 31rpx; font-weight: 650; }
.count { margin-left: 14rpx; color: var(--theme-text-secondary); font-size: 22rpx; }
.book-list { display: flex; flex-direction: column; gap: 16rpx; }
.book-card { display: flex; align-items: center; gap: 18rpx; min-height: 210rpx; padding: 18rpx; border-radius: 20rpx; background: var(--theme-surface); box-shadow: 0 6rpx 22rpx var(--theme-shadow-xs); }
.cover { width: 116rpx; height: 164rpx; flex-shrink: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; border-radius: 12rpx; color: var(--theme-surface); background: var(--theme-brand); }
.cover-1 { background: var(--theme-text-secondary); } .cover-2 { background: var(--theme-warning); } .cover-3 { background: var(--theme-danger); }
.cover-glyph { font-size: 48rpx; font-weight: 700; } .cover-small { margin-top: 12rpx; font-size: 14rpx; letter-spacing: 2rpx; }
.book-info { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 8rpx; }
.book-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--theme-text); font-size: 27rpx; font-weight: 650; }
.book-author,.book-meta,.cache-status { color: var(--theme-text-secondary); font-size: 20rpx; }
.book-progress { display: flex; align-items: center; gap: 10rpx; color: var(--theme-text-secondary); font-size: 19rpx; }
.progress-track { flex: 1; height: 6rpx; border-radius: 6rpx; background: var(--theme-border); }
.progress-value { height: 100%; border-radius: inherit; background: var(--theme-brand); }
.more { min-width: 60rpx; min-height: 72rpx; display: flex; align-items: center; justify-content: center; color: var(--theme-text-tertiary); font-size: 20rpx; }
.empty,.state { min-height: 470rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.empty-mark { width: 108rpx; height: 132rpx; display: flex; align-items: center; justify-content: center; border-radius: 14rpx; background: var(--theme-surface-2); color: var(--theme-brand); font-size: 54rpx; }
.empty-title { margin-top: 26rpx; color: var(--theme-text); font-size: 29rpx; font-weight: 650; }
.empty-copy { margin-top: 12rpx; color: var(--theme-text-secondary); font-size: 22rpx; line-height: 1.65; }
.empty-action { flex: 0 0 auto; width: 300rpx; margin-top: 24rpx; }
.sync-note,.footnote { display: block; margin-top: 22rpx; color: var(--theme-text-tertiary); font-size: 20rpx; line-height: 1.6; text-align: center; }
</style>
