<template>
  <PageLayout title="章节目录">
    <view class="page">
      <view class="heading"><text class="title">{{ book?.title || '章节目录' }}</text><text class="summary">{{ total }} 章 · 第 {{ page }} / {{ totalPages }} 页</text></view>
      <input v-model="keyword" class="search" placeholder="查找章节标题" />
      <view v-if="loading" class="state">正在加载目录…</view>
      <view v-else-if="filtered.length" class="chapter-list">
        <view v-for="chapter in filtered" :key="chapter.id" class="chapter-row" @click="openChapter(chapter)">
          <text class="chapter-no">{{ chapter.chapterIndex + 1 }}</text>
          <view class="chapter-title"><text>{{ chapter.title }}</text><text class="chapter-state" v-if="book?.source === 'network'">{{ chapter.localCacheStatus === 'CACHED' ? '已离线' : chapter.serverCacheStatus === 'CACHED' ? '在线缓存' : '待采集' }}</text></view>
          <text class="arrow">›</text>
        </view>
      </view>
      <view v-else class="state">当前目录页没有章节</view>
      <view v-if="book?.source === 'network'" class="pager"><button :disabled="page <= 1 || loading" @click="changePage(page - 1)">上一页</button><button :disabled="page >= totalPages || loading" @click="changePage(page + 1)">下一页</button></view>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { onLoad, onShow } from '@dcloudio/uni-app'
  import { getNovelBook as getLocalBook, storeNetworkNovel, type CachedNovelBook, type NovelChapterIndex } from './localStore'
  import { getNovelBook, getNovelChapters } from './api'
  const bookId = ref('')
  const book = ref<CachedNovelBook | null>(null)
  const chapters = ref<NovelChapterIndex[]>([])
  const page = ref(1)
  const pageSize = 100
  const total = ref(0)
  const totalPages = ref(1)
  const loading = ref(false)
  const keyword = ref('')
  const filtered = computed(() => chapters.value.filter(chapter => !keyword.value.trim() || chapter.title.toLowerCase().includes(keyword.value.trim().toLowerCase())))
  onLoad((query: Record<string, string | undefined>) => { bookId.value = query.bookId || '' })
  onShow(() => { if (bookId.value) void loadPage(page.value) })
  const loadPage = async (pageNumber: number) => {
    loading.value = true
    try {
      const local = await getLocalBook(bookId.value)
      if (!local) throw new Error('小说不存在或当前账户无权访问')
      book.value = local
      if (local.source === 'local') {
        chapters.value = local.chapters
        total.value = local.chapterCount
        totalPages.value = 1
        page.value = 1
        return
      }
      const [remote, catalog] = await Promise.all([getNovelBook(bookId.value), getNovelChapters(bookId.value, pageNumber, pageSize)])
      const source = remote.source as { sourceId?: string; policyStatus?: string; authorizationScope?: { allowOffline?: boolean } } | null
      const items: NovelChapterIndex[] = catalog.items.map(item => ({ id: item.chapterId, chapterIndex: item.chapterIndex, title: item.title, characterOffset: 0, characterLength: item.characterLength, wordCount: item.wordCount, contentHash: item.contentHash, contentVersion: item.contentVersion, localCacheStatus: 'NOT_CACHED', serverCacheStatus: item.cacheStatus }))
      book.value = await storeNetworkNovel({ id: bookId.value, title: String(remote.title || local.title), author: String(remote.author || local.author), description: String(remote.description || local.description), sourceId: source?.sourceId || local.sourceId || '', chapterCount: Number(remote.chapterCount) || catalog.pagination.total, chapters: items, serverCachedChapterCount: Number(remote.cachedChapterCount) || 0, catalogVersion: catalog.catalogVersion, allowOffline: !!source?.authorizationScope?.allowOffline, policyStatus: source?.policyStatus || 'pending_review' })
      chapters.value = book.value.chapters.filter(item => item.chapterIndex >= (pageNumber - 1) * pageSize && item.chapterIndex < pageNumber * pageSize)
      total.value = catalog.pagination.total
      totalPages.value = Math.max(1, catalog.pagination.totalPages)
      page.value = pageNumber
    } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : '目录加载失败', icon: 'none' }) }
    finally { loading.value = false }
  }
  const changePage = (next: number) => { if (next >= 1 && next <= totalPages.value) void loadPage(next) }
  const openChapter = (chapter: NovelChapterIndex) => uni.navigateTo({ url: '/subPackages/tools/novel-reader/reader?bookId=' + encodeURIComponent(bookId.value) + '&chapterId=' + encodeURIComponent(chapter.id) + '&chapterIndex=' + chapter.chapterIndex })
</script>
<style scoped lang="scss">
.page { min-height: 100vh; padding: 26rpx 30rpx 48rpx; box-sizing: border-box; background: var(--theme-bg); }
.heading { padding: 8rpx 4rpx 22rpx; display: flex; flex-direction: column; gap: 10rpx; }
.title { color: var(--theme-text); font-size: 30rpx; font-weight: 700; } .summary { color: var(--theme-text-secondary); font-size: 21rpx; }
.search { height: 76rpx; box-sizing: border-box; padding: 0 18rpx; border-radius: 14rpx; color: var(--theme-text); background: var(--theme-surface); font-size: 23rpx; }
.chapter-list { margin-top: 18rpx; overflow: hidden; border-radius: 18rpx; background: var(--theme-surface); }
.chapter-row { min-height: 84rpx; display: flex; align-items: center; gap: 16rpx; padding: 0 18rpx; border-bottom: 1rpx solid var(--theme-border); }
.chapter-no { width: 50rpx; color: var(--theme-text-tertiary); font-size: 20rpx; text-align: center; }
.chapter-title { flex: 1; display: flex; flex-direction: column; gap: 6rpx; min-width: 0; color: var(--theme-text); font-size: 23rpx; }
.chapter-state { color: var(--theme-text-tertiary); font-size: 18rpx; } .arrow { color: var(--theme-text-tertiary); font-size: 32rpx; }
.pager { display: flex; gap: 14rpx; margin-top: 22rpx; } .pager button { flex: 1; margin: 0; color: var(--theme-brand); background: var(--theme-surface); font-size: 22rpx; }
.state { min-height: 50vh; display: flex; align-items: center; justify-content: center; color: var(--theme-text-secondary); font-size: 23rpx; }
</style>
