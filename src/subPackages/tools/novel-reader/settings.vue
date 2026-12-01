<template>
  <PageLayout title="阅读设置">
    <view class="page">
      <text class="intro">排版偏好保存在本设备，仅影响当前阅读界面。</text>
      <view class="group">
        <text class="group-title">阅读方式</text>
        <view class="choices"><view v-for="item in modes" :key="item.value" class="choice" :class="{ active: settings.mode === item.value }" @click="update('mode', item.value)">{{ item.label }}</view></view>
      </view>
      <view class="group">
        <text class="group-title">显示</text>
        <view class="setting"><text>字号</text><view class="adjust"><text class="step" @click="adjust('fontSize', -2)">A−</text><text>{{ settings.fontSize }} rpx</text><text class="step" @click="adjust('fontSize', 2)">A+</text></view></view>
        <view class="setting"><text>行距</text><view class="adjust"><text class="step" @click="adjust('lineHeight', -0.1)">−</text><text>{{ settings.lineHeight.toFixed(1) }}</text><text class="step" @click="adjust('lineHeight', 0.1)">＋</text></view></view>
        <view class="setting"><text>页边距</text><view class="adjust"><text class="step" @click="adjust('margin', -4)">−</text><text>{{ settings.margin }} rpx</text><text class="step" @click="adjust('margin', 4)">＋</text></view></view>
      </view>
      <view class="group">
        <text class="group-title">背景主题</text>
        <view class="themes"><view v-for="item in themes" :key="item.value" class="theme" :class="[item.value, { active: settings.theme === item.value }]" @click="update('theme', item.value)"><text>{{ item.label }}</text></view></view>
      </view>
      <view class="group">
        <view class="setting"><view><text class="group-title">仅WiFi下载</text><text class="hint">缓存全书时避免使用移动数据</text></view><switch :checked="settings.wifiOnly" color="var(--theme-brand)" @change="update('wifiOnly', $event.detail.value)" /></view>
      </view>
      <!-- #ifdef MP-WEIXIN -->
      <view class="group setting"><text class="group-title">保持屏幕常亮</text><switch :checked="settings.keepScreenOn" color="var(--theme-brand)" @change="toggleKeepScreenOn" /></view>
      <!-- #endif -->
      <button class="reset" @click="reset">恢复默认设置</button>
    </view>
  </PageLayout>
</template>
<script setup lang="ts">
  import { reactive } from 'vue'
  import { getStorageSync, setStorageSync } from '@/utils/storage'
  type Mode = 'scroll' | 'paged'
  type Theme = 'light' | 'eye' | 'paper' | 'night'
  interface Settings { mode: Mode; fontSize: number; lineHeight: number; margin: number; theme: Theme; keepScreenOn: boolean; wifiOnly: boolean }
  const defaults: Settings = { mode: 'scroll', fontSize: 34, lineHeight: 1.75, margin: 36, theme: 'paper', keepScreenOn: false, wifiOnly: false }
  const previous = getStorageSync('NOVEL_READER_SETTINGS_V2') as Partial<Settings> | undefined
  const settings = reactive<Settings>({ ...defaults, ...(previous || {}) })
  const modes = [{ label: '上下滚动', value: 'scroll' as const }, { label: '横向分页', value: 'paged' as const }]
  const themes = [{ label: '明亮', value: 'light' as const }, { label: '护眼', value: 'eye' as const }, { label: '羊皮纸', value: 'paper' as const }, { label: '夜间', value: 'night' as const }]
  const persist = () => setStorageSync('NOVEL_READER_SETTINGS_V2', { ...settings })
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => { settings[key] = value; persist() }
  const adjust = (key: 'fontSize' | 'lineHeight' | 'margin', delta: number) => {
    if (key === 'fontSize') settings.fontSize = Math.max(26, Math.min(50, settings.fontSize + delta))
    if (key === 'lineHeight') settings.lineHeight = Math.round(Math.max(1.4, Math.min(2.2, settings.lineHeight + delta)) * 10) / 10
    if (key === 'margin') settings.margin = Math.max(16, Math.min(72, settings.margin + delta))
    persist()
  }
  const toggleKeepScreenOn = (event: { detail: { value: boolean } }) => {
    settings.keepScreenOn = event.detail.value
    // #ifdef MP-WEIXIN
    uni.setKeepScreenOn({ keepScreenOn: settings.keepScreenOn })
    // #endif
    persist()
  }
  const reset = () => { Object.assign(settings, defaults); persist(); uni.showToast({ title: '已恢复默认设置', icon: 'success' }) }
</script>
<style scoped lang="scss">
.page { min-height: 100vh; padding: 26rpx 30rpx 48rpx; box-sizing: border-box; background: var(--theme-bg); }
.intro { display: block; margin: 8rpx 4rpx 24rpx; color: var(--theme-text-secondary); font-size: 22rpx; line-height: 1.6; }
.group { margin-bottom: 18rpx; padding: 22rpx; border-radius: 18rpx; background: var(--theme-surface); }
.group-title { display: block; margin-bottom: 16rpx; color: var(--theme-text); font-size: 25rpx; font-weight: 650; }
.choices,.themes { display: flex; flex-wrap: wrap; gap: 12rpx; }
.choice,.theme { min-height: 64rpx; padding: 0 20rpx; display: flex; align-items: center; border-radius: 13rpx; background: var(--theme-surface-2); color: var(--theme-text-secondary); font-size: 21rpx; }
.choice.active,.theme.active { color: var(--theme-brand); outline: 2rpx solid var(--theme-brand); }
.setting { min-height: 76rpx; display: flex; align-items: center; justify-content: space-between; color: var(--theme-text); font-size: 23rpx; }
.setting .group-title { margin: 0; }
.hint { display: block; margin-top: 6rpx; color: var(--theme-text-secondary); font-size: 19rpx; }
.adjust { display: flex; align-items: center; gap: 16rpx; color: var(--theme-text-secondary); font-size: 21rpx; }
.step { min-width: 62rpx; min-height: 58rpx; display: flex; align-items: center; justify-content: center; border-radius: 12rpx; background: var(--theme-surface-2); color: var(--theme-brand); }
.theme.light { background: #ffffff; color: #121a26; } .theme.eye { background: #e5efdd; color: #29422d; } .theme.paper { background: #f2e8d5; color: #4b4030; } .theme.night { background: #1a222d; color: #e9ecf0; }
.reset { width: 100%; margin-top: 26rpx; min-height: 76rpx; color: var(--theme-danger); background: var(--theme-surface); font-size: 23rpx; }
</style>
