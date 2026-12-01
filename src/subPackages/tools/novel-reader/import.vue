<template>
  <PageLayout title="导入小说">
    <view class="page">
      <view class="intro">
        <text class="eyebrow">ADD A BOOK</text>
        <text class="title">把下一段故事放进书架</text>
        <text class="subtitle">本地 TXT / Markdown 不会上传原文件；网络书籍仅连接已审核且授权的书源。</text>
      </view>
      <view class="tabs">
        <button class="tab" :class="{ active: mode === 'local' }" @click="mode = 'local'">本地文件</button>
        <button class="tab" :class="{ active: mode === 'network' }" @click="mode = 'network'">网络小说</button>
      </view>
      <view v-if="mode === 'local'" class="panel">
        <view class="file-symbol">TXT</view>
        <text class="panel-title">从设备导入</text>
        <text class="panel-copy">支持 TXT 与 Markdown，最大 20 MB。文件仅在当前设备解析并分章保存。</text>
        <button class="primary" :loading="importing" :disabled="importing" @click="pickLocalFile">{{ importing ? '正在解析并缓存章节…' : '选择 TXT / MD 文件' }}</button>
        <text class="note">支持 UTF-8、UTF-16；GBK/GB18030 由运行平台解码能力决定，无法可靠解码时会明确报错。</text>
      </view>
      <view v-else class="panel network-panel">
        <text class="panel-title">从授权书源导入</text>
        <text class="panel-copy">粘贴小说详情、目录或章节页。服务器只访问已启用且许可核验通过的来源；目录分页和正文采集在后台进行。</text>
        <textarea v-model="url" class="url-input" placeholder="粘贴小说网站链接" :maxlength="4096" auto-height />
        <button class="secondary" :loading="previewing" :disabled="previewing || !url.trim()" @click="preview">{{ previewing ? '正在检查来源和目录…' : '检查并预览' }}</button>
        <view v-if="errorMessage" class="error">{{ errorMessage }}</view>
        <view v-if="previewData" class="preview-card">
          <text class="preview-title">{{ previewData.title }}</text>
          <text class="preview-meta">{{ previewData.author || '作者未提供' }} · {{ previewData.chapterCountIsPartial ? '至少 ' : '' }}{{ previewData.chapterCount }} 章{{ previewData.hasMoreCatalogPages ? ' · 目录将在后台续扫' : '' }}</text>
          <text class="preview-source">书源：{{ previewData.source.name }} · 许可：{{ previewData.source.policyStatus }}</text>
          <text v-if="!previewData.canCache" class="error">该来源未授权服务器缓存，不能加入网络书架。</text>
          <view v-for="chapter in previewData.previewChapters" :key="chapter.chapterKey" class="preview-chapter">{{ chapter.chapterIndex + 1 }}　{{ chapter.title }}</view>
          <button class="primary" :loading="importing" :disabled="importing || !previewData.canCache" @click="importNetwork">{{ importing ? '正在加入并提交采集任务…' : '确认加入书架' }}</button>
        </view>
        <text class="note">如果来源需要登录、付费、验证码，或 robots / 站点策略禁止采集，系统会停止，不会尝试绕过。</text>
      </view>
      <button class="back" @click="goShelf">返回书架</button>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { ref } from 'vue'
  import { onShow } from '@dcloudio/uni-app'
  import { filePicker, isFilePickerCancel, type SelectedFile } from '@/platform/file'
  import { reportToolVisit } from '@/utils/tracker'
  import { importNovelLink, previewNovelLink, getNovelChapters, type NovelPreview } from './api'
  import { importLocalNovelBytes, storeNetworkNovel, type NovelChapterIndex } from './localStore'
  import { readNovelFileBytes } from './fileReader'

  const mode = ref<'local' | 'network'>('local')
  const importing = ref(false)
  const previewing = ref(false)
  const url = ref('')
  const errorMessage = ref('')
  const previewData = ref<NovelPreview | null>(null)
  onShow(() => reportToolVisit('novel-reader'))

  const pickLocalFile = async () => {
    if (importing.value) return
    importing.value = true
    errorMessage.value = ''
    try {
      const files = await filePicker.pickFile({ count: 1, extensions: ['txt', 'md', 'markdown'] })
      const file: SelectedFile | undefined = files[0]
      if (!file) return
      if ((file.size || 0) > 20 * 1024 * 1024) throw new Error('电子书不能超过 20 MB')
      const result = await importLocalNovelBytes(file.name, await readNovelFileBytes(file))
      if (result.duplicate) uni.showToast({ title: '这本书已经在书架了', icon: 'none' })
      else uni.showToast({ title: '已导入并缓存全文', icon: 'success' })
      uni.navigateTo({ url: '/subPackages/tools/novel-reader/reader?bookId=' + encodeURIComponent(result.book.id) })
    } catch (error) {
      if (!isFilePickerCancel(error)) errorMessage.value = error instanceof Error ? error.message : '导入失败，请重试'
    } finally {
      importing.value = false
    }
  }
  const preview = async () => {
    if (previewing.value || !url.value.trim()) return
    previewing.value = true
    errorMessage.value = ''
    previewData.value = null
    try {
      previewData.value = await previewNovelLink(url.value.trim())
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '来源暂不可用，请检查链接和许可状态'
    } finally {
      previewing.value = false
    }
  }
  const importNetwork = async () => {
    if (!previewData.value || importing.value || !previewData.value.canCache) return
    importing.value = true
    errorMessage.value = ''
    try {
      const result = await importNovelLink(url.value.trim(), previewData.value.title)
      const catalog = await getNovelChapters(result.bookId, 1, 100)
      const chapters: NovelChapterIndex[] = catalog.items.map(item => ({
        id: item.chapterId,
        chapterIndex: item.chapterIndex,
        title: item.title,
        characterOffset: 0,
        characterLength: item.characterLength,
        wordCount: item.wordCount,
        contentHash: item.contentHash,
        contentVersion: item.contentVersion,
        localCacheStatus: 'NOT_CACHED',
        serverCacheStatus: item.cacheStatus,
      }))
      const book = await storeNetworkNovel({
        id: result.bookId,
        title: result.title,
        author: previewData.value.author,
        description: previewData.value.description,
        sourceId: result.source.sourceId,
        chapterCount: result.chapterCount,
        chapters,
        serverCachedChapterCount: result.cachedChapterCount,
        catalogVersion: previewData.value.catalogVersion,
        allowOffline: result.source.authorizationScope.allowOffline,
        policyStatus: result.source.policyStatus,
      })
      uni.showToast({ title: '已加入书架，章节正在后台采集', icon: 'success' })
      uni.navigateTo({ url: '/subPackages/tools/novel-reader/detail?bookId=' + encodeURIComponent(book.id) })
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '导入失败，请稍后重试'
    } finally {
      importing.value = false
    }
  }
  const goShelf = () => uni.navigateBack()
</script>
<style scoped lang="scss">
.page { min-height: 100vh; box-sizing: border-box; padding: 30rpx 32rpx 48rpx; background: var(--theme-bg); }
.intro { display: flex; flex-direction: column; padding: 16rpx 6rpx 28rpx; }
.eyebrow { color: var(--theme-brand); font-size: 20rpx; letter-spacing: 3rpx; font-weight: 600; }
.title { margin-top: 16rpx; color: var(--theme-text); font-size: 38rpx; font-weight: 700; }
.subtitle { margin-top: 12rpx; color: var(--theme-text-secondary); font-size: 24rpx; line-height: 1.6; }
.tabs { display: flex; gap: 14rpx; margin-bottom: 22rpx; }
.tab { flex: 1; min-height: 76rpx; margin: 0; border-radius: 16rpx; background: var(--theme-surface-2); color: var(--theme-text-secondary); font-size: 25rpx; }
.tab.active { background: var(--theme-brand); color: #fff; }
.panel { padding: 30rpx; border-radius: 24rpx; background: var(--theme-surface); box-shadow: 0 8rpx 24rpx var(--theme-shadow-sm); }
.file-symbol { width: 88rpx; height: 112rpx; display: flex; align-items: center; justify-content: center; border-radius: 14rpx; background: var(--theme-surface-2); color: var(--theme-brand); font-size: 24rpx; font-weight: 700; }
.panel-title { display: block; margin-top: 24rpx; color: var(--theme-text); font-size: 30rpx; font-weight: 650; }
.panel-copy { display: block; margin-top: 12rpx; color: var(--theme-text-secondary); font-size: 23rpx; line-height: 1.65; }
.primary,.secondary { width: 100%; margin: 22rpx 0 0; min-height: 82rpx; line-height: 82rpx; border-radius: 16rpx; font-size: 26rpx; font-weight: 600; }
.primary { background: var(--theme-brand); color: #fff; }
.secondary { background: var(--theme-surface-2); color: var(--theme-brand); }
.url-input { min-height: 100rpx; box-sizing: border-box; margin-top: 22rpx; padding: 20rpx; border: 1rpx solid var(--theme-border); border-radius: 14rpx; color: var(--theme-text); background: var(--theme-bg); font-size: 24rpx; }
.preview-card { margin-top: 24rpx; padding: 22rpx; border-radius: 18rpx; background: var(--theme-surface-2); }
.preview-title { display: block; color: var(--theme-text); font-size: 28rpx; font-weight: 650; }
.preview-meta,.preview-source { display: block; margin-top: 10rpx; color: var(--theme-text-secondary); font-size: 22rpx; }
.preview-chapter { min-height: 66rpx; display: flex; align-items: center; border-bottom: 1rpx solid var(--theme-border); color: var(--theme-text); font-size: 22rpx; }
.note { display: block; margin-top: 24rpx; color: var(--theme-text-secondary); font-size: 21rpx; line-height: 1.6; }
.error { display: block; margin-top: 16rpx; color: var(--theme-danger); font-size: 22rpx; line-height: 1.5; }
.back { width: 100%; margin-top: 24rpx; min-height: 76rpx; color: var(--theme-text-secondary); background: transparent; font-size: 24rpx; }
</style>
