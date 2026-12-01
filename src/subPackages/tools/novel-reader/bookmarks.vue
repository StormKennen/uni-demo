<template>
  <PageLayout title="书签">
    <view class="page">
      <text class="heading">{{ book?.title || '书签' }}</text>
      <view v-if="localBookmarks.length" class="list">
        <view v-for="item in localBookmarks" :key="item.id" class="bookmark" @click="openBookmark(item.chapterId, item.characterOffset)">
          <text class="chapter">{{ chapterTitle(item.chapterId) }}</text><text class="excerpt">{{ item.excerpt || '已保存阅读位置' }}</text>
          <text v-if="item.note" class="note">{{ item.note }}</text>
          <view class="row"><text class="time">{{ timeLabel(item.createdAt) }}</text><text class="delete" @click.stop="removeLocal(item)">删除{{ item.serverBookmarkId ? '（同步）' : '' }}</text></view>
        </view>
      </view>
      <view v-if="serverOnly.length" class="list server-list">
        <text class="section-title">其他设备同步书签</text>
        <view v-for="item in serverOnly" :key="item.bookmarkId" class="bookmark" @click="openBookmark(item.chapterId, item.characterOffset)">
          <text class="chapter">{{ chapterTitle(item.chapterId) }}</text><text class="excerpt">{{ item.excerpt || '已保存阅读位置' }}</text>
          <text v-if="item.note" class="note">{{ item.note }}</text>
          <view class="row"><text class="time">{{ timeLabel(item.createdAt) }}</text><text class="delete" @click.stop="removeServer(item.bookmarkId)">删除</text></view>
        </view>
      </view>
      <view v-if="!localBookmarks.length && !serverOnly.length" class="empty">还没有书签。阅读时点击“书签”可以保存当前位置。</view>
      <text v-if="errorMessage" class="error">{{ errorMessage }}</text>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { onLoad, onShow } from '@dcloudio/uni-app'
  import { getNovelBook, listNovelBookmarks, removeNovelBookmark, type CachedNovelBook, type NovelLocalBookmark } from './localStore'
  import { deleteNovelBookmark, getNovelBookmarks, type NovelBookmarkView } from './api'
  const bookId = ref('')
  const book = ref<CachedNovelBook | null>(null)
  const localBookmarks = ref<NovelLocalBookmark[]>([])
  const serverBookmarks = ref<NovelBookmarkView[]>([])
  const errorMessage = ref('')
  const serverOnly = computed(() => serverBookmarks.value.filter(item => !localBookmarks.value.some(local => local.serverBookmarkId === item.bookmarkId)))
  onLoad((query: Record<string, string | undefined>) => { bookId.value = query.bookId || '' })
  onShow(() => { void reload() })
  const reload = async () => {
    book.value = await getNovelBook(bookId.value)
    localBookmarks.value = listNovelBookmarks(bookId.value)
    serverBookmarks.value = []
    errorMessage.value = ''
    if (book.value?.source === 'network') {
      try { serverBookmarks.value = (await getNovelBookmarks(bookId.value, 1, 100)).items }
      catch { errorMessage.value = '云端书签暂不可用，本地书签仍可查看。' }
    }
  }
  const chapterTitle = (id: string) => book.value?.chapters.find(chapter => chapter.id === id)?.title || '章节已更新'
  const openBookmark = (chapterId: string, offset: number) => uni.navigateTo({ url: '/subPackages/tools/novel-reader/reader?bookId=' + encodeURIComponent(bookId.value) + '&chapterId=' + encodeURIComponent(chapterId) + '&offset=' + offset })
  const removeLocal = async (item: NovelLocalBookmark) => {
    try { if (item.serverBookmarkId && book.value?.source === 'network') await deleteNovelBookmark(bookId.value, item.serverBookmarkId); removeNovelBookmark(item.id); await reload() }
    catch (error) { uni.showToast({ title: error instanceof Error ? error.message : '书签删除失败', icon: 'none' }) }
  }
  const removeServer = async (bookmarkId: string) => {
    try { await deleteNovelBookmark(bookId.value, bookmarkId); await reload() }
    catch (error) { uni.showToast({ title: error instanceof Error ? error.message : '书签删除失败', icon: 'none' }) }
  }
  const timeLabel = (value: number | string) => { const date = new Date(value); return date.getFullYear() + '/' + (date.getMonth() + 1) + '/' + date.getDate() }
</script>
<style scoped lang="scss">
.page { min-height: 100vh; box-sizing: border-box; padding: 28rpx 30rpx 46rpx; background: var(--theme-bg); }
.heading { display: block; margin: 10rpx 4rpx 20rpx; color: var(--theme-text); font-size: 28rpx; font-weight: 650; }
.list { display: flex; flex-direction: column; gap: 14rpx; } .server-list { margin-top: 24rpx; }
.bookmark { padding: 20rpx; border-radius: 16rpx; background: var(--theme-surface); }
.chapter { display: block; color: var(--theme-brand); font-size: 21rpx; font-weight: 650; }
.excerpt { display: block; margin-top: 10rpx; color: var(--theme-text); font-size: 23rpx; line-height: 1.65; }
.note { display: block; margin-top: 8rpx; color: var(--theme-text-secondary); font-size: 21rpx; }
.row { display: flex; justify-content: space-between; margin-top: 14rpx; color: var(--theme-text-tertiary); font-size: 19rpx; }
.delete { color: var(--theme-danger); } .section-title { color: var(--theme-text); font-size: 24rpx; font-weight: 650; }
.error { display: block; margin-top: 20rpx; color: var(--theme-danger); font-size: 20rpx; }
.empty { min-height: 45vh; display: flex; align-items: center; justify-content: center; color: var(--theme-text-secondary); font-size: 22rpx; text-align: center; }
</style>
