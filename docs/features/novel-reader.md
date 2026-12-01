# 小说阅读器 — 前后端 P0 规格与页面路由

## 元信息

发布端 H5 + mp-weixin；tools/novel-reader；网络书架需要登录，纯本地书籍不需要登录；接口以 express-mongo-docker Swagger 和 Apifox 生成客户端为唯一契约。

## 路由

- /subPackages/tools/novel-reader/index：我的书架、搜索、排序、继续阅读、移除。
- /subPackages/tools/novel-reader/import：本地文件/网络 URL 导入；网络源预览授权后确认。
- /subPackages/tools/novel-reader/detail?id=bookId：元信息/目录/服务端任务与本地缓存统计。
- /subPackages/tools/novel-reader/reader?id=bookId&chapterId=id：阅读器只取当前章与有限前后 buffer。
- /subPackages/tools/novel-reader/catalog?id=bookId：不加载正文的目录。
- /subPackages/tools/novel-reader/downloads：真实服务端采集及本地离线任务状态分栏展示。
- /subPackages/tools/novel-reader/settings：排版、主题、本地缓存限额。
- /subPackages/tools/novel-reader/bookmarks?id=bookId：书签管理。

## 本地与网络数据边界

本地 TXT/MD 默认离线导入、解析、保存，不上传原文件；100KB/1/5/20MB 实测。网络源通过后端预览、确认、异步授权采集，服务器缓存与设备缓存分开展示。列表/正文不把整本存入普通 storage，不把整本放进 Vue 响应式数据。小型索引设置走 storage.ts；H5 正文 IndexedDB，微信正文 USER_DATA_PATH 分章文件，临时文件不可作为持久路径。账户身份命名空间隔离，退出/换号前保护旧账户目录。

## 阅读交互

纵向滚动和横向翻页、上一章/下一章、目录、进度、字号/间距/边距、明亮/护眼/羊皮纸/夜间主题、书签、下章预取。阅读位置持久化 chapterId + characterOffset + contentVersion + revision；字体和 viewport 改变按字符偏移恢复。分页按尺寸测量，渲染当前页与有限前后窗口。页面隐藏停止轮询，返回前台重新同步。

## 核验限制

不读取任意站点页面、不在前端直连第三方书源，不使用裸 uni.request/fetch。网络导入最终基于生成 API。没有 Apifox 授权时，前端 API 集成标记 BLOCKED，不手工改生成文件。微信 GBK/GB18030、iOS/Android、飞行模式和 3000 章节压力测试未实测前均 NOT_RUN。
