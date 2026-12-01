# Changelog

- 2026-11-29 [novel-reader] 前端扩展为TXT/MD本地分章解析、IndexedDB/微信USER_DATA_PATH逐章离线缓存、账户scope隔离、测量分页阅读、字符偏移进度/书签、网络书源预览/后台任务和设备批量缓存UI。网络客户端位于小说工具域并通过http.ts；Apifox自动生成仍待同步，真机/GBK小程序性能未验收。

- 2026-11-29 [novel-reader/engine] 新增纯算法文本引擎：TXT/Markdown 类型识别、UTF BOM 与 UTF-8/GBK/GB18030 解码、章节/段落分块、字符偏移/进度和 Markdown 安全文本清理；解码失败显式报错。
- 2026-11-29 [novel-reader] 新增本地 TXT 小说书架与 HTTPS 直链 TXT 全文下载缓存；支持章节目录、上/下章、阅读进度、字号/行距与背景模式，并注册工具入口。网络导入受微信小程序下载域名白名单及本地存储容量限制。

- 2026-11-26 [animal-sound-library] 播放器按音轨及签名重试销毁旧 AudioContext 并创建新上下文，结合会话/上下文代次校验隔离旧响应和迟到事件；暂停/停止态由播放器操作显式更新，新增旧上下文 stop/pause/ended/error/timeupdate 及同上下文恢复后的迟到 pause 事件回归测试。
- 2026-11-26 [animal-sound-library] 第二轮同步真实素材状态：系统代理已在后端采集进程内生效并成功发现候选；H5 与 MP-Weixin 构建通过，`pnpm test:run` 通过 162 files/910 tests（Vitest 包含 .agents/worktrees 与 .pnpm-store 重复副本），源码树 Vitest 34 files/200 tests 且动物播放器单测 6/6 通过；type-check 因 memo/editor、calendar、OSS 等无关模块错误失败；真实媒体播放、Apifox 同步与真实 OSS/Mongo 仍未验收，P1 保持门禁关闭。
- 2026-11-26 [animal-sound-library] 详情补充叫声释义免责声明：叫声含义随个体与情境变化，趣味标题不代表可靠或逐字翻译。
- 2026-11-26 [animal-sound-library] 新增 H5/微信小程序动物叫声目录与详情页，接入临时本地 API 契约、声音来源许可展示及共享单实例播放器；Apifox 同步仍待处理。

- 2026-11-25 [tools/compendium-swc/rune-score] 修复换图/评分并发时旧结果覆盖与 8 MB 上传限制缺失；提示识图图片会发送至识别服务，并校验 API 响应结构，避免异常数据导致结果页崩溃。
- 2026-11-19 [tools/game-coupons/ui] 券码行改为分层展示：券码下方完整显示奖励内容（无奖励时隐藏），下一行显示收录时间，避免奖励在右侧被截断。
- 2026-11-18 [tools/game-coupons/status] 按所选托管账号逐个调用现有 Apifox 封装查询兑换状态，避免数组序列化为非法 Mongo ID；手动兑换完成及页面返回时刷新状态。
- 2026-11-18 [tools/game-coupons/ui] 精简微信小程序兑换券主界面：移除重复步骤提示，将自动托管开关前置到账号区，明确底部“一键兑换”手动操作并压缩固定栏说明；保留现有接口和管理功能。
- 2026-11-17 [tools/game-coupons/ui] 将手动券码输入改为按需展开，并将全选/清空合并为单个切换操作；保留账号管理、券码查看、兑换与记录功能，减少默认界面操作项。
- 2026-11-17 [tools/compendium-swc/rune-score] 修复符文 Apifox 空 URL/错误 GET 契约，打通 metadata 与 evaluate 生成接口、识图 multipart 业务上传及错误码；加固编辑失效、重复评分与识图取消请求状态。

- 2026-11-17 [tools/game-coupons] 券码列表查询改为严格使用 Apifox 生成的 `getGameCouponsGameIdCodesQuery` 参数，仅传 `compendium_id`；仅在响应提供兑换账号状态时显示状态标签，避免无效参数导致 Mongo ID 校验错误及状态误报。
- 2026-11-09 [tools/compendium-swc/rune-score] 将符文评分页迁入独立分包，释放 tools 分包体积并规避微信小程序单包 2MB 上限。
- 2026-11-09 [build/mp-weixin] 将族谱与备忘录迁入 `record-tools`，图片拼接迁入 `media-tools`；保留 tools 旧路由轻量跳转并兼容分享参数，天气/海拔查询快照改用共享桥接。
- 2026-11-09 [tools/family-tree] 树形节点固定宽度、不缩放；姓名逐字竖排并按长度增高，展开后通过横纵拖动画布查看；性别只用于底色区分；有子女节点仅显示44×44的“+/−”圆形展开控件，不展示子女数量；展开/收起时保持当前视窗并锚定触发节点。

- 2026-11-06 [tools/compendium-swc/rune-score] 将符文智能评分入口显示在工具目录的魔灵召唤分类下，并归并最近使用记录。
- 2026-11-05 [tools/compendium-swc/rune-score] 新增符文智能评分工具页规格与入口登记；支持图片识别草稿、手动修正、场景/阶段评估、评分建议与现有图鉴人物跳转（DeepSeek Harness）

- 2026-10-24 [altitude/weather/memo] 补齐海拔查询失败重试及坐标/时间结果信息，接通天气地图选点与地点树重试；新增版本化查询快照备忘录块，可由天气或海拔结果创建，保存历史快照与地点引用。
- 2026-10-23 [tools/family-tree] 将 Canvas 树图调整为自上而下的支系布局，按可见子树分配横向空间，父节点居中对齐子代范围；同步连线、展开命中与适屏坐标。
- 2026-10-22 [altitude/query] 修复定位/海拔请求进行中切换到景区后，旧异步请求回填结果并覆盖景区界面的问题；增加请求代次校验，旧请求不再改写当前模式、结果、错误及加载状态。
- 2026-10-22 [tools/compendium-swc/lineups] 阵容筛选区统一保留“重置/搜索”操作，移除输入框旁的重复搜索按钮；主搜索按钮增加加载态与按压反馈。筛选提交仍由显式点击触发。

- 2026-10-20 [altitude/ui] 增加海拔表盘进度弧与指针同步缓动；外环关键刻度调整为 0/1500/2500/3500/4500m，刻线沿半径指向圆心。
- 2026-10-18 [tools/family-tree] 修正梁姓静态族谱关系：焕成、立成改为金耀之弟，与金耀同为叶合之子。
- 2026-10-18 [tools/family-tree] 修复 Canvas 树图点击展开失效：节点触摸命中前扣除 Canvas 实际视口偏移，统一屏幕触点与布局局部坐标；更新尺寸时同步测量画布边界。
- 2026-10-18 [tools/family-tree] 将族谱树图改为 uni-app Canvas 绘制节点与父子连线，支持支系展开/收起、触摸拖动/缩放及适配屏幕；新增需求规格 `docs/features/family-tree-canvas.md`。
- 2026-10-18 [tools/family-tree] 静态成员姓名自动规范为“梁姓 + 名字”，已有梁姓前缀时不重复添加。
- 2026-10-18 [tools/family-tree] 补充第三十二世君泽，父节点为第三十一世智云。
- 2026-10-18 [tools/family-tree] 修复微信小程序树形图仅显示根节点的兼容性：显式命名递归组件，启用 scroll-view flex 布局并补齐滚动区高度约束与页面容器高度链。
- 2026-10-18 [tools/family-tree] 重做微信小程序血缘树为明确父子连线的树状节点图：子女横向分支、节点姓名纵向排布、支持折叠后代，并按性别使用淡蓝/淡粉节点底色。
- 2026-10-18 [tools/family-tree] 将图片识别的梁姓第24至31世谱系整理为静态成员数据，供图谱、代际泳道与列表模式共享；明确以该静态数据作为当前查询基线，避免旧缓存覆盖。

- 2026-10-17 [tools/entry & altitude] 恢复**族谱**工具在工具目录/工作台中的正式入口（取消 `hiddenInDirectory` 并标记 `isNew`）；为**海拔查询**界面的加载中状态（`spinner-cycle`）新增平滑顺时针匀速旋转动画（`.spinner-anim`），提升动效质感（Codex）

- 2026-10-17 [family-tree/feature] 完整实现**家族族谱图谱功能（Generational Swimlane Tree）**：采用代际纵向分层泳道设计，支持各代折叠/展开（Accordion）；引入**性别色彩视觉规范**（男性淡蓝色渐变+蓝头像、女性柔粉色渐变+粉头像、未知中性灰）；完美打通后端 API（`getFamiliesMembers`, `postFamiliesMembers`, `linkFamilyRelationship`, `updateFamilyMember`），实现图谱查看、成员详情弹窗与底部快捷 CRUD 闭环（Codex）
- 2026-10-17 [family-tree/architecture] 重新规划家族族谱（Family Tree）功能架构：采用“图谱/树形展示与列表管理双模联动 + 递归折叠树组件 + 底部抽屉快速 CRUD”方案，兼顾 uni-app 多端性能与折叠展开交互体验（Codex）
- 2026-10-16 [altitude/ui] 打造**酷炫的跑车科技风仪表盘 (GT-SPORT Tech Tachometer)**：融合超级跑车转速表视觉与赛博朋克科技 HUD 元素，加入战术四角定位框、霓虹发光外圈、动态镭射扫描光束（`dial-scan`）、全透明大字号等宽数值与动态响应警告色带（Codex）

- 2026-10-16 [altitude/ui] 优化跑车转速表风格海拔仪表盘：将中央当前海拔数值的背景色调整为全透明，去除白色/面板底色，使盘面读数更加通透自然（Codex）
- 2026-10-16 [altitude/ui] 将海拔仪表盘从航空 HUD 风格重构为更直观、易懂的**跑车转速表/速度表风格仪表盘 (Sports Car Speedometer Gauge)**：采用运动感金属/碳纤维渐变外圈、高清晰分段阈值刻度、红色警戒区（Redline）色带、精致中央数值徽章与大字号等宽数字，兼顾科技感与极佳的日常可读性（Codex）

- 2026-10-16 [altitude/ui] 升级航空 HUD 遥测仪表盘：新增 2x2 战术遥测数据矩阵（支持定位源、经纬度坐标、标准大气压 hPa 估算及大气环境状态分级），优化 CSS Grid 布局与航空 MFD 视觉质感（Codex）
- 2026-10-16 [altitude/ui] 优化海拔查询顶部切换 Tab，将其重构为轻量现代的浮动分段胶囊 Tab 控件（`mode-segmented-pill`），大幅节省纵向空间；精简优化景区查询页面，移除冗余标题与独立查询按钮，改用“地区选择 + 关键词搜索”一体化紧凑工具栏（`scenic-toolbar`），并精简景区卡片布局与交互（Codex）
- 2026-10-16 [altitude/ui] 将海拔驾驶仪表盘全面深度重构为真正的科技风航空驾驶舱 / HUD 遥测仪表盘 (Sci-Fi Aviation Cockpit HUD)：搭载48段高精航空刻度矩阵、十字准星与地平线俯仰指示线、战术HUD四角定位框、镭射扫描光束、等宽遥测数字字体以及双栏遥测数据卡片与战术高度警示台（Codex）
- 2026-10-15 [altitude/ui] 将海拔仪表盘手动展开量程从 9000m 调整为 10000m，保留默认 5000m 和超过 5000m 自动扩展逻辑（Codex）
- 2026-10-15 [altitude/ui] 简化海拔区域刻度，仅保留放大的彩色文字标签，移除额外横线和标签阴影（Codex）
- 2026-10-15 [altitude/ui] 将海拔仪表盘默认量程调整为 0–5000m，支持手动展开至 9000m，并在当前海拔超过 5000m 时自动扩展量程（Codex）
- 2026-10-15 [altitude/ui] 优化驾驶仪表盘区域刻度：将海拔分界值改为外侧旋转主刻线与独立标签牌，改善 0m/2500m 等刻度的对齐和可读性（Codex）
- 2026-10-14 [altitude/ui] 去掉海拔结果外层容器和仪表盘上级卡片的边框、圆角与阴影，改用无卡片驾驶仪表盘布局并优化顶部文字 Tab（Codex）
- 2026-10-14 [altitude/ui] 将查询方式切换简化为纯文字 Tab，并在圆弧仪表盘增加 1500/2500/3500m 警告区间刻度和对应色值标识（Codex）
- 2026-10-12 [altitude/ui] 移除浅色主题主海拔数值的警告色文字光晕，避免中央读数出现绿色背景感（Codex）
- 2026-10-12 [altitude/ui] 移除浅色仪表盘的绿色中心光晕，提高未激活警告分段的颜色亮度，让绿色/黄色/橙色/红色区间在整圈仪表上更清晰（Codex）
- 2026-10-12 [altitude/ui] 让跑车式海拔仪表盘跟随主题切换：白天使用白色浅灰面板，夜间保留深色驾驶舱风格（Codex）
- 2026-10-12 [altitude/ui] 参考跑车仪表盘优化海拔展示：增加深色驾驶舱面板、内外双层环、分段独立发光、发光指针与中点刻度（Codex）
- 2026-10-12 [altitude/ui] 将动态圆弧仪表盘固定为 0–10000m 量程，按绝对海拔区间显示绿色、黄色、橙色和红色警告分段（Codex）
- 2026-10-12 [altitude/ui] 将当前海拔展示改为分段动态圆弧仪表盘，增加指针与扫描动画；将获取当前海拔/景区海拔入口改为明显的双 Tab 切换样式（Codex）
- 2026-10-10 [altitude/scenic-filter] 强化地区选择入口的可点击提示与级联路径选中态，并增大省市区底部选择弹窗高度和选项区域（Codex）
- 2026-10-10 [altitude/lineup-sharing,ui] 修复阵容分享参数二次编码导致的接收乱码；海拔页默认自动获取当前海拔并增加重新获取入口；修正景区柱状图从 0 基线按比例绘制（Codex）
- 2026-10-09 [altitude/ui] 精简海拔查询文案与结果信息，查询按钮立即进入加载态；新增获取海拔/选择景区大操作入口，将横向仪表改为竖向递增警告色和山峰轮廓仪表，并固定海拔页导航栏白色背景（Codex）
- 2026-10-07 [altitude/sharing,scenic-filter] 将景区省市区筛选改为地区入口级联面板；修复省级预置覆盖接口行政树导致市区县为空的问题，增加行政树本地缓存与异步刷新、省市区变更自动查询，并在海拔页面显式注册微信好友/朋友圈原生分享（Codex）
- 2026-10-07 [altitude/scenic-sharing] 景区点击改为独立海拔快照详情页，支持景区 ID 分享直达；景区筛选页分享携带省市区和关键词并在接收端恢复筛选（Codex）
- 2026-10-06 [scenic/frontend] 景区模式和海拔景区选择器改用前端内置省市区 JSON，省市区本地联动不再依赖远程行政筛选接口；景区列表、景点搜索仍按最终行政编码请求后端（Codex）
- 2026-10-06 [scenic/frontend] 清理微信小程序景区筛选请求中的 undefined/空查询参数，确保只选择省份时只发送 provinceCode，避免小程序端序列化空 cityCode/countyCode 导致无结果（Codex）
- 2026-10-06 [scenic/frontend] 将省市区本地树压缩为紧凑数组并运行时还原，降低微信小程序 tools 分包体积，保留本地离线联动（Codex）
- 2026-10-06 [scenic/frontend] 因微信小程序 tools 分包仍超出 2MB 上限，将行政树改为启动时远程请求一次，保留前端省市区联动与有效参数清洗（Codex）
- 2026-10-06 [scenic/frontend] 合并景区筛选/搜索入口，景区卡片新增明确的景点海拔详情入口，点击后自动滚动到景点列表并支持列表、折线图和柱状图展示，补充详情加载失败和空数据状态（Codex）
- 2026-10-07 [scenic/frontend] 将景区详情模式统一为数据列表/图表，详情面板前置到筛选结果上方，移除景点和景区代表点跳转单点海拔的交互，保留景区容器内景点海拔展示（Codex）
- 2026-10-07 [scenic/frontend] 图表模式统一改为海拔柱状图，按当前景区景点海拔从绿色、橙色到红色渐变，并增加低/中/高海拔图例（Codex）
- 2026-10-07 [altitude/scenic] 将海拔警告阈值与颜色集中到 altitude-warning 配置，当前海拔仪表盘和景区柱状图统一使用 1500/2500/3500m 区段；柱状图纵轴从 0 起算（Codex）
- 2026-10-03 [tools/memo/sharing] 统一备忘录详情路径、H5 分享 URL 与参数解析，兼容 hash/history、完整 href 和延迟同步场景；恢复详情页页面级微信好友/朋友圈分享，同时将带 memoId/shareToken 的路径与 query 透传给 PageLayout，避免分享入口丢失或参数被默认路由覆盖（Codex）
- 2026-10-04 [tools/memo/image,poster] 修复微信小程序详情页图片尺寸模式失效：自动/百分比宽度统一应用，固定高度使用可见容器高度与裁切模式；导出时让 H5 详情页进入完整长内容模式，等待图片加载后由 Painter 截取整个备忘录内容体（Codex）
- 2026-10-04 [tools/memo/poster] 收口后端 H5 海报截图参数：导出 URL 显式进入完整内容模式，Painter 强制刷新页面缓存并等待资源加载完成后再截取 `#poster-wrapper`，确保生成结果与 H5 详情页内容一致（Codex）
- 2026-10-04 [tools/memo/build] 修复微信小程序 WXSS 不支持导出态嵌套通配选择器导致的编译错误，将长图导出样式改为扁平显式选择器（Codex）
- 2026-10-04 [tools/memo/poster] 将 Painter 截图目标提升为备忘录详情页根节点，导出时保留页面主题背景和完整正文，同时隐藏导航、登录提示及其他交互控件，生成真正的详情页长图（Codex）
- 2026-10-02 [weather] 接入 Apifox 天气接口并完善定位、地点、地图选点、响应归一化与竞品风格天气展示（Codex）
- 2026-10-01 [weather] 新增天气工具前端页面，归入记录分类，支持当前定位/地点/地图选点和动态天气分享（Codex）
- 2026-10-01 [tools/altitude/v2] 接入统一坐标海拔 Adapter，准备收口当前定位、地点选择和地图选点三种入口（Codex）
- 2026-10-01 [tools/altitude/accuracy] 自动海拔定位改用 WGS84 高精度坐标，修正 GCJ02 坐标直接请求 WGS84 高程模型造成的结果偏差（Codex）
- 2026-10-01 [tools/altitude/ui,sharing] 重做自动定位海拔仪表盘，增加分段动态色带、读数动画、来源摘要，并保留微信右上角原生分享入口（Codex）
- 2026-10-01 [tools/altitude/apifox] 地点枚举树和地点级海拔回退切换为最新 Apifox 生成方法，删除临时 API 模块（Codex）
- 2026-10-01 [tools/altitude/manual] 景区节点支持默认参考点和多景点列表，具体景点查询切换为后端地点级数据库优先/实时兜底接口（Codex）
- 2026-10-01 [tools/altitude/manual] 修正手动选择器省市名称重复，增加路径回填和“确认选择”按钮（Codex）
- 2026-09-28 [tools/altitude/apifox] 手动地点查询切换为 Apifox 生成的 `getAltitudePlaces`，删除临时接口模块并保留页面 ViewModel 归一化（Codex）
- 2026-09-28 [tools/altitude/manual] 新增手动地点搜索与预采集参考海拔展示，定位失败或电脑微信场景可选择四川省行政区/景点查询（Codex）
- 2026-09-28 [tools/altitude/ui] 为温度计式海拔仪表增加按海拔分段的蓝/黄/橙/红提示色和对应说明（Codex）
- 2026-09-28 [tools/altitude/ui] 将查询海拔结果改为简易温度计式纵向仪表，大号显示海拔数值并收起坐标/时间信息（Codex）
- 2026-09-27 [tools/altitude,sharing] 为“查询海拔”补充微信好友和朋友圈分享标题及固定入口路径，不分享用户坐标和查询结果（Codex）
- 2026-09-27 [tools/altitude] 将前端工具名称从“当前海拔”统一调整为“查询海拔”，保留内部路由、工具 key 和 API 契约不变（Codex）
- 2026-09-27 [tools/altitude,privacy] 补充当前海拔位置信息使用说明、微信定位授权前提示及拒绝后的设置恢复入口；隐私政策明确经纬度仅用于查询海拔且不保存位置历史（Codex）
- 2026-09-27 [tools/altitude] 切换当前海拔页面使用 Apifox 生成的 `getAltitudeCurrent` 接口，删除临时请求模块并保留页面层响应归一化（Codex）
- 2026-09-27 [tools/altitude] 新增 H5/微信小程序当前海拔工具的页面规格，支持定位查询和失败重试（Codex）

- 2026-09-23 [tools/compendium-swc/tier-ranking,sharing] 新增 LA 人物自定义筛选：复用幻神人物选择器交互生成前端 mock 的 LA 分段，固定展示在 F 分段下方；LA 不进入筛选摘要标题，但会随分享恢复并纳入导出海报（Codex）
- 2026-09-23 [tools/compendium-swc/tier-ranking,sharing] 为 LA 人物筛选行增加自定义分段标题输入框，默认标题为 LA；标题随分享参数恢复并用于榜单/海报分段标题，但不影响筛选摘要和导出文件标题（Codex）
- 2026-09-23 [tools/compendium-swc/tier-ranking] 幻神筛选同步支持自定义分段标题；幻神与 LA 选择的人物会从接口其他评级分段中过滤，幻神固定置顶、LA 固定置底，避免同一人物重复展示（Codex）
- 2026-09-23 [tools/compendium-swc/tier-ranking] 将幻神自定义分段标题的默认展示值调整为 `SSS`，输入框仍保持空值以显示 placeholder（Codex）
- 2026-09-23 [tools/compendium-swc/tier-ranking] 将筛选面板中的“幻神人物”行统一命名为“SSS人物”，明确其为 SSS mock 分段交互；SSS/LA 仍不进入筛选摘要和导出标题，但会进入分享参数及导出内容（Codex）
- 2026-09-23 [tools/compendium-swc/tier-ranking,sharing] 更新微信好友消息卡片动态分享：SSS人物优先使用“魔灵｜${标题}居然是TA”及 SSS 首个魔灵头像，未选择 SSS 时再使用 LA 标题和头像；未选择 mock 分组时恢复普通魔灵强度榜标题与默认封面（Codex）
- 2026-09-23 [tools/compendium-swc/lineups,sharing] 修复阵容页微信分享未稳定携带人物筛选参数的问题：将带筛选 query 的分享路径、标题和封面同步传入 PageLayout，并让页面级分享回调复用同一份分享结果，接收方可按人物筛选直接加载阵容（Codex）
- 2026-09-23 [tools/compendium-swc/lineup-counter,sharing] 修复阵容克制页微信分享可能被 PageLayout 默认路径覆盖的问题：同步传递带模式和人物筛选参数的分享路径，接收方可恢复当前克制查询条件（Codex）
- 2026-09-23 [tools/compendium-swc/build/mp-weixin] 修复魔灵阵容与阵容克制页面在微信小程序中因分包内 composable 模块未注册而报 `use-admin-lineup-list.js is not defined`：将页面专用查询 composable 放到页面同级目录并更新引用，避免运行时解析 `./composables/*.js`（Codex）
- 2026-09-21 [components/PageLayout,tools/compendium-swc/tier-ranking,sharing] 修复微信好友消息卡片动态封面未生效的问题：将幻神或 SSS 首个魔灵头像显式传入 PageLayout，朋友圈继续使用默认强度榜封面（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,sharing] 为幻神筛选或可见 SSS 分段定制微信好友消息卡片：标题显示“幻神居然是TA”，封面优先使用幻神首个魔灵或 SSS 分段首个魔灵头像；朋友圈与其他状态保持原逻辑（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,sharing] 分享标题按当前可见状态生成：出现 SSS 分段或选择幻神筛选时显示“这是幻神”，否则显示“魔灵强度榜”；导出图片标题直接复用筛选容器标题且不包含幻神 mock 筛选文案（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,sharing] 将幻神/神级人物筛选视为前端 mock 分段，移除“这就是幻神”“真神出炉”等特殊标题，分享与导出统一使用当前榜单内容和普通标题（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,sharing] 修复幻神筛选导出复用旧海报缓存的问题，海报模式不再使用“这就是幻神”等特殊标题，并提升海报渲染版本确保导出与当前页面所见状态一致（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking] 导出图片完成后先关闭生成 loading，再显示“导出成功”提示，确保成功反馈可见（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking] 暂时注释神级人物筛选；幻神筛选结果在当前不存在 SSS 分段时将展示容器标签调整为 `SSS`（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking] 移除“真神出炉”“这就是幻神”等隐藏人物文案在筛选摘要和导出标题中的展示，保留隐藏分段内容与分享标题逻辑（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking] 将“幻神人物”和“神级人物”筛选收进筛选面板折叠内容，收起时仅保留顶部筛选摘要（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,build/mp-weixin] 修复 Ω 评级筛选项生成 Unicode CSS 类名导致微信开发者工具 WXSS 报 `unexpected '\\'`：统一复用 ASCII 品级类名 `chip-omega`，确保小程序样式可编译（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking] 评级榜公开接口跳过游客会话初始化，修复微信开发者工具因 guest-session 不可用导致强度榜首屏报错的问题（Codex）
- 2026-09-21 [tools/compendium-swc/tier-ranking,sharing] 统一分享链接与导出海报的所见状态参数编码，补齐筛选面板展开状态，确保筛选条件、展示模式和数量/属性/评分开关在分享与导出中保持一致（Codex）
- 2026-09-20 [tools/compendium-swc/tier-ranking,sharing] 新增纯前端幻神 EX 与神级 Ω 隐藏分段：支持两组有序多选人物、删除、分享恢复和海报导出，并将历史 Other 兜底档位统一显示为 F；微信分享标题按隐藏分段动态使用“这就是幻神/真神出炉”等标题党文案（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 将筛选区“显示”控制改为文字按钮，明确标识数量、属性、评分、卡片/列表模式与导出操作（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 修复属性筛选组件默认显示元素文案的问题，强制使用仅图标模式（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 强度榜筛选区的五行属性与人物类型改为仅展示图标，“全部”选项保留文字（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 精简魔灵强度榜入口描述为“魔灵强度评级”，统一魔灵召唤入口与工具目录文案（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking,sharing] 修复魔灵强度榜被 PageLayout 默认分享回调覆盖的问题，显式传入 OSS 封面并统一好友/朋友圈分享标题为“魔灵强度榜”（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 评级榜前端复用精准人物选择器，支持多人物组合筛选并同步请求、分享和导出参数；移除海报“魔灵强度榜 · 当前筛选”行，单个品级标题简化为 `SS`，多品级标题使用 `金区 SS/S` 形式（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 优化列表模式人物信息：名称下方由五行属性改为体力型/防御型/攻击型/辅助型展示，复用人物类型图标；评分保留数值但移除“AI评分”说明文案（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking,sharing] 新增默认关闭的统一评分显示开关：卡片聚合模式在头像左上角展示低调评分角标，列表模式按开关展示评分并在关闭时收缩评级徽标；数量展示去掉“只”，分享与导出海报同步评分状态（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 保留导出海报中的 Other 评级英文文案，并确保该标签单行完整展示；顶部筛选摘要继续使用居中卡片样式（Codex）
- 2026-09-19 [tools/compendium-swc/tier-ranking] 将卡片聚合头像五行图标再向头像底边贴近；H5 页面在空闲时后台预热当前海报，导出复用预热结果且不阻塞页面交互（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 头像右下角五行图标取消背景和内边距，直接贴齐右下边缘；卡片聚合单行分段移除最小高度，与多行分段共用网格上下内边距（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 将显示区的数量、头像属性、模式和导出统一为图标按钮；属性角标改为直接使用五行图标并提升可见层级；列表/卡片模式切换增加短暂加载与禁用状态，防止连续点击触发重复渲染（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 统一“显示”行的 Tab 与模式切换按钮高度；两种模式的五行信息均使用既有图标组件且列表不显示属性中文文案；海报渲染保留当前展示模式并携带全部筛选、数量和头像属性图标状态，实现所见即所得导出（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking,services/apifox] 通过 AAG 从 Apifox 重新生成 TierRanking 契约，正式补齐 `tiers` 多档位查询字段；评级榜请求适配层会省略空的属性/品级参数，避免产生 `elements=undefined`、`tiers=undefined`（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 修复卡片聚合模式单行头像在被品级标签最小高度撑开的分段内靠上显示的问题，统一沿竖轴居中（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 清理导出海报中已注释说明行对应的无效状态与样式代码（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 精简评级榜导出海报，仅保留筛选标题和评级内容，隐藏包含“本项目 AI”、日期、赛季与版本的说明行（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 精简评级榜筛选区：默认折叠并展示当前筛选摘要，展开后区域改为单行选择；搜索输入暂时隐藏，数量默认关闭；模式切换与导出收进“显示”行，导出在两种展示模式下均可触发卡片聚合海报（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking,sharing] 将品级数量与头像属性图标改为筛选栏标签控制；头像右下角的五行图标默认关闭且仅显示图标，列表正文复用同一图标组件；分享和 H5 海报同步筛选与显示状态，海报标题仅展示简化筛选条件（Codex）
- 2026-09-18 [tools/compendium-swc/tier-ranking] 新增通用 `useDeployedH5PosterExport` Hook；评级榜导出改用已部署 H5 页面的专用海报渲染态，经 Painter 服务截图后下载或保存；小程序不再本地 Canvas 绘制，部署最新 H5 成为导出前置条件（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking] 卡片聚合模式调整为首段上圆角、末段下圆角、中间分段无圆角，并新增按当前区域/属性筛选导出全部评级分段长图的功能（H5 下载、微信小程序保存到相册）（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking] 修正列表与卡片模式语义：头像聚合网格归为卡片聚合模式并取消评级组间距，单人物列表恢复星级、名称和编码信息并保留评级组间距（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking] 排行榜卡片模式收窄人物展示，仅保留头像与属性角标，移除人物名称和编码文本（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking,sharing] 将功能名称统一为“魔灵强度榜”，微信好友与朋友圈分享统一使用通用 OSS 封面 `https://lzk-web.oss-cn-beijing.aliyuncs.com/img/share/swc.jpg`（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking] 取消排行榜卡片模式不同评级分组之间的纵向间距，使各级别连续衔接展示（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking] 新增 AI评级榜列表展示模式，按评级分组展示人物头像网格，并保留排行榜卡片模式可切换（Codex）
- 2026-09-17 [tools/vote] 暂时屏蔽投票功能入口，保留投票路由以兼容已有分享链接（Codex）
- 2026-09-17 [tools/compendium-swc/rta,sharing] RTA分数预测页微信分享封面改用 `swc-rta.jpg`，与 RTA排行榜保持一致，AI评级榜继续使用 `swc.jpg`（Codex）
- 2026-09-17 [tools/compendium-swc/rta,sharing] 区分 RTA排行榜与 AI评级榜微信分享封面：分别使用 `swc-rta.jpg` 和 `swc.jpg`（Codex）
- 2026-09-17 [tools/compendium-swc/tier-ranking,sharing] 为魔灵召唤 AI评级榜接入微信好友与朋友圈分享封面，先复用 RTA排行榜的 OSS 图片地址并保留当前筛选参数（Codex）
- 2026-09-16 [tools/family-tree] 修复 H5 构建因 Apifox 生成层移除关系接口导出而失败的问题，将已有父子关系请求接入族谱手写适配层并保留新增成员后的关系建立流程（Codex）
- 2026-09-16 [tools/compendium-swc/rta] 公共 RTA 分数查询跳过游客会话初始化，避免首屏被无关的 guest-session 请求阻塞（Codex）
- 2026-09-15 [swc-rta] 趋势查询改为批量加载，活动赛季跳过无用的阶段历史请求，并将配置请求移出首屏关键路径，减少页面打开等待时间（Codex）

> Harness 变更日志。每次修改 `src/` 核心代码的提交必须在此追加一条记录（pre-commit 强制校验）。

- 2026-07-31 [common/webview] 增强协议页标题识别逻辑，支持“小程序服务”“协议”“政策”等常见标题，避免微信平台配置的隐私/服务URL打开时显示空白（Codex）
  > 格式：`- YYYY-MM-DD [模块] 变更意图简述（作者/Agent）`

## Unreleased

- 2026-11-25 [animal-sound-library] 新增游客动物叫声图鉴前后端契约、页面路由和播放器行为规格；接口联调以 Swagger/Apifox 生成结果为准（DeepSeek Harness）
- 2026-11-03 [tools/game-coupons] 优化兑换操作：默认仅选后端默认托管账号（游客新增账号默认只选新账号），底部明确显示账号×券码组合数，6 组及以上二次确认；兑换完成改轻提示，页面结果卡可展开完整明细（Codex）

- 2026-11-02 [tools/game-coupons] 券码列表按当前登录用户选中的托管账号 ID 查询并展示单账号/部分/未兑换状态及收录日期；游客不发送账号状态查询参数或展示持久状态，兑换与记录结果链路保持原样（Codex）

- 2026-09-15 [tools/vote/ui] 简化投票创建页：将必填截止时间移出折叠容器并默认展示，其他参与、隐私和结果设置收纳为可选的“更多设置”（Codex）
- 2026-09-15 [tools/vote,sharing] 分享标题改为根据创建页投票标题、详情页投票标题及当前状态动态生成，并统一复用到好友和朋友圈分享（Codex）
- 2026-09-15 [tools/vote,sharing] 统一使用 `vote-share.jpg` 作为投票创建页和详情页的微信好友、朋友圈分享封面（Codex）
- 2026-09-15 [tools/vote,sharing] 将投票入口与接龙并列归入「记录」工作间，并为创建页、详情页统一补齐微信右上角、好友和朋友圈分享能力（Codex）
- 2026-09-15 [tools/vote] 新增 Vote V1 前端 Mock 阶段：Domain Contract、Mock Repository、创建/详情/结果/创建者管理 UI、游客登录回跳骨架与 H5/mp-weixin 分享路径；暂不接入真实 Vote API（Codex）
- 2026-09-15 [tools/vote,services/apifox] 接入已导入的 VOTES Apifox 方法：新增 ApiVoteRepository 与业务响应 Adapter，完成创建、详情、参与者、提交/修改、更新、关闭和公布结果链路；创建页截止时间与后端 endAt 必填契约对齐，移除生产 Mock 演示入口并保留 Mock 单元测试数据源（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 微信分享标题根据当前赛季结束时间动态展示倒计时，格式为“RTA分数预测｜距离赛季结算，还剩XX天”（Codex）
- 2026-09-14 [tools/quick-transfer/file,ui] 将 `image/*` 从普通文件列表提升为内嵌内容，复用受保护预览链路并支持图片加载队列、失败重试、全屏预览和独立保存；非图片继续归入附件（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 调整阶段明细分数列顺序为“三红、二红、一红、三绿、二绿、一绿”，便于按高段位到低段位查看分界线（Codex）
- 2026-09-14 [tools/compendium-swc/rta,build/mp-weixin] RTA 分享封面改用已有 OSS 地址，移除主包内本地大图依赖，降低微信小程序主包体积（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 调整 RTA 阶段趋势折线图横轴顺序，按剩余天数升序展示“剩1天、剩2天……”，并将“结算”放在末尾（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 修复阶段趋势折线在横轴倒计时升序后只显示数据点的问题，连线前按阶段索引重新排序，恢复完整曲线（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 统一分段星星颜色：银区、金区、绿区、红区内的一二三星分别使用同一区域的统一颜色，不再按星级使用渐变色（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 阶段明细改用“剩 N 天/结算”中文文案，表头仅展示对应的星星组件（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 统一 RTA 分数展示顺序：顶部列表、阶段明细和趋势筛选均按红区在前、绿区在后排列（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 为趋势图增加段位筛选和可点击图例，可查看单个分段或隐藏/恢复指定曲线（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 更新微信分享封面文案与角色构图：`魔灵召唤` 与同一行的 `RTA` 分行展示，替换为巨龙 Boss、光属性方舟天使和暗属性龙骑士（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 调整 RTA 趋势图段位配色：绿区、红区分别按一/二/三档由浅到深显示，数据点改为无描边实心小圆点（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 适配 RTA 相对结算阶段数据：当前赛季优先展示完整 `10D`～`FINAL` 多目标趋势、按绿/红分区着色，并新增中文星级分数列表与可复用 RTA 星星组件；历史赛季继续展示 `FINAL` 分数线（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 缓存历史赛季相对曲线，避免切换筛选或返回页面时重复请求同一目标数据；刷新时统一清理各层缓存（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 重新优化 RTA 分数页读链路：首屏并行加载 options/config，按筛选缓存 config/current/history，current 返回后同步目标可用性，趋势图继续异步加载（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 筛选切换复用已加载的 options，避免重复请求筛选枚举；补齐 season-history 的 provider 请求类型，减少筛选切换首屏等待（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 为 RTA 分数线页面增加筛选栏与内容区加载骨架动画，避免首屏接口串行加载和筛选切换时出现白屏、空态闪烁（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 普通用户默认使用后端综合来源，隐藏来源筛选；阶段历史接口无数据时仍正常完成请求，并按当前赛季状态决定是否回退日趋势（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 为 RTA 分数预测页补充微信好友与朋友圈页面级分享回调，使用用户提供的 `swc.jpg` OSS 封面（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 将分数线数据时间移动到卡片标题右侧，并改为“生成于”格式展示（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 收紧 RTA 分数线筛选栏顶部间距，暂不启用吸顶以避免被自定义导航栏遮挡（Codex）
- 2026-09-14 [tools/compendium-swc/rta] 新增适配微信分享卡片的中文 RTA 分享封面，使用本地静态资源替换原英文远程封面（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 支持切换已落库的历史赛季并展示 `FINAL` 分数线；历史赛季不展示无法按绝对日期对齐的趋势图，当前赛季继续展示日趋势（Codex）

- 2026-09-13 [config/compendium-swc] 将用户提供的魔灵召唤 PNG logo 接入“魔灵图鉴”综合入口和工具目录入口，保留其他入口的 uni-icons 图标方案（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 将 RTA 分数预测微信分享封面切换为项目 OSS 地址，避免生产环境依赖官网图片直链（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 为 RTA 分数预测页面接入微信好友与朋友圈分享，并使用《魔灵召唤》官网公开分享图作为封面（后续可替换为项目 OSS 地址）（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 修复 RTA 分数筛选后选项逐步收窄的问题：按当前赛季/来源读取目标数据时保留完整的区服、赛季、分区和来源筛选项，避免筛选切换后页面无法继续加载（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 优化 RTA 分数页赛季与目标文案：仅为当前赛季添加“当前”标识，C/P/G 段位转换为一绿/一金/一红等中文名称，并新增当前赛季分段分界线面板及无快照空状态（Codex）
- 2026-09-13 [tools/compendium-swc/rta] 将 RTA 分数页收敛为采集数据展示：复用 Apifox season-history 接口动态加载历史序列，支持区服/赛季/分区/目标筛选、选定赛季阶段走势与多赛季阶段对比；当前 Snapshot/预测不可用时仍可展示历史数据（Codex）
- 2026-09-12 [tools/compendium-swc-rta-score] 修复线上暂无 RTA 快照时的前端空筛选兜底，显示完整暂无数据状态并支持重试，同时允许无筛选项时读取 config 能力状态（Codex）

- 2026-09-11 [tools/compendium-swc-rta-score] 通过 AAG 生成 RTASCORE 五个公开接口调用层，新增 RTA 分数预测页面与动态服务器/赛季/联赛/目标筛选、当前分数线、历史趋势、结算前预测、数据质量状态及魔灵召唤综合页同级入口（Codex）

- 2026-09-11 [tools/memo/list-block] 新增通用 ListBlock 的有序列表与 P0-P3 优先级列表能力，支持描述、手动上下移、背景色/对齐配置及旧列表模式兼容读取；序号按数组下标渲染，不改变 Memo API 与后端结构（Codex）

- 2026-09-10 [memo/route] 扩展 RouteNode 的时间点、停留时长、地址与经纬度字段；同步增强两套备忘录编辑器的字段编辑与 JSON 导入、详情页按坐标复用现有地图导航，并保持旧 time 字段兼容（Codex）

- 2026-09-09 [tools/quick-transfer/ui] 重构发送结果页信息层级，将飞船状态、飞船内容、飞船码、有效期与领取进度、操作区拆分为独立容器（Codex）

- 2026-09-06 [tools/quick-transfer/history] 修复管理首页内嵌历史列表滚动容器在微信小程序中高度为零导致发送记录和接收记录不可见的问题（Codex）

- 2026-09-06 [tools/quick-transfer/file] 微信端视频改用保存到相册 API，校验临时文件有效性并在普通文件保存后清除已消费缓存；收船页有 Receipt 时优先申请 Receipt 文件访问地址（Codex）

- 2026-09-06 [tools/quick-transfer/history] 首页历史记录复用跨端登录权限判断：H5 未登录不再误请求发送/接收记录接口，微信游客仍可正常查看历史（Codex）

- 2026-09-05 [tools/quick-transfer/file] 接收页文件 Access 显式使用 `purpose=download` 并兼容 `data.url` 响应；已收/已发送详情图片预览补齐下载进行态，统一复用临时 URL 下载链路（Codex）

- 2026-09-05 [tools/quick-transfer/file] 分离接收页图片预览与保存链路：预览使用 `purpose=preview`，保存始终重新获取 `purpose=download` 的临时 URL，不复用预览缓存，并区分两类失败提示（Codex）

- 2026-09-05 [tools/quick-transfer/ui] 统一飞船模块所有按钮、历史 Tab、引用弹窗和文件操作按钮的 flex 垂直居中与行高，修复微信小程序原生按钮文案偏移（Codex）

- 2026-09-05 [tools/quick-transfer/receipt] 精简已收飞船详情页，移除与内容标题重复的空头部，仅保留内容展示区（Codex）

- 2026-09-05 [tools/quick-transfer/sent] 发送记录详情轮询改为静默刷新：不再清空当前详情或切换到“正在读取发送记录”，终态后停止轮询（Codex）

- 2026-09-04 [tools/quick-transfer/visual] 修复 iOS 微信真机飞船动画瞬间结束：延迟一帧后再挂播放类，关键帧位移改为 rpx，并忽略过早的 animationend（Codex）

- 2026-09-04 [tools/relay/share] 移除接龙详情页自定义分享按钮，仅保留微信原生右上角分享能力（Codex）

- 2026-09-04 [tools/quick-transfer/share, tools/relay/share] 飞船与接龙全部页面统一使用微信小程序右上角原生分享菜单，移除页面内分享按钮并保留好友、朋友圈分享回调、路径和封面配置（Codex）

- 2026-09-04 [tools/quick-transfer/visual, tools/relay] 固定飞船关键帧时长并隔离图片加载失败，兼容 iOS 真机动画；接龙创建和参与成功后复用通用飞船出发动画（Codex）

- 2026-09-04 [tools/quick-transfer/visual] 接收页同时保留两份到达视觉：一艘飞入后淡出，另一艘飞入后停靠并持续悬浮（Codex）

- 2026-09-03 [tools/quick-transfer/visual] 将飞船 depart/arrive 动画进一步延长至约 2.4 秒，避免飞入和离场过程一闪而过（Codex）

- 2026-09-03 [tools/quick-transfer/visual] 延长飞船 depart/arrive 动画至约 1.8 秒，让飞入、减速和停靠过程更连贯可见（Codex）

- 2026-09-03 [tools/quick-transfer/visual] 接收页 arrive 改为飞入后停靠在页面中：分享进入与收船成功后飞船不再淡出卸载，停稳后转为轻量悬浮（Codex）

- 2026-09-03 [tools/quick-transfer/visual] 升级飞船 depart/arrive 动画并新增 standby 悬浮态：发送请求与离场动画并行，跳转等待动画完成；飞船码页入场只播一次，分享收船不再重复到达动画（Codex）

- 2026-09-03 [tools/quick-transfer/file] 收船附件按图片预览、图片保存和文件下载拆分动作；补充微信本地文件缓存复用、H5 图片遮罩预览、历史详情微信图片预览及开发态下载/预览/保存错误分类（Codex）

- 2026-09-02 [tools/quick-transfer] 将发送结果收敛为普通飞船码结果卡片，移除票据穿孔装饰；历史滚动容器补齐可收缩布局，并在生产网页链接不可用时给出明确提示（Codex）

- 2026-09-02 [tools/quick-transfer] 收口三种使用场景：首页突出内容快速送达另一端，发送结果页统一使用“飞船码”并保留飞船码/网页链接/微信分享三种交付方式（Codex）

- 2026-09-02 [tools/quick-transfer] 管理首页移除大尺寸分享封面背景，改为参考接龙页的轻量文字页头，避免首屏加载和展示不必要的封面内容（Codex）

- 2026-09-02 [tools/relay] 接龙首页工作台、工具目录及记录工作间入口统一使用 Relay 图标 `relay-icon.jpg`（Codex）

- 2026-09-02 [tools/quick-transfer] 管理首页 Hero 改为将 `QUICK_SHIP_SHARE_COVER_URL` 作为整块背景图使用，移除单独的图片标签展示（Codex）

- 2026-09-02 [tools/quick-transfer/visual] 拆分飞船展示图与动画图：管理首页 Hero 及分享封面改用 `quick-ship-share.jpg`，飞船动画和工具目录入口继续使用 `quick-ship.png`（Codex）

- 2026-09-02 [tools/quick-transfer] 管理首页 Hero 图片改为直接使用 `QUICK_SHIP_SHARE_COVER_URL`，避免页面视觉资源仅通过分享 payload 间接引用（Codex）

- 2026-09-02 [tools/quick-transfer] 管理首页历史记录页签改为与接龙页一致的按钮式 Tabs，并将历史列表限制在独立竖向滚动容器内，保持上方 Hero、操作区、历史标题和页签固定（Codex）

- 2026-09-02 [tools/quick-transfer/share] 将飞船管理、发送、票据、接收及历史页面的微信分享生命周期提升到页面组件，显式开启右上角分享菜单，并统一使用飞船专用封面（Codex）

- 2026-09-02 [tools/relay] 新增通用接龙 Relay V1：支持创建、分享、动态字段、参与/修改/撤回、统计、图片上传和创建者管理（Codex）

- 2026-09-02 [tools/relay] 为首页、创建、详情、参与和管理页面统一增加微信右上角分享，并使用 Relay 专用分享封面图（Codex）

- 2026-09-01 [tools/quick-transfer] 管理首页 Hero 改为展示分享使用的飞船封面图，并将副标题优化为突出分享给好友的使用场景（Codex）

- 2026-09-01 [tools/quick-transfer] 将管理首页的发送记录与接收记录改为同页 Tab，默认加载发送记录，切换历史类型时复用当前页面并保留下拉刷新与分页加载（Codex）

- 2026-09-01 [tools/quick-transfer] 接入飞船标题与附件业务展示名：标题改为可选并统一使用后端 canonical title；附件生成稳定的本地日期序号默认名，支持主体编辑、清空恢复和扩展名锁定，Create/接收/历史/下载链路优先使用 `displayName`（Codex）

- 2026-09-01 [tools/quick-transfer,home/workspaces,sharing] 飞船品牌图片统一迁移至 `/img/share/quick-ship.png`：工具配置新增图片型入口能力，首页工作台、工作间列表和完整工具目录均优先使用 `image` + `aspectFit`，飞船动画与微信分享封面同步复用同一资源并移除旧地址（Codex）

- 2026-09-01 [tools/quick-transfer] 放开空内容飞船发送：仅校验标题必填，移除“请至少添加一项内容”的发送拦截与表单提示，保留文件及其他参数校验（Codex）

- 2026-09-01 [tools/quick-transfer/share] 修复“飞船票据”页微信分享生命周期未被编译器识别的问题，直接注册页面分享并沿用统一飞船封面（Codex）

- 2026-09-01 [tools/quick-transfer,home/workspaces] 将飞船入口归入「记录」分类，并在发送页新增场景化备忘录引用选择面板，复用现有 memoDetail Reference 与 owned/shared 数据范围（Codex）

- 2026-09-01 [tools/quick-transfer,tools/game-coupons] 完成 Quick Transfer V3.x 收口：新增必填飞船标题，精简历史卡片并支持按记录删除与二次确认；魔灵兑换券好友/朋友圈分享标题追加券码并保留无券码回退（Codex）

- 2026-09-01 [tools/quick-transfer/share] 收口飞船码复制与跨端分享体验：支持整段粘贴自动识别，票据复制固定带飞船码标签，小程序复制完整 H5 Receiver URL，并在无有效公网配置时隐藏链接入口（Codex）

- 2026-08-31 [tools/quick-transfer/v3.2] 重构飞船首页入口层级：突出发船/收船主操作，历史记录收纳为独立次级导航区并优化间距（Codex）

- 2026-08-31 [tools/quick-transfer/v3.2] 收敛飞船首页为发船/收船与独立历史入口，兼容旧 tab 路由，并优化发送页添加按钮、空内容提示与稳定主按钮文案（Codex）

- 2026-08-31 [tools/quick-transfer/share] 管理首页新增微信小程序显式「分享」入口，固定分享飞船功能首页，不携带收船码或 shareToken（Codex）

- 2026-08-31 [tools/quick-transfer/history] 完成 V3.1 管理与历史卡片 UX：精简操作入口，接入 primaryType/imageCount/otherFileCount，统一 Sent/Receipt 卡片并屏蔽图片随机文件名（Codex）

- 2026-08-31 [tools/quick-transfer/share] 将分享生命周期注册提升到页面层，覆盖管理首页、发送/接收及历史场景；接收页无票据时分享接收入口，有票据时保留当前飞船分享（Codex）

- 2026-08-26 [tools/quick-transfer/release] 完成 V2.1 发布前硬化：补齐 claimRequestId 未知结果重试与输入切换测试、Receipt 分页去重/失败重试、历史详情异常入口和文件访问状态收口；保留生成 API 边界并记录现有基线问题（Codex）

- 2026-08-26 [tools/quick-transfer] 优化发送按钮禁用态：直接展示“请先添加内容”等不可发送原因，并提高禁用按钮的文字与背景对比度（Codex）

- 2026-08-26 [tools/quick-transfer] 按 UI V3 重构飞船页面：沉浸式 CSS Hero 与上浮操作舱、发送/接收玻璃切换、紧凑内容卡、原生 Picker 设置、航行凭证结果和接收内容展示；将常驻 QuickShipVisual 改为 depart/arrive 一次性 Transition Overlay，保留现有发送/接收业务状态机（Codex）

- 2026-08-26 [tools/quick-transfer] 完成 UI V3 Stabilization：修正 Arrive 飞船方向翻转，统一首次领取与手工码 retry 的成功动画入口，执行中锁定发送/接收切换，弱化空文件数量提示并将“打开飞船”改为“查看内容”；保留图片失败兜底、Reduced Motion 和用户主动重试原则（Codex）

- 2026-08-26 [tools/quick-transfer/receipt] 接入 V2.1 Receipt：领取请求使用内存级 claimRequestId 并在未知结果重试时复用，保留 claimId/receiptId/available，新增已收飞船列表、详情、删除与历史附件访问；微信游客/登录用户可查看历史，H5 未登录隐藏入口，历史查看不重复 Resolve（Codex）

- 2026-08-26 [tools/quick-transfer] 兼容后端嵌套错误响应并明确提示 QUICK_TRANSFER_NOT_CONFIGURED；该错误仍需后端补齐独立飞船密钥与专用 OSS Bucket 配置（Codex）

- 2026-08-26 [tools/quick-transfer/visual] 新增统一 QuickShipVisual 飞船视觉层：复用单张 OSS PNG，覆盖送船、装船、出发、航行、到达、返航和召回状态，支持 CSS 动画、reduced-motion 与图片加载失败兜底，不改变飞船业务状态机（Codex）

- 2026-08-26 [tools/quick-transfer] 收口 V2 多文件失败恢复与逐文件 Complete：失败队列继续上传、批量重传失败文件、隔离未上传文件、兼容 Inspect 摘要新字段、允许无附件 Resolve 缺少 Claim Token，并完善抢先领取/凭证失效/有效期及 RTA 引用展示（Codex）

- 2026-08-25 [tools/quick-transfer,reference] 将飞船前端从 V1 单类型发送器重构为 V2 固定内容包：支持留言、多个链接、多个文件和业务引用；接入 share inspect、逐文件上传/Complete/Policy/Access、多文件队列、Claim Token 内存会话与 Reference Registry，并更新 Sender/Receiver 页面流程（Codex）

- 2026-08-25 [tools/game-coupons] 管理页微信好友与朋友圈分享使用顶部魔灵召唤主视觉作为分享卡片封面（Codex）

- 2026-08-25 [tools/quick-transfer,file] 收口飞船 V1 稳定性：规范微信文件 MIME 与空文件校验，补齐上传失败/Complete 重试和放弃恢复、兼容多层错误码与 content 返回结构，修复 H5 未登录 Gate、Timer 清理及微信分享按钮（Codex）

- 2026-08-25 [tools/quick-transfer] 将用户侧“跨设备快传”产品化为“飞船”：统一送船/收船文案与分享标题，收口发送结果态，增加“船来了→打开飞船”领取流程，移除文件自动下载并细分收船错误提示（Codex）

- 2026-08-25 [navigation/safe-back] 将无上一页且无业务 `backFallback` 时的全局兜底从工具大全调整为首页，并将最终 `relaunch` 恢复函数改为 `relaunchHome`；保留已有业务父级返回关系（Codex）

- 2026-08-25 [tools/image-compress,security] 修复图片压缩小程序选图时大于 1MB 的正常图片因微信安全接口超限被误判为“含违规信息”：先生成不超过 1MB 的临时送检副本，原图仍用于后续压缩；同时兼容旧版 `pass/reason` 结果及 HTTP 200 未包装响应，检查异常改为提示检查暂不可用并继续阻断处理（Codex）

- 2026-08-21 [tools/image-compliance,http,security] 新增“图片达标助手”：提供常用/自定义/最近使用规格、10MB 原图预检、逐项合规分析、必要时启用的固定比例 normalized crop、游客/JWT multipart 合规处理、H5 Blob 与微信临时文件结果适配、保持原图尺寸在内的前端二次达标校验、跨端保存及相同规则处理下一张；公共 `http.upload` 同步复用 Guest Session、身份请求头和 401 恢复机制，媒体安全检查接入同一身份通道并区分明确拦截与检查异常，避免将接口故障误报为违规（Codex）

- 2026-08-22 [tools/quick-transfer] 新增跨设备快传 V1：微信 Guest/User 与 H5 登录用户可发送文本、链接、单文件，H5/微信均可匿名领取；接入 Quick Transfer Apifox 生成接口、文件平台层 OSS 直传/下载、六位提取码、shareToken 二次确认、动态过期倒计时、发送状态轮询、取消及 Complete 重试，并保留凭证仅在页面内存（Codex）

- 2026-08-22 [tools/quick-transfer,http] 修复微信小程序直出响应被公共 `code=200` 解包规则误判导致的“接口不可用”，改为 Quick Transfer Apifox 调用显式声明直出响应格式，普通请求继续遵循公共响应解包规范；补充安全的开发态请求摘要和分层错误文案；统一普通工具分享与 Sender Ready Transfer 分享，Receiver、终态和无效凭证均降级为工具分享，朋友圈固定为工具分享，显式分享按钮与右上角分享共用同一规则（Codex）

- 2026-08-23 [tools/quick-transfer] 后端已统一 Quick Transfer 为公共响应包装；前端移除直出响应特判、统一请求底层扩展和专用请求日志，五个 Apifox 接口恢复遵循公共 `{ code: 200, data }` 响应规范（Codex）

- 2026-08-23 [tools/quick-transfer] 支持发送方设置 1～10 次领取次数（默认 1），text/url/file 创建请求统一透传 `maxClaims`；Sender 读取并轮询 `claimCount/maxClaims`，达到后端 `consumed` 前保持 ready 和 Transfer 分享，更新领取进度、有效期及接收文案；继续归属 `text` workspace，不新增 workspace（Codex）

- 2026-08-24 [tools/quick-transfer] 微信小程序文件发送先展示底部文件来源浮窗；“选择文件”使用图库选图，“选择聊天记录”使用微信聊天文件选择，H5 继续使用本地文件选择器（Codex）

- 2026-08-24 [tools/game-coupons] 新增魔灵召唤兑换券单券详情与分享领取页：按 couponId 加载券详情，支持游客/登录账号复用、昵称验证、单账号单券领取、成功/已领取/失败状态、区服限制与微信分享；详情分享标题改为“昵称分享了魔灵召唤兑换券给你”，无昵称时回退为“好友分享了魔灵召唤兑换券给你”（Codex）

- 2026-08-24 [tools/game-coupons] 兑换券详情页接入 OSS 海报资源：顶部展示魔灵召唤官方礼品主视觉，兑换券背景图叠加券码、奖励、有效期、区服与状态；微信好友/朋友圈分享卡片使用官方礼品主视觉（Codex）

- 2026-08-24 [tools/game-coupons] 精简兑换券详情页账号领取区：区服选择器、Hive ID 输入框和验证按钮统一紧凑高度，确认与分享操作减少纵向占用（Codex）

- 2026-08-24 [tools/game-coupons] 增强兑换券详情页禁用领取按钮的中性灰背景和边框对比，明确不可点击状态（Codex）

- 2026-08-24 [tools/game-coupons] 合并详情页校验与领取流程：仅保留常亮“领取”按钮，缺少必填账号时在固定位置显示红色提示，填写完整后自动先校验再领取（Codex）

- 2026-08-24 [tools/game-coupons] 将兑换券详情账号与领取交互整合进海报容器；新增 Hive ID 输入防抖/节流自动校验、固定高度昵称展示，并在兑换券过期时禁用领取按钮（Codex）

- 2026-08-24 [tools/game-coupons] 将兑换券背景图按原始券面比例铺设并拉伸覆盖账号交互容器，保持券面信息布局稳定（Codex）

- 2026-08-24 [tools/game-coupons] 优化兑换券海报详情视觉：券码改用黄橙色，移除页面外层留白，导航栏保持透明并隐藏标题（Codex）

- 2026-08-24 [tools/game-coupons] 详情页返回按钮继续复用统一安全返回逻辑，并将页面栈不足时的 fallback 动态指向当前游戏的兑换券管理页（Codex）

- 2026-08-25 [components/PageLayout,tools/game-coupons] 新增导航栏覆盖内容模式；兑换券详情页让顶部海报从页面最顶端开始、使用白色返回图标，并以海报深色主调填充底部空白（Codex）

- 2026-08-25 [tools/game-coupons] 让兑换券第二张海报容器至少填满图一之后的剩余视口高度，确保图二背景延伸到页面底部而不露出页面底色（Codex）

- 2026-08-25 [tools/game-coupons] 优化兑换券海报信息层级：主标题改为更醒目的“魔灵召唤活动兑换券”，放大兑换码标签和值，并将分享与查看其他兑换券改为高对比操作按钮组（Codex）

- 2026-08-25 [tools/game-coupons] 精简海报二标题与游客模式文案，放大奖励信息并统一券码、账号、奖励和操作区的左右对齐；加载阶段预先展示两张海报并在海报二内显示深色加载状态（Codex）

- 2026-08-25 [tools/game-coupons] 管理页无券码时增加可用券码加载动画；详情页将券码容器下移并预留海报二顶部视觉间距（Codex）

- 2026-08-25 [tools/game-coupons] 管理页导航栏改为透明覆盖模式并隐藏标题，顶部接入 OSS 主视觉；券码列表行改为选中/反选，新增独立蓝色“查看”按钮进入详情（Codex）

- 2026-08-20 [tools/memo] 完善备忘录内容设计器 V2：建立旧内容与 settings 归一化、统一 ContentAction、结构化 Block 与复用 Renderer，并治理 Block 操作、图片布局/点击、多媒体类型、附件职责和 V2 持久化（Codex）

- 2026-08-18 [tools/memo,auth/http,auth/login] 接入备忘录游客访问闭环：游客列表走公开关系接口，详情支持 shareToken，Owner 分享先获取凭证并用于 H5/微信分享；Guest Session 支持登录过渡与 Guest Migration 双身份请求，登录/自动登录后幂等补偿迁移并在失败时保留游客会话，Guest/Shared/Admin 全部只读且登录回流后列表自动切换（Codex）

- 2026-08-18 [navigation/safe-back] 新增统一 `safeBack()`：公共导航栏在有真实页面栈时保持 `navigateBack`，单页栈按页面 `back-fallback` 使用 `redirectTo` 或 TabBar `switchTab`，失败时回退工具入口；登录页、H5 WebView 与 SWC/日历/备忘录高频详情接入业务兜底，保留 picker、编辑保存和登录 redirect 原有流程（Codex）

- 2026-08-18 [tools/compendium-swc/detail,components/PageLayout] 修复魔灵详情分享被公共页面容器默认配置覆盖后丢失人物 ID：容器支持透传分享图片与朋友圈 query，详情会话/朋友圈分享统一携带当前人物真实 ID 和页签，并兼容旧链接的 `id` 参数（Codex）

- 2026-08-17 [tools/compendium-swc/equipment] 上传 40 个符文与神器图标至 SWC OSS 目录并接入统一缓存图片容器，移除会被打入微信小程序包的前端静态副本；人物详情新增单行高辨识度的“属性 / 技能 / 符文 / RTA”切换页签，按场景展示推荐套装、2/4/6 号位、副属性优先级及神器推荐，补齐懒加载、切换失效、刷新、错误与空态（Codex）

- 2026-08-15 [tools/compendium-swc/rta] 将 SWC 人物详情与 RTA 人物详情统一到 `swc/detail`：新增懒加载 RTA Tab、继承排行榜赛季/段位/联赛上下文、形态切换时失效旧 RTA 数据，并保留旧 RTA 详情路由兼容（Codex）

- 2026-08-14 [tools/compendium-swc/rta] 将最低场次筛选文案改为“场次”，并改用与联赛一致的横向选项交互；段位选项继续完整读取 RTA 配置接口返回值（Codex）

- 2026-08-14 [tools/compendium-swc/rta] RTA 人物卡片改用直接属性图标组件，消除徽标行盒留白并确保图标贴合头像右上角（Codex）

- 2026-08-14 [tools/compendium-swc/rta] 五行属性图标调整为头像容器的纯右上角零偏移定位（Codex）

- 2026-08-14 [tools/compendium-swc/rta] 将人物卡片五行属性图标贴近头像右上角，并将头像下方人物名称改为居中展示（Codex）

- 2026-08-14 [tools/compendium-swc/rta] RTA 人物卡片右上角五行属性改为仅展示无背景属性图标（Codex）

- 2026-08-14 [tools/compendium-swc/rta] RTA 排行榜新增最低场次筛选，默认 ≥100，支持不限、≥500、≥1,000、≥5,000，并将筛选状态贯穿分页、排序、刷新和分享参数（Codex）

- 2026-08-14 [tools/compendium-swc/rta] 为 RTA 排行榜补充微信分享与朋友圈分享，分享链接携带当前赛季、段位、联赛和排序状态（Codex）

- 2026-08-14 [tools/compendium-swc/rta] RTA排行榜行属性改为头像右上角绝对定位的图标+文字徽标，减少对人物名称区域的占用（Codex）

- 2026-08-14 [tools/compendium-swc/rta] RTA 排行榜人物名称优先展示 `chaRTA排行榜family.name`，回退到 `character.name`，两者均为空时保持空字符串（Codex）

- 2026-08-14 [home/tools/workspaces] 调整RTA排行榜：工具目录直接展示魔灵图鉴、RTA 排行榜、兑换券、阵容和阵容克制五个具体入口，综合页保留为独立聚合入口（Codex）

- 2026-08-14 [tools/compendium-swc] 新增 RTA 排行榜与人物 RTA 详情：动态赛季/段位/联赛、四指标排序、无限分页、下拉刷新、stale 缓存提示及 capability 守卫；入口收敛在魔灵召唤综合页，直接复用 Apifox RTA 接口并隔离 Swagger 类型缺口（Codex）

- 2026-08-13 [user/settings,mine] 修复头像上传改用现有 OSS 签名直传并在上传后立即同步 `/users/me`；将资料与账号安全入口上移到我的页，夜间模式下新增关于页承载协议、隐私政策与版本号，旧设置页仅保留兼容路由（Codex）
- 2026-08-13 [user/settings,mine,upload] 收口资料与账号安全交互：头像上传复用文件上传工具的 OSS 签名直传 hook 并移除临时路径日志；旧设置路由仅做兼容跳转；我的页头像昵称整块进入资料页；微信绑定仅通过小程序 `uni.login` 获取一次性 code，并增加超时重试保护（Codex）
- 2026-08-13 [user/settings] 增强资料保存与手机号绑定按钮的禁用态：改用主题次级背景、弱化文字和边框表现，避免未满足提交条件时看起来仍可点击（Codex）
- 2026-08-13 [home/tools/settings] 统一首页、工具与设置三大一级模块的导航栏主题风格；工具列表移除黑色导航背景，改用主题 surface、边框和文本颜色，并清理 hook 残留返回字段导致的首页与工具页白屏（Codex）

- 2026-08-13 [home/workspaces] 收口 Workspace 状态规则：Picker 固定按配置顺序排列，移除 Usage 时间排序与旧 Guide 状态，新增手动选择标记；未建立手动偏好的用户可由合法分享 Workspace 建立默认 Seed，已有偏好不被分享覆盖（Codex）

- 2026-08-13 [home/workspaces,tools/directory] 首页正式引入 Workspace「工作间」模型：顶部 Logo 支持自定义工作间切换，新增默认工作间持久化、最近工作间排序、首次切换引导和分享工作间临时恢复；工具目录由 Category 统一迁移为 Workspace，独立图片、视频、魔灵召唤工作间，并由首页与 SWC 综合入口共享公共 Portal 配置（Codex）

- 2026-08-13 [home/workspaces] 收口首页工作间选择器可见性：魔灵召唤仅由公共 Portal 入口决定，避免工具项状态影响 Portal 工作间显示（Codex）

- 2026-08-13 [home/workspaces] 收口最近工作间排序：相同访问时间按默认顺序稳定兜底，兼容旧运行时的排序行为（Codex）

- 2026-08-12 [user/settings] 设置模块新增「我的资料」与「账号与安全」：支持应用昵称/头像查询编辑、复用现有 OSS 公有上传并同步本地用户资料；绑定状态统一来自 `/users/me/bindings`，新增手机号密码绑定及微信小程序主动绑定，H5 保持资料与手机号能力且不引入微信 OAuth（Codex）

- 2026-08-12 [auth/login] 注册时实时校验两次密码是否一致；密码不一致时立即提示，并在协议校验及注册接口调用前拦截提交（Codex）

- 2026-08-12 [auth/login,privacy] 统一登录、注册、微信快捷登录与隐私协议弹窗视觉体系，收敛为品牌蓝 Primary 和中性色 Secondary，移除微信绿色按钮风格并补齐浅色/夜间主题适配（Codex）

- 2026-08-12 [auth/login] 完善手机号注册与微信快捷登录错误提示：兼容接口返回的 message/msg/data.message，增加微信凭证/接口超时处理，并在注册页保留具体失败原因（Codex）

- 2026-08-12 [tools/compendium-swc] 修复阵容列表加载/空态卡片宽度与垂直布局，避免 StateBlock 背景容器收缩或错位（Codex）

- 2026-08-12 [tools/compendium-swc] 将用户侧克制关系新增/编辑迁移到独立页面，阵容克制页新增右下角“新增克制”FAB，并统一补充克制、本人关系编辑、阵容选择与快捷创建回跳流程（Codex）

- 2026-08-12 [tools/compendium-swc] 克制关系新增/编辑器复用 SwcLineup 展示防守与进攻阵容的完整人物头像、类型及头像上方星级，阵容选择页隐藏空名称并突出人物组合；人物选择器首批接口请求提升至 100 条，继续保持 50 条渐进渲染与前 16 张头像受控预热（Codex）

- 2026-08-12 [tools/compendium-swc] 接入用户侧阵容克制关系 POST/PATCH；登录用户可新增关系并仅编辑自己创建的关系，阵容单选页补充全部/我创建的/我的收藏范围筛选并继续复用 Apifox 用户侧接口（Codex）

- 2026-08-12 [tools/compendium-swc,components/PageLayout] 统一魔灵召唤相关页面浅色/深色导航背景与底部分隔；阵容列表改为上拉加载状态提示、单块加载/空态、右上角圆角类型徽标和头像上方星级；新增筛选重置与稳定的克制操作区布局（Codex）

- 2026-08-12 [tools/compendium-swc] Phase B：按本地重新导入的 Apifox 契约接通阵容收藏 action、lineups/relations scope、登录权限、服务端多人物 AND 分页和 counter 无人物查询；补齐互动 ownership/时间字段与 requiredType 快捷创建回填，普通用户克制关系写入仍明确阻断且不调用管理员 API（Codex）

- 2026-08-11 [tools/compendium-swc] Phase A：准备阵容社区互动条、全部/我创建的/我的收藏筛选、阵容选择页与关系编辑器；新增 lineup-picker 路由和隔离回跳上下文，收藏、scope、用户侧关系提交及创建后自动选中保留 BACKEND-CONTRACT-PENDING（Codex）

- 2026-08-11 [tools/compendium-swc] 修复人物选择页滚动容器高度与固定底栏遮挡导致的触底分页不稳定，增加触底阈值并预留底部滚动空间（Codex）

- 2026-08-11 [tools/compendium-swc] 阵容克制页星级图标改为头像上方独立占位，新增可选位置参数并保持其他阵容组件默认叠加样式不变（Codex）

- 2026-08-11 [tools/game-coupons] 完善游客模式提示文案，增加登录按钮并保留当前页面回跳（Codex）

- 2026-08-11 [auth/http] Guest Session 增加未部署兼容降级：bootstrap 返回 404 时继续原有游客请求，并设置 5 分钟内存退避避免公共 API 连续触发 `wx.login` 与无效端点探测；非 404 错误仍正常抛出（Codex）

- 2026-08-10 [auth/http] 微信小程序接入独立 Guest Session：短期 Guest Token 本地缓存与提前过期、启动非阻塞预热、请求层 lazy ensure、并发 Promise 去重、`X-Guest-Token`/`X-Anonymous-Id` 统一注入、Guest 401 单次恢复及 429 统一提示；H5 与正式 User Token/Refresh Token 流程保持隔离，页面和 Apifox 生成代码零修改（Codex）

- 2026-08-10 [tools/compendium-swc] 图鉴列表、独立选人页与人物选择面板改为完整数据源配合每批 50 条渐进渲染，异常全量响应不再一次创建全部卡片；首屏卡片提交渲染后仅预热前 16 张头像，其余交由 lazy-load，人物卡片头像统一增加稳定占位、加载渐显、失败保底和地址切换状态重置；人物内存缓存增加 1500 人/2MB 总量边界，头像预热维持并发 5、持久缓存 300 条并允许失败地址重试（Codex）

- 2026-08-10 [tools/game-coupons] 统一游客与登录用户的游戏账号绑定交互：新增账号前先通过公开资料接口校验 Hive ID、展示游戏昵称与区服供二次确认；游客验证成功后把昵称和状态缓存到本地，旧本地账号支持补验证，登录后列表优先展示云端账号并隐藏重复本地副本（Codex）

- 2026-08-10 [tools/game-coupons] 对齐新版 GAMECOUPONS Apifox 导出方法名与 interface 类型；登录进入兑换券页时检测游客账号与当前账号差异，二次确认后批量调用 claim-guest 同步，并保留游客本地缓存；请求层兼容带 projectId 的新版 GET 配置（Codex）

- 2026-08-10 [tools/compendium-swc] 图鉴列表、独立选人页和人物选择面板接入共享人物分页缓存：微信小程序仅持久化轻量视图模型并限制缓存页数/体积，头像按已加载页受控预取并沿用 300 条 LRU；选中状态改用 Set、面板按钮改用 tap，HTTP 响应日志仅在开发环境输出摘要，降低重复请求、图片预取和选中反馈的渲染开销（Codex）

- 2026-08-10 [tools/compendium-swc] 阵容名称为空时停止展示默认名称；人物选择网格改为轻量头像节点，并修正人物分页结束状态，减少选中反馈及重复加载的渲染开销（Codex）

- 2026-08-10 [tools/compendium-swc] 阵容列表与阵容克制开放游客浏览并在魔灵召唤入口展示；图鉴人物详情的阵容克制入口取消登录拦截并携带完整人物数据自动筛选查询（Codex）

- 2026-08-09 [tools/compendium-swc] 修复阵容列表空数据与错误态容器样式，压缩阵容卡统计与操作区域并限制管理按钮仅管理员可见；优化阵容克制选人页选中索引和人物卡渲染，降低点击延迟（Codex）

- 2026-08-09 [tools/compendium-swc] 优化阵容卡右上角类型与启用状态角标，进一步压缩非头像内容占用空间（Codex）

- 2026-08-09 [tools/compendium-swc] 人物详情与阵容列表新增“阵容克制”入口，携带当前人物 ID 和完整展示数据预填查询（Codex）

- 2026-08-09 [tools/compendium-swc] 对齐阵容列表最新 page/pageSize 分页参数并校正翻页状态；修复首屏加载容器背景显示异常（Codex）

- 2026-08-08 [tools/compendium-swc] 阵容列表人物精准筛选改用头像槽位增删交互；克制关系入口跳转 lineup-counter，并携带已选人物 ID 与完整展示数据（Codex）

- 2026-08-08 [tools/compendium-swc] character-picker 停止主动 preloadAvatars 整页头像下载，依赖 image lazy-load 与只读缓存命中；pageSize 改为 30，卸载时失效在途请求（Codex）

- 2026-08-08 [tools/compendium-swc] 新增 SwcCharacterPickerSlots 人物选择槽位组件，lineup-counter 顶部筛选改为“头像+删除+/”交互（Codex）

- 2026-08-08 [common/agreement,privacy] 协议页防空白默认正文、统一 content 数据源，补充隐私政策授权/保存期限/权利与用途说明，webview 复用本地协议内容（Codex）

- 2026-08-08 [tools/compendium-swc] 人物筛选器矩阵由 8 列调整为 6 列，头像同步放大至 92rpx，保持紧凑选中体验（Codex）

- 2026-08-08 [tools/compendium-swc] 修复并重构人物筛选器：补 errorMessage、统一 getCompendiumsCharacters 服务端筛选、300ms 搜索 debounce、默认收起筛选、8 列紧凑选中矩阵（Codex）

- 2026-08-08 [tools/compendium-swc] 人物筛选页对齐图鉴列表：筛选改服务端 categories 参数、人物解析复用 list 逻辑，默认觉醒+星级排序，修复选人页空数据（Codex）

- 2026-08-08 [tools/compendium-swc] 修复人物筛选页空列表：默认形态改为全部、选人接口统一走 getCompendiumsCharacters（与图鉴同源），并增强人物选项 normalize（Codex）

- 2026-08-08 [tools/compendium-swc] 完善阵容克制页：对齐 GET /compendiums/lineup-relations 返回结构（items + nested related.lineup/relation）、成员嵌套 character 解析、score 排序与下拉刷新（Codex）

- 2026-08-08 [services,tools/compendium-swc] 删除 compendium-lineups/memo API wrapper，SWC 业务直接调用 Apifox；normalize/ViewModel 下沉到 swc 业务目录，generated boundary 收敛为 src/services/apifox/\*\*（Codex）

- 2026-08-08 [tools/compendium-swc] 新增公开页「阵容克制」：防守/进攻模式、魔灵多选、adapter 接入 GET /compendiums/lineup-relations、关联阵容点赞点踩与前端 score 排序；综合入口与工具配置同步（Codex）

- 2026-08-07 [tools/compendium-swc] 修复 SwcLineup 成员卡因名称换行导致高度/边框不一致：名称单行省略，网格内卡片等高拉伸（Codex）

- 2026-08-07 [tools/compendium-swc] 阵容列表成员预览改为 SwcLineup：展示星级/五行/人物类型图标与家族名，移除本地 member-pill（Codex）

- 2026-08-07 [tools/compendium-swc] SwcCharacterCard/SwcLineup 支持配置家族名与成员名（头像下方换行展示），人物类型改为头像右下角图标；SwcLineup 新增 showFamily/showMemberType 透传（Codex）

- 2026-08-07 [common/agreement] 用户服务协议/隐私政策改为独立原生页，避免小程序 web-view 白屏导致审核判定协议空白；入口 URL 切到 agreement/index（Codex）

- 2026-08-07 [tools/game-coupons] 兑换券恢复游客可用：取消未登录按钮禁用与登录拦截，本地账号可直接添加并批量兑换，托管/记录仍建议登录后使用（Codex）

- 2026-08-05 [api/family-tree] 为族谱成员详情与编辑补充手写路径适配，绕开生成代码中未展开的成员 ID 占位符；Apifox 生成区保持只读（Codex）

- 2026-08-05 [tools/family-tree] 在无 ECharts 的族谱管理面板中恢复成员详情与编辑入口，复用现有成员更新接口，保持成员列表、新增和编辑能力（Codex）

- 2026-08-05 [platform/file,tools/image-format] 建立微信小程序与 H5 文件选择入口，统一图片/文件选择结果结构，并以图片格式转换页作为单页试点；旧上传调用入口保持不变（Codex）

- 2026-08-05 [architecture,components] 建立基础 UI、工具共享组件和跨工具功能组件的最小边界；二维码生成、磁力链接、码包三个试点页面切换至新边界，并恢复族谱快照历史路由为无 ECharts 的升级占位（Codex）

- 2026-08-05 [tools/family-tree,components,static] 隐藏族谱工具目录入口（保留路由/成员列表/详情/新增能力），移除 ECharts 与 ecStat 运行依赖、l-echart/lime-echart 适配组件及纯图表快照页，族谱图谱区域改为升级占位（Codex）

- 2026-08-04 [routes,memo] 将活动备忘录的列表备用跳转、详情登录回跳、内部链接、海报目标、H5 分享链接和微信分享卡片统一到 pages.json 已注册的 `/subPackages/tools/memo/detail`，并新增只读路由一致性门禁（Codex）

- 2026-08-04 [tooling,components/PageLayout,engine/tomato-cipher] 恢复 TypeScript/Volar 与 Vitest 质量门禁启动链路；PageLayout 将内联 back emit 改为具名处理函数，规避 vue-tsc 模板代码生成崩溃且不改变事件行为；Tomato Snake 路径测试按算法实际返回的 Uint32Array 归一化后校验值序列（Codex）

- 2026-08-03 [tools/compendium-swc] 人物列表形态筛选新增 Boss 选项，选中后按 categories[entry_type]=boss 查询（Codex）

- 2026-08-03 [tools/compendium-swc] 人物列表排序改为多字段 sortBy（如 stars:desc,code:desc），不再拆分 sortOrder 传参（Codex）

- 2026-08-01 [tools/game-coupons] 未登录时业务按钮统一置灰禁用，仅顶部「去登录」可跳转，取消操作内自动拉起登录（Codex）

- 2026-08-01 [mine,tools/game-coupons] 设置页退出登录移到夜间模式下方；兑换券取消未登录全屏遮罩，改为步骤前登录提示条，关键操作统一 ensureLogin 校验（Codex）

- 2026-08-01 [tools/game-coupons] 纠正批量兑换逻辑：可用券码默认全选且支持多选，底部按「账号×券码」批量提交；账号默认全选，输入框用于补充添加券码（Codex）

- 2026-08-01 [tools/game-coupons] 兑换券页改为收银台版：首屏仅「加/选账号 → 输入券码 → 一键兑换」；新用户空态直接加号，管理/多选/托管/记录下沉，公开券码改为快选填入（Codex）

- 2026-08-01 [tools/game-coupons] 未登录改为可预览底层账号/券码/兑换结构，叠加半透明遮罩与登录引导按钮，避免空白页看不出功能（Codex）

- 2026-08-01 [tools/game-coupons] 兑换券页去掉重复标题与头部登录胶囊，改为登录门禁：未登录仅展示登录引导，已登录才进入账号/券码/兑换流程，不再走游客本地主链路（Codex）
- 2026-08-01 [tools/directory,config/tools] 工具nav中屏蔽“图片加水印”、“图片隐私处理”、“文档扫描”入口，设置 hiddenInDirectory: true（Codex）

- 2026-08-01 [tools/game-coupons] 简化兑换券页券码区：移除“批量/手动”双 Tab，统一为输入框 +「添加/仅本次」；底部兑换仅作用于已勾选列表券码，账号选择合并为单一列表（Codex）

- 2026-08-01 [tools/compendium-swc] 魔灵详情队长技能接入 leaderSkill：新增 swc-leader-skill-icon 组件，按 swarfarm 规则拼接队长技能图标，amount 非空时左上角展示百分比角标（Codex）

- 2026-08-01 [tools/pdf-toolkit] 暂未完整实现，工具大全入口先设置 hiddenInDirectory 屏蔽，避免用户进入半成品 PDF 工具箱（Codex）

- 2026-08-01 [common/webview] 加固协议/隐私页兜底逻辑：无外部 url 时默认展示用户服务协议内容，增强微信后台服务名标题识别，并强制设置标准导航标题，解决审核入口空白问题（Codex）

- 2026-07-30 [tools/directory,tools/document-scan,tools/magnet-link] 修复工具大全中图片格式转换、图片加水印、Markdown 转 HTML 使用无效 uni-icons 名称导致只显示背景色的问题，替换为现有 image/compose/font 图标；文档扫描与磁力链接页按钮统一使用 flex 垂直居中并重置小程序原生按钮行高和伪元素边框（Codex）
- 2026-07-30 [tools/game-coupons] 进一步精简微信小程序兑换流程：有效券码及奖励默认展示最近 5 条并支持展开，管理区只承载新增券码；兑换记录登录后默认加载最近 5 条，新增“展示详情”开关，紧凑态显示券码/区服/时间/状态，详情态补充脱敏账号、奖励内容与中文失败原因，并支持分页查看更多/收起；同步接入记录 reward 奖励快照字段（Codex）
- 2026-07-30 [tools/compendium-swc,tools/game-coupons] 为魔灵召唤综合入口、图鉴列表、人物详情、兑换券、阵容、阵容映射、映射详情与克制关系页补齐微信小程序单独分享配置：新增 SWC 分享构建器集中维护标题、路径、query 与图片兜底；人物详情分享优先使用当前高清头像，列表/阵容分享携带当前筛选参数，兑换券与映射页带基础上下文参数（Codex）
- 2026-07-27 [user-agreement] 修复微信小程序审核反馈的协议页空白与授权说明不足问题：隐私政策、用户服务协议入口改为小程序原生文本页，不再依赖外部 PDF/webview，并统一登录页、协议弹窗、设置页入口命名；隐私政策明确列出手机号、微信登录标识、用户主动提交内容、文件图片视频、位置、剪贴板、相册保存、游戏账号/兑换记录、设备日志等个人信息的收集目的、方式、用途、存储与第三方服务；手机号登录补齐未勾选协议时的拦截；隐私授权弹窗改由 PageLayout 全局兜底挂载，确保工具页直接进入时也能处理微信隐私授权；移除手机号登录/注册流程中非必要的 `uni.getUserInfo` 调用，不再为账号密码流程额外采集微信昵称、头像或加密用户资料（Codex）
- 2026-07-27 [tools/image-security] 按微信小程序审核意见收紧图片内容安全校验：图片压缩、图片隐私清理、文档扫描在小程序端只有 `checkMediaSecurity` 明确返回安全才继续处理；接口异常、超时或返回不安全均阻断流程，并统一仅提示“所发布内容含违规信息”，不再出现安全校验不可用/失败等说明或放行本地处理（Codex）
- 2026-07-27 [tools/directory,tools/image-watermark,tools/video-watermark,image-format,video-compress,document-scan] 完善工具大全的小程序可用入口口径：目录按当前平台过滤真实不可用功能，微信小程序端隐藏 H5-only 的“视频转GIF”；放开已有小程序画布实现的“图片加水印”入口并补齐选图隐私授权/失败提示；需要登录的工具不再从目录消失，改为保留入口并由点击时引导登录；清理“视频去水印”页面遗留的 H5 限制状态与注释，图片格式转换、视频压缩、文档扫描的小程序可见文案不再引导或依赖 H5，避免入口被误判为 H5 专属（Codex）
- 2026-07-27 [tools/image-compress] 修复微信小程序审核反馈的“选择图片”点击无响应风险：图片压缩页在小程序端补齐 `getPrivacySetting -> requirePrivacyAuthorize -> chooseMedia` 授权链路，选图失败展示明确 toast；选中图片后先进入预览态再异步补文件大小/尺寸，避免 `getFileInfo` 失败导致页面回到空态；内容安全校验策略按后续 `tools/image-security` 条目统一收紧（Codex）
- 2026-07-25 [theme,auth,tools/compendium-swc,tools/game-coupons] 补齐多处夜间模式与兑换错误文案：魔灵图鉴列表筛选选中态改为主题品牌色浅底，避免夜间模式黑底选中不可读；魔灵详情技能卡、技能描述、队长技能与技能元信息迁移到 `--theme-*` token；设置页、我的设置 tab、登录/注册页和协议确认弹窗改为纯色主题背景并适配夜间模式；微信快捷登录未勾选协议时，点击弹窗“同意”会自动勾选并继续微信登录；兑换券接口英文失败原因增加前端中文映射（Codex）
- 2026-07-25 [tools/game-coupons] 将魔灵召唤兑换券页进一步改为简约“兑换收银台”样式：头部收敛为标题、简短提示和登录状态胶囊；账号胶囊改横向滚动以减少首屏高度；历史成功/已使用/失败统计移入兑换记录摘要，不再单独占主流程卡片；卡片间距、圆角、页签和底部兑换栏尺寸整体压缩，突出“账号 → 券码 → 兑换”三步主线（Codex）
- 2026-07-25 [tools/game-coupons] 精简魔灵召唤兑换券页兑换文案：底部主按钮统一为“兑换/兑换中…”，把单账号、批量券码、手动输入等差异收进底部提示；批量页签改为“批量券码”，同步压缩账号托管、手动输入、公共券码与结果空态文案，减少重复“兑换”表达（Codex）
- 2026-07-25 [tools/compendium-swc] 阵容管理与阵容映射增加临时手机号白名单：聚合入口隐藏非白名单用户的阵容/映射入口，阵容列表、阵容编辑、阵容关系、映射列表与映射详情深链统一拦截，仅 `13025460560`、`13025460562` 可访问；同时将阵容管理列表与映射列表卡片/筛选/弹窗色值迁移到主题 token，补齐夜间模式适配（Codex）
- 2026-07-25 [tools/compendium-swc] 完善魔灵图鉴人物卡片夜间模式：列表人物卡片与详情页人物 Hero 容器改为主题底色叠加五行 tint，不再使用大面积白色/浅色渐变；名称、标签、信息面板、觉醒开关和卡片边框统一切换到 `--theme-*` token，避免夜间模式下卡片发白（Codex）
- 2026-07-25 [tools/compendium-swc] 优化魔灵详情页觉醒形态切换：移除头像卡片底部重复的“切换形态”按钮，仅保留名称信息列中的未觉醒/觉醒分段开关，并根据当前人物形态高亮激活状态，点击另一状态直接切换形态（Codex）
- 2026-07-25 [tools/compendium-swc] 调整魔灵详情页相册主视觉：头像轮播容器与图片背景改为透明以适配夜间模式，默认头像固定优先使用第三方源头像 `avatarOriginal`，不再在正常展示链路中自动降级到列表压缩 OSS 缩略图，避免详情大图发糊（Codex）
- 2026-07-24 [tools/compendium-swc] 魔灵详情页头像主视觉改为相册：将默认头像与接口返回的 `skins` 皮肤图片组合为顶部 `swiper`，支持微信小程序/H5 左右滑动查看（Codex）
- 2026-07-24 [tools/compendium-swc] 修复魔灵详情页头像主视觉不可见问题：详情页头像渲染改为统一计算地址，优先使用高清原始头像并在加载失败时自动降级到列表压缩头像/传入头像，小程序端兜底复用本地头像缓存解析；Hero 主图改用 `aspectFit`，避免源图透明留白或裁切导致内容看不到（Codex）
- 2026-07-23 [tools/compendium-swc] 移除魔灵详情页阵容关联加载链路：删除详情页对阵容服务的引用、相关响应式状态、加载/点赞方法与切换形态后的阵容刷新调用，并清理已注释的阵容展示模板和无效样式，避免人物详情额外请求阵容数据（Codex）
- 2026-07-21 [tools/compendium-swc] 魔灵详情页顶部信息区参考游戏卡片秩序重排：保留现有数据源与属性/技能页签不变，将 Hero 改为名称标题栏、星级与编号、五行角标、头像主视觉、类型/家族/描述与元素/形态切换操作区，突出人物身份识别但不重复展示体力/攻击/防御/速度等属性面板（Codex）
- 2026-07-21 [tools/compendium-swc] 魔灵召唤图鉴人物列表卡片抽象为可复用卡牌布局：新增 `swc-star-badge` 与 `swc-avatar-frame` 基础展示组件，扩展 `swc-character-card` 支持 `variant="bestiary"`，列表页启用“左上星级、右上五行、头像主视觉、底部名称”的紧凑图鉴卡，并在筛选类型时显示攻击/防御/体力/辅助类型标签；旧选人页与阵容组件默认布局保持不变（Codex）
- 2026-07-21 [tools/compendium-swc] 精简魔灵召唤图鉴列表与详情页默认界面：列表页筛选改为元素常驻、已选条件摘要与“更多筛选”展开面板，默认不再铺开形态/类型/星级/排序；详情页压缩 Hero、属性卡与技能卡间距，并将理想伤害输入面板默认收起，保留技能下方预计伤害展示，降低首屏与技能页臃肿感（Codex）
- 2026-07-20 [tools/compendium-swc] 魔灵详情技能页新增第一版理想伤害预估：新增纯前端 `swc-damage-calculator` 解析攻击/防御/体力/速度系数与命中次数，技能页提供绿色属性输入并按基础+绿色合成总面板，在可计算技能下展示普通、暴击与期望伤害；不可识别系数时保留“暂无可计算系数”提示，不引入敌方防御/神器/技能升级等实战修正（Codex）
- 2026-07-20 [tools/game-coupons] 精简魔灵召唤兑换券页主界面：账号区改为可直接勾选的胶囊摘要，添加/校验/同步/删除收进账号管理展开区；券码区默认只展示兑换模式、已选摘要与刷新/管理入口，批量券码添加和明细列表收进券码管理区，并弱化提示块与卡片间距，降低首屏臃肿感（Codex）
- 2026-07-20 [tools/compendium-swc] 优化魔灵详情页属性区域：元素切换只展示当前魔灵家族实际存在的属性形态，当前属性保留不可点击但强化选中态；基础/副属性列表过滤空值，避免缺失属性展示占位，并重绘属性卡片层级与副属性网格样式（Codex）
- 2026-07-20 [tools/watermark] 参考历史可用实现恢复「视频去水印」主流程：页面不再按平台隐藏解析/保存入口，继续使用 `/video/process` 从分享文本提取到的链接解析 `videoUrl/downloadUrl`，保存视频恢复 `uni.downloadFile + saveVideoToPhotosAlbum` 并保留 `/video/download` 代理重试兜底；保留 PageLayout 与夜间模式样式适配（Codex）
- 2026-07-19 [tools/image-stitch] 长截图拼接增强：在保留现有 Painter/OSS 本地拼接的基础上，新增「拼接模式（普通/聊天截图/紧凑）、遮挡区域（顶部/底部/中心/四角/头像/昵称）、处理方式（自动/本地/云端）」；紧凑模式收敛导出间距、聊天模式对逐项头像/昵称与整体区域绘制遮挡层（随 `#stitch-container` 被后端海报渲染捕获）；云端兜底走 `postImageToolsStitch`（仅提交 `images/mode/masks/outputWidth/gap/backgroundColor`，`masks` 序列化为字符串），展示返回 `url` 并支持保存/复制链接；自动模式在图片数 > 8 时提示「图片较长，本地生成可能失败，是否改用云端生成？」或本地失败时引导云端，普通模式行为不回归（Devin）
- 2026-07-19 [tools/qr-parser,tools/qr-generator,components/toolkit] 二维码解析/生成结果打通「保存到码包」：解析出内容后展示保存入口，`QrGeneratorPanel` 新增 `generated-content` 事件回传生成内容，生成页据此展示保存入口；均以 `encodeURIComponent` 编码 `content` 后 `navigateTo` 至 `code-wallet` 页并携带 `codeType=qr`（Devin）
- 2026-07-19 [tools/code-wallet,config/tools,pages.json] 新增「码包」工具页与分包路由 `subPackages/tools/code-wallet/index`：未登录本地保存/编辑/删除/筛选（`TOOL_CODE_WALLET_LOCAL_ITEMS`，置顶优先），已登录走 CODEWALLET 生成方法云端列表/新增/编辑/删除/置顶/分页与关键字筛选，并支持「同步本地码到云端」（仅提交 `postCodeWalletItemsSyncBodyItemsItem` 支持字段）；QR 预览复用 `QrGeneratorPanel`，条形码首版展示内容+复制不新增依赖；`onLoad` 支持 `?content=&codeType=` 自动打开并回填新增表单；类型全部取自 CODEWALLET/interface（Devin）
- 2026-07-19 [tools/pdf-toolkit,config/tools,pages.json] 新增「PDF 工具箱」工具页与分包路由 `subPackages/tools/pdf-toolkit/index`：接入 PDFTOOLKIT 生成方法完成图片转 PDF/合并/拆分/压缩，逐个 `postPdfToolkitFiles` 上传收集 `fileId` 后 `postPdfToolkitTasks` 建任务，`getPdfToolkitTasksTaskId` 每 1500ms 轮询（最多 60 次、离开页面清理 timer），展示进度/错误/结果（H5 打开 URL、mp-weixin `uni.openDocument`），并用 `getPdfToolkitTasks` 加载最近历史；因生成列表响应为 `object` 采用运行时收窄，类型取自 PDFTOOLKIT/interface（Devin）
- 2026-07-19 [tools/watermark] 将工具入口与页面标题从“视频去水印”调整为低风险的“视频去水印”，并移除小程序端首页工作台过滤，使入口可在工具库/工作台正常露出；页面处理逻辑保持原状，小程序端仍展示平台限制说明，H5 端保留原解析处理流程（Codex）
- 2026-07-19 [tools/mobile-toolkit] 按 P0 移动端工具增强规格落地三项微信小程序友好能力：二维码解析结果新增类型/风险识别与复制、生成二维码、磁力补全快捷动作；新增“图片隐私清理”工具，通过重新绘制图片移除原图元信息并支持手动遮挡敏感区域；新增“文档扫描”工具，支持最多 6 页拍照/相册图片整理为文档长图并保存，PDF 导出作为后续 H5/服务端增强能力说明；同步注册工具库入口与分包路由（Codex）
- 2026-07-18 [home/navigation,config/tools] 调整小程序端“视频去水印”入口策略：工具配置新增 `hiddenInWorkbenchPlatforms`，让 `video-watermark` 仅在工具库分类中展示，不进入首页工作台/最近使用/默认常用推荐；功能页自身仍在微信小程序端展示平台限制说明，不开放受限处理能力（Codex）
- 2026-07-18 [tools/game-coupons] 精简魔灵召唤兑换券页头部与批量券码文案：账号列表上方移除账号数量/云端托管说明等长描述，仅未登录时保留“登录同步”入口；批量券码输入区用户可见文案从“入库/入库中/入库失败”统一改为“添加/添加中/添加失败”，降低系统实现感（Codex）
- 2026-07-18 [home/tools-ui] 基于 `uni-demo UI / Design Skill` 优化首页常用工具与工具库卡片：将原左上堆叠的信息卡改为更接近移动端工具箱/常用服务入口的居中紧凑卡片，首页常用工具与工具库 grid 均调整为三列居中图标 + 居中文案，减少大卡片空白；工具库 NEW 标识改为角标定位，列表型分类保持横向信息行，兼顾小程序/H5 与日夜主题（Codex）
- 2026-07-18 [tools/game-coupons] 补齐魔灵召唤兑换券批量页签的手动券码入库能力：页面默认进入“批量兑换”，批量券码区新增输入 + 入库按钮并在提交前按大写券码检查本地列表重复；入库成功后刷新服务端券码列表、默认勾选新增券码并展开明细，同时将“自动兑换托管”switch 前置为账号卡重点区域，提升入口可见性（Codex）
- 2026-07-18 [tools/game-coupons] 强化批量/公共券码页签的券码列表刷新入口：保留 `loadCodes()` 刷新服务端券码列表逻辑，将原“刷新”文字操作改为“刷新列表”胶囊按钮，仅在公共券码列表页签展示，提升用户手动同步最新券码的可见性（Codex）
- 2026-07-18 [tools/game-coupons] 魔灵召唤兑换券页改为账号列表 + 券码页签结构：账号列表固定在上方作为统一兑换对象，账号勾选状态按当前页签生效（一次性券码默认首个账号、公共券码默认全选账号）；下方券码区拆分为“一次性券码/公共券码”两个页签，一次性券码仅手动输入且不入库，公共券码仅展示服务端返回列表并移除手动添加入口；底部固定操作栏统一根据当前页签提交兑换，文案与校验随一次性/公共模式切换（Codex）
- 2026-07-18 [tools/game-coupons] 优化魔灵召唤兑换券页勾选与区服交互：批量兑换账号/券码取消“本次兑换/不兑换”文字徽标，改为更明显的圆形勾选与选中描边/侧边强调；一次性券码入口改为实心按钮，账号切换动作改为胶囊按钮；已添加账号区服改为只读展示，不再允许修改，只有新增账号表单保留可点击区服选择并强化可操作样式（Codex）
- 2026-07-18 [tools/game-coupons] P2 新增“一次性券码”独立兑换入口：一次性码不再落入通用待兑换券列表、不调用手动券码入库接口；用户输入一次性兑换码后选择 1 个账号立即兑换，默认选中首个有效账号，兑换请求复用现有批量接口但只提交单账号单券码；兑换成功或已使用且无失败时清空输入，失败时保留券码便于修正重试，并继续复用本次兑换结果摘要展示（Codex）
- 2026-07-18 [tools/game-coupons] 魔灵召唤兑换券页支持“本次兑换”选择范围：账号与券码默认全选以保留批量兑换体验，用户可点选账号/券码取消参与，从而支持单账号单券码兑换；兑换接口继续复用批量接口并仅提交已选账号和券码；主兑换按钮改为固定底部操作栏，显示当前已选数量与单次/批量提示，避免被长列表内容挤出屏幕（Codex）
- 2026-07-18 [tools/game-coupons] P1 移动端任务流改版：魔灵召唤兑换券页收敛为账号卡、券码卡、主兑换按钮、结果摘要与兑换记录入口；自动兑换托管内聚到账号卡并只统计托管账号开关状态；券码区默认展示数量摘要，明细折叠后再手动添加；本次兑换结果改为成功/已使用/失败摘要优先，仅预览失败项，全部账号明细按需展开，降低大量兑换结果导致的长滚动压力（Codex）
- 2026-07-18 [tools/game-coupons] 优化魔灵召唤兑换券账号管理体验：默认区服改为国服，区服选项与账号行展示统一使用中文；添加账号表单前置到账号列表上方，账号信息下方不再重复展示服务器名称；校验状态移动到账号行右侧操作区对齐展示；自动兑换托管由文字开关改为统一 switch 控件并继续复用原批量开关逻辑；同步对齐当前 `GAMECOUPONS/apifox.ts` 生成服务层导出名，修复兑换券页构建导入错误（Codex）
- 2026-07-18 [swc/navigation,config/tools] 新增魔灵召唤聚合入口页 `compendium/swc/index`，首页/工具库顶层仅展示「魔灵召唤」主入口并归入娱乐分类；图鉴、兑换券、阵容、阵容映射改由聚合页承接访问，阵容/映射/兑换券子产品配置 `hiddenInDirectory` 与 `recentAliasKey`，最近使用记录统一归并到 `compendium-swc`，避免首页常用功能冒出子产品入口（Codex）
- 2026-07-14 [services/apifox/GAMECOUPONS] 修复魔灵召唤兑换券「添加账号」与「一键兑换」报错：`GAMECOUPONS/apifox.ts` 生成的请求 URL 模板存在 codegen 笔误 `` `/game-coupons/$${gameId}/...` ``（多了一个 `$`），JS 模板字符串会渲染成 `/game-coupons/$swc/accounts`、`/game-coupons/$swc/redeem` 等，后端收到 `gameId="$swc"` 导致 404/报错（仅 gameId 级接口受影响：codes/codes/manual/profile/redeem/accounts(POST&GET)/redeem-records/summary 共 8 处；accountId 级接口用单 `$` 正常）。统一改为 `` `/game-coupons/${gameId}/...` ``。未改业务逻辑与页面（Devin）

- 2026-07-14 [harness/docs] v1.0.0 - 基于门派一二架构规范，完成 uni-app 存量项目分析、基线文档生成及「无文档，不编码」防线部署：新增前端专项审计简报 `docs/.frontend_audit_report.md`；`.cursor/rules/01-uni-app-rules.md` 顶部注入「No Spec, No Code」最高准则（代码只能翻译 `docs/features/` 文档，口头需求与文档不符须先更新文档）；pre-commit 门禁 `scripts/check-changelog.cjs` 升级为 Harness 铁律文案（改 src 运行代码未同步 changelog 直接拒绝提交，并提示维护 docs/features 文档），本地 husky 已安装激活（Devin）
- 2026-07-14 [docs/features] v1.0.1 - 逆向完成全栈存量功能基线收录与技术债审计：新增 `docs/features/000-existing-baseline.md`，按 `template.md` 格式收录现有 46 个路由页面映射与跳转关系、3 个 Pinia store、`src/services/**`（Apifox 生成层 15 域 + 手写层）已开放 API 契约实录；并依据 `.cursor/rules/01-uni-app-rules.md` 完成技术债审计（TD-1~TD-7：Web 标签 17 处、裸 uni.request 8 处、window/document 直调约 105 处、绕过 storage 封装 9 文件、写死 px 约 580 处、硬编码颜色约 2371 处等），仅登记未改任何老代码（Devin）
- 2026-07-14 [tools/memo] 备忘录接入后端「owner/shared/admin」三视角数据隔离：列表页 `list.vue` 新增视角切换（全部/我创建的/分享给我的，管理员额外「全局(管理员)」走只读 `getAdminMemos`），用户侧列表按 `viewScope` 请求，并依据后端返回的 `accessRole/canEdit/canDelete` 控制入口——创建者点击进编辑页、分享/管理员点击进只读详情页，非创建者隐藏置顶/收藏/删除入口并展示「分享/只读」标识（旧数据无 `accessRole` 时沿用可编辑旧行为）；详情页 `detail.vue` 支持 `mode=private/admin` 走鉴权/管理员接口取详情、`readonly=1` 或 `accessRole` 为 shared/admin 时隐藏编辑入口并显示只读标识，鉴权接口 404 统一提示「无权限或备忘录不存在」；编辑页 `editor.vue` 加载后若非 owner（`canEdit!==true`）转跳只读详情、加载失败（404）提示无权限并返回。仅用现有 `@/services/apifox/NODEJSDEMO/MEMOS` 封装与字段，未新增依赖；样式全部走 `--theme-*`，双端（H5 + mp-weixin）build 均通过（Devin）
- 2026-07-14 [home/navigation] 首页保持极简 + 主题 token 的同时，为常用工具卡恢复「功能识别色」：工具图标不再统一灰化，改为从各工具已有的 `gradient` 中解析首个功能色作为图标颜色，并叠一层同色 14% 透明浅色底板（`toolAccent(gradient)` 派生 `{color, soft}`，不新增数据字段、不改数据来源）；卡片本体、背景、描边、文字、footer 仍全部走 `--theme-*` 中性 token，避免整卡彩色/渐变。解决上一版首页图标发灰、页面发白、识别度不足的问题；双端（H5 + mp-weixin）双主题验证，两个 build 均通过（Devin）
- 2026-07-14 [home/navigation,hooks/use-tool-directory] 首页极简改版并全量接入主题 token：收敛为「常用工具 + 推荐流程 + footer」，移除与 navbar 重复的“工作台”标题、平台/状态 chips 与多余装饰；删除页面所有硬编码渐变/彩色背景/rgba 蒙层与彩色图标底板，页面/卡片/次级块/文本/描边/阴影统一走 `--theme-bg / --theme-surface / --theme-surface-2 / --theme-text(-secondary/-tertiary) / --theme-border / --theme-brand`，navbar 改为主题 surface + 主题文本；工具卡改中性底块（图标 `--theme-text-secondary`，按压态用 `--theme-brand` 轻反馈），无最近使用时展示默认推荐工具（视频去水印/二维码生成/魔灵召唤）并配一条弱化空态提示；推荐流程改为纵向卡片，每卡含标题+一句收益说明+步骤链（`WorkflowScene` 新增 `label/benefit` 展示字段，不改 `workbenchTools/workflowScenes/handleToolClick/handleWorkflowClick` 业务逻辑与跳转）；双端（H5 + mp-weixin）双主题验证，`build:h5` 与 `build:mp-weixin` 均通过（Devin）
- 2026-07-13 [utils/tool-flow,components/toolkit,home/navigation,tools/qr-parser,tools/magnet-link,tools/qr-generator] P1-Workflow-02：新增第 2 条页面级链路 `二维码解析 → 磁力补全 → 二维码生成`（scan-flow）。`tool-flow.ts` 扩展 `ToolFlowId`（新增 `scan-flow`）、`ToolFlowStep`（新增 `qr-parser`）与 `ScanFlowPayload`；首页推荐流程点击入口改为通用映射，`scan-flow` 创建 session（step=qr-parser）后跳转二维码解析页，并把该链路终点修正为二维码生成页；`QrParserPanel` 新增 `parsed` 事件（携带 `text` 与 `text|url|magnetCandidate` 类型判定），二维码解析页 flow 场景在解析出磁力/hash 特征后展示“下一步：磁力补全”，写入 `rawText` 跳转磁力链接页；磁力链接页兼容 `scan-flow`（读取 `rawText` 自动补全、禁用剪贴板、下一步统一跳二维码生成页）；二维码生成页兼容 `scan-flow`（读取 `magnet` 自动生成、作为链路终点 `consume` 清理、不展示下一步）；全链路不依赖剪贴板续传，双端兼容（Devin）
- 2026-07-13 [swc/detail] 魔灵详情页元素切换入口改为复用图鉴列表同款 `SwcElementBadge` 胶囊组件展示，替换原有纯色圆点样式；保留当前切换逻辑与激活态，同时统一列表页与详情页的五行视觉表达（Codex）
- 2026-07-13 [components/toolkit,tools/qr-generator,tools/image-cipher] P1-Workflow-01 阶段四/五/六：二维码 + 图片打乱链路接入与收口。`QrGeneratorPanel` 新增 `generated` 事件（生成成功后抛出二维码图片 payload，静默导出不打扰）；二维码生成页 flow 场景优先读取 `magnet-flow` 的 `magnet` 自动回填生成、不触发剪贴板提示，监听生成结果后展示“下一步：图片打乱”，点击写入 `qrImage` 并跳转；图片打乱页 flow 场景读取并 `consume`（读完即删）二维码图片自动带入并执行一次打乱，链路终点不再展示下一步；全链路不依赖剪贴板续传，双端兼容（Devin）
- 2026-07-13 [utils/tool-flow,components/toolkit,home/navigation,tools/magnet-link] P1-Workflow-01 阶段一/二/三：工作流基础设施 + magnet-flow 入口接入。新增轻量 flow session 工具 `src/utils/tool-flow.ts`（create/read/update/consume/clear，走 `storage.ts` 封装，不散写 `uni.setStorageSync`）与通用底部“下一步”操作条 `flow-action-bar.vue`（固定底部、兼容安全区、纯 UI 容器）；首页第 1 条推荐流程点击改为先创建 `magnet-flow` session（step=magnet-link）再跳转磁力链接页，不影响另外两条流程；磁力链接页 flow 场景禁用剪贴板自动读取，处理出有效链接后展示“下一步：生成二维码”（默认取第一条），点击写入 `magnet` 并跳转二维码页（Devin）
- 2026-07-13 [swc/detail] 魔灵详情页五行属性展示与图鉴列表保持一致：去掉原红色底色标签（`.tag.accent`），改用 `SwcElementBadge`（`size/font 24`、`gap 8`）并为外层 `.element-badge-plain` 套上与列表筛选项 `.quick-chip` 相同的浅灰药丸底色框（`--theme-surface-2` 背景、`--theme-border` 描边、`height 52rpx`、`border-radius 999rpx`）；`light` 等偏浅的属性图标在纯白背景下会显得发白，加底色框后与列表观感一致、更清晰（Devin）
- 2026-07-13 [swc/detail] 修复魔灵详情页“切换形态”与元素切换无效：`familyMembers` 的 `element`/`awaken` 为 `{key,value}` 对象结构，`formatAwakenLabel` 仅按字符串解析导致所有同族成员被判定为“未觉醒”，`切换形态` 找不到对立形态而无响应；新增对象字段解析（复用 `key/valueKey/value/name`），当前形态兜底也改为按详情 `categories` 推导觉醒状态，使 `切换形态` 与元素圆点切换均能命中正确的觉醒/未觉醒目标；同时为切换请求加入竞态令牌并在详情返回后即收起“切换中”遮罩、阵容数据后台加载，避免连点旧请求覆盖与遮罩卡死（Devin）
- 2026-07-12 [theme/layout] 修复微信小程序详情页主题报错：移除 `PageLayout` / `ThemeRoot` 内部组件级 `page-meta` 渲染，改为依赖页面容器内联主题变量；同时 `useTheme` 仅在 tabbar 页面调用 `setTabBarStyle`，避免非 tabbar 页（如魔灵详情）出现 `setTabBarStyle:fail not TabBar page`（Codex）
- 2026-07-12 [swc/components,swc/list] 统一人物卡片 `swc-character-card` 调整五行展示：将五行属性图标移到人物头像右下角展示，底部 `character-name-row` 不再重复占位展示五行，仅保留人物名/家族名，图鉴列表等复用场景同步生效（Codex）
- 2026-07-12 [home/navigation] 首页“推荐流程”由横向滚动改为竖向列表卡片，更贴近工作台类产品的单列浏览习惯；首页继续保持只展示工作台与推荐流程两块核心内容（Codex）
- 2026-07-12 [home/navigation] 继续精简首页为纯“工作台 + 推荐流程”结构：移除说明型 Hero、空态引导和额外解释文案，工作台直接承载最近使用；当无最近记录时自动回退展示 `视频去水印 / 二维码生成 / 魔灵召唤` 等默认常用入口，首页只保留可点击的核心动作（Codex）
- 2026-07-12 [home/navigation,theme] 首页工作台与工具目录页补齐日间/夜间模式适配：首页 Hero 区改为亮暗双视觉方案，工具页与首页的强调色统一走主题品牌色，避免白天/夜间下出现固定深色卡片或硬编码强调色不协调（Codex）
- 2026-07-12 [home/navigation] 首页工作台重构为更克制的“工作台 + 最近使用 + 新手起步引导”结构：移除分类速览与完整目录信息，新用户无最近记录时改为展示推荐起步入口与使用说明；`pages/tools/index` 同步收敛为纯完整工具目录页，不再承载工作台与最近使用（Codex）
- 2026-07-12 [swc/assets,swc/components] 新增 SWC 固定图标本地缓存层：`swc-square-icon` 在 H5 继续直接走 OSS URL，微信小程序端则对 `element / archetype / buff / debuff / leader-skill` 统一走下载后保存到本地文件的缓存策略，并在缓存路径失效时自动回退远端重拉，减少图鉴/阵容等页面重复请求（Codex）
- 2026-07-12 [swc/assets,swc/detail] SWC 方形图标资源基地址切换为 `https://lzk-web.oss-cn-beijing.aliyuncs.com/swc`，统一由组件走 OSS/CDN 取图；同时图鉴详情页五行属性展示改为复用 `SwcElementBadge`，与图鉴列表/选人列表保持一致（Codex）
- 2026-07-12 [family-tree/h5] 恢复 `src/static/echarts.min.js` 仅供 H5 族谱树形图页面使用；微信小程序端仍通过条件编译完全移除树形图与 ECharts 依赖，避免影响 mp 包体（Codex）
- 2026-07-12 [swc/assets] 将 SWC 方形图标资源映射升级为显式 manifest：统一固化 `kind/iconKey/fileName/folder/objectKey`，前端组件继续走统一解析，后端可直接复用同一套文件名规范上传 OSS，避免前后端各自拼接资源路径（Codex）
- 2026-07-11 [family-tree/mp-build] 族谱树形图改为 H5 专属：小程序端仅保留列表模式，`family-tree-chart/demo` 改为 H5 才引入 ECharts，并移除分包内置 `echarts.min.js` 静态文件以缩减 `subPackages/tools` 包体（Codex）
- 2026-07-11 [home/navigation] 首页改为轻量“工作台”视图，仅保留最近使用、快捷入口与工作流捷径；新增独立 `pages/tools/index` 作为完整工具目录页，并将底部 tab 调整为“首页 / 工具 / 设置”，同步修复 H5 tab、高频回跳白名单与分享配置（Codex）
- 2026-07-11 [mp-build] 将 `echarts.min.js` 从主包 `src/static/` 下沉至 `src/subPackages/tools/static/` 供族谱分包使用，并移除未检出有效引用的 `src/static/font/` DIN 字体目录，继续缩减微信小程序主包体积（Codex）
- 2026-07-11 [mp-build] 移除 `main.ts` 对 `src/static/font/dinfont.css` 的全局引入，减少微信小程序主包字体资源体积；现有全局样式中未检出该字体对应类的实际页面引用（Codex）
- 2026-07-11 [swc/build] 为解决微信小程序包体过大，将 SWC 图标资源整体迁移至 `src/subPackages/tools/static/swc/` 分包根静态目录，并将统一图标映射改为直接返回分包静态路径，避免 `import.meta.glob` 将图片打入主包 `assets/`（Codex）
- 2026-07-11 [swc/components,swc/assets] 新增 `src/static/image/swc/elements/` 五行属性图标目录，并将 `swc-element-badge` 底层切换为复用统一方形图标资源映射；统一图标体系现支持 `element / archetype / buff / debuff / leader-skill`（Codex）
- 2026-07-11 [swc/components,swc/assets] 新增统一方形图标组件 `swc-square-icon` 与 SWC 图标资源映射，支持 `archetype / buff / debuff / leader-skill` 四类资源按 `kind + iconKey` 取图；图鉴列表与详情页 archetype 展示改为图标化，并统一 archetype key 归一化逻辑（Codex）
- 2026-07-11 [swc/assets] 新增魔灵召唤人物类型图标资源 4 张（`attack/defense/hp/support`），按组件复用场景独立落盘到 `src/static/image/swc/arche-types/`（Codex）
- 2026-07-11 [swc/assets] 从四合一参考图中裁切魔灵召唤人物类型图标 4 张（`attack/defense/hp/support`），统一落盘到 `src/static/image/swc/archetypes/` 供图鉴、阵容与映射页面复用（Codex）
- 2026-07-11 [swc/assets] 新增魔灵召唤图鉴 debuff 状态图标资源 22 张，统一落盘到 `src/static/image/swc/debuffs/` 供图鉴、阵容与映射页面复用；源站 DOM 中 `Demon Bag` 与 `Scroll Seal` 图片地址为 `undefined`，本次未包含（Codex）
- 2026-07-11 [swc/assets] 新增魔灵召唤图鉴 buff 状态图标资源 22 张，统一落盘到 `src/static/image/swc/buffs/` 供图鉴、阵容与映射页面复用（Codex）
- 2026-07-11 [theme/index] 基于 taste-skill 思路重做首页为更克制的“AI 时代工具工作台”：收敛首屏信息量，改为高科技精简 Hero、连续处理带、最近处理列表与低噪声目录分组，弱化传统工具宫格感并保留原生工作流导向（Codex）
- 2026-07-11 [tools/magnet-link,qr-generator,qr-parser,image-cipher,components/toolkit] 新增工具组件分层：封装基础弹层/卡片/操作行组件与二维码生成、二维码解析、图片打乱业务组件；磁力链接页改为二维码弹层预览并可继续图片打乱，二维码生成页改为复用业务组件并支持弹层打乱二维码图（Codex）
- 2026-07-10 [tools/image-cipher,qr-generator,config/tools] 图片混淆工具更名为“图片打乱”并移除小程序隐藏；二维码生成页新增“选择图片去打乱”入口，支持带图跳转并自动执行一次打乱（Codex）
- 2026-07-06 [tools/qr-generator] 修复微信小程序端二维码生成空白：uqrcodejs 的 drawCanvas 内部已调用 ctx.draw(true) 提交绘制并返回 Promise，原代码在其后又调用 ctx.draw(false) 导致清空画布（reserve=false 会清除已绘制内容），二维码渲染后立即被擦除。改为直接等待 drawCanvas() 的 Promise 完成再标记成功，不再重复 draw（Devin）
- 2026-07-06 [tools/qr-generator,qr-parser] 修复二维码生成/解析页无法使用：PageLayout 迁移（2ab8061）移除了 nav-bar 导入却遗留 `components: { NavBar }`，导致 ReferenceError 页面崩溃（H5 显示"连接超时"）；同时 H5 端 `document.getElementById('qrcode')` 取到的是 uni-canvas 包裹层（无 getContext/toDataURL），导致生成二维码 TypeError 空白、下载/分享无效。修复：移除失效的 NavBar 组件注册；新增 resolveH5Canvas() 解析包裹层内真实 HTMLCanvasElement，供生成/下载/分享复用（Devin）
- 2026-07-06 [swc/components] SwcCharacterCard 新增 starLayout 星级样式配置项（flat 平铺 / stacked 层叠，默认 flat）：stacked 模式下从左往右每颗星星以 margin-left -0.34em 叠压在左侧星星约 1/3 处，右侧星星在上；SwcLineup 透传该配置（Devin）
- 2026-07-06 [swc/admin-list] 修复管理员图鉴列表未显示人物名称：AdminCharacterRow 接口缺少 zhName/enName 字段，createRowFromPreview 未初始化导致模板 row.zhName 为 undefined，列表全部显示"未命名魔灵"且 .slice() 报 TypeError（Devin）
- 2026-07-06 [theme/dark-mode-reliable] 暗色模式可靠性修复：重构 PageLayout 将 page-meta 直接内嵌（解决嵌套组件 fragment 导致小程序端 CSS 变量注入失败）；PageLayout 改为通过 layoutStyle computed 在 .page-layout 容器内联注入全部 theme token，确保即使 page-meta 未生效、CSS 变量仍对子元素可用；theme store 在 H5 端立即调用 applyThemeToHtml（不再依赖 onLaunch 时机）；修复 markdown 页面硬编码背景色（Devin）
- 2026-07-06 [swc/admin-list] 图鉴管理编辑优化：新增 locale 切换 Tab（默认中文），编辑表单按当前 locale 分区显示翻译字段与技能；保存逻辑重构为智能检测变更——仅中文改动发 locale:zh-CN 请求、仅英文改动发 locale:en 请求、同时改动则分两次请求，语言无关字段（星级/五行）跟随任意 locale 请求发送；新增未修改提示与保存结果 locale 标注（Devin）
- 2026-07-06 [theme/dark-mode-fix] 暗色模式全覆盖修复：useTheme.ts 移除 setTabBarStyle MP-WEIXIN 平台限制使 H5 TabBar 同步切换；applyThemeToHtml 增强为同时注入 data-theme 属性 + documentElement.style CSS 变量双保险；首页 NavBarBase 渐变色改为响应 isDark（暗色用 --theme-surface / 亮色保留 #667eea）；我的页面 header 渐变新增 bg--dark 暗色变体；全仓批量替换 116 处 background:#fff → var(--theme-surface)、99 处浅灰背景 → var(--theme-surface-2)、294 处硬编码 color:#333/#666/#999 及 border:#eee/#ddd → 对应 theme token；popup 组件默认背景改用 var(--theme-surface)（Devin）
- 2026-07-06 [theme/layout-fullcoverage] 夜间模式全覆盖落地 Phase 2 — 统一 PageLayout 组件驱动主题分发：升级 PageLayout（easycom）内聚 ThemeRoot + NavBar + var(--theme-bg) 页面底色容器；全仓 50 个页面接入 PageLayout（45 工具/服务页 + 3 主包页 + 1 登录页 + 1 demo 页），消灭所有手动 nav-bar/ThemeRoot 引用；pages.json 全量 navigationStyle: custom 化（webview 2 页因小程序限制保留 default）；nav-bar 默认 bgColor 改为 var(--theme-surface)；buildPageStyleVars 追加 background-color 注入（Devin）
- 2026-07-06 [theme/fullcoverage] 夜间模式全覆盖落地：新增 4 个语义 token（--theme-elevated/mask/surface-2/text-tertiary）+ useTheme()/useThemeOnPage() hook + ThemeRoot 升级驱动原生导航栏/TabBar；将 82 个文件（36 全局组件 + 46 页面/子页面）的硬编码颜色迁移至 CSS token 体系，覆盖 background/color/border/box-shadow 四类属性，保留品牌色(#0046b4)与状态色不变（Devin）
- 2026-07-03 [components/ThemeRoot] 封装 ThemeRoot 统一小程序 page-meta 注入，页面只需首节点引入即可同步主题页级样式（Devin）
- 2026-07-03 [theme/index] 首页接入 ThemeRoot，并将首页中性背景、卡片、文字、边框与提示态颜色迁移到主题 token（Devin）
- 2026-07-03 [theme/compendium-list] 图鉴列表页接入 ThemeRoot，并将筛选栏、列表壳、提示文案等中性颜色迁移到主题 token（Devin）
- 2026-07-03 [theme/mine] mine 页接入 ThemeRoot，并保留夜间模式开关为页面主题控制入口（Devin）
- 2026-07-03 [theme/setting] 设置页接入 ThemeRoot，并将页面背景迁移到主题 token（Devin）
- 2026-07-01 [harness] 引入 Harness 护栏体系：.cursor/rules/、HARNESS.md、AGENTS.md、CLAUDE.md、copilot-instructions、Husky pre-commit（lint-staged + changelog 强校验）（Devin）
- 2026-07-01 [swc/lineup-edit] 阵容编辑页人物选择改为「精准人物筛选」按钮跳转独立选择页；人物选择页重构为一行五个头像网格、点击选中/取消、底部确认回传（Devin）
- 2026-07-03 [swc/lineup-edit] 放开阵容成员数量限制并允许名称为空提交，创建入口同步传递不限数量参数（Devin）
- 2026-07-03 [swc/lineup-mappings] 创建阵容映射允许空名称创建，取消弹窗必填拦截（Devin）
- 2026-07-03 [swc/character-picker] 选择页默认已觉醒、星级倒序、自动分页加载并接入头像缓存（Devin）
- 2026-07-03 [swc/character-picker] 取消「加载更多」按钮，改为滚动到底部自动加载下一页 50 条（Devin）
- 2026-07-03 [swc/list] 图鉴列表页分页步长统一调整为 50 条（Devin）
- 2026-07-03 [swc/components] 新增统一人物卡片组件 SwcCharacterCard（圆/方头像、名称/种族/五行/星级/原始星级/删除叉/选中角标均可配置）与阵容组件 SwcLineup（0~多成员、名称/描述/类型可配置、editable 删除态），下沉共享视图模型与星级推算至 swc/utils.ts（Devin）
- 2026-07-03 [swc] 图鉴列表/选人页/阵容编辑/阵容映射/选人面板全量迁移至 SwcCharacterCard + SwcLineup，移除旧 character-avatar-grid 与 lineup-avatar-card（Devin）
- 2026-07-03 [swc/edit] 人物编辑页新增「原始星级」可编辑字段，复用现有 attributes[stars] 读写并保留其它属性（Devin）
- 2026-07-03 [swc/edit] 保存人物星级改为提交规范化 attributes 数组（[{key,value}]，数值型 value，保留 hp 等其它属性并覆盖 stars）（Devin）
- 2026-07-03 [swc/edit] 保存人物改为回传完整记录（attributes 完整数组仅覆盖 stars，categories 以对象形态、skins/aliases 原样回传），避免整体替换时被清空（Devin）
- 2026-07-03 [swc/edit] 保存后增加星级落库自检，未生效时不再误报成功；图鉴列表从编辑页返回后自动刷新，并补充后端保存契约排查文档（Devin）
- 2026-07-03 [swc/admin-list] 新增 H5 + 管理员专用的魔灵召唤图鉴内联管理页，支持中英双语名称、星级与别名 inline 编辑、技能展开编辑、五行筛选与星级排序（Devin）
- 2026-07-03 [config/tools] 为魔灵召唤新增仅 H5/管理员可见的图鉴管理入口（Devin）
- 2026-07-03 [swc/admin-list] 放开平台限制，管理员在小程序可见；图鉴管理页改为行级编辑模式，默认只读、点编辑才展开中英双语名称/五行/星级/别名/描述/技能表单（Devin）
- 2026-07-03 [config/tools] 魔灵召唤图鉴管理入口改为管理员可见并移除 H5 平台限制（Devin）
- 2026-07-03 [theme] 新增全局日间/夜间主题（CSS 变量 tokens + Pinia 持久化，H5 通过 :root[data-theme] 切换、小程序通过 page-meta 注入），mine 页「设置」同级新增夜间模式开关（Devin）
- 2026-08-27 [sharing/game-coupons,sharing/quick-transfer] 修复微信分享消息卡片封面：魔灵兑换券管理页明确使用页面顶部栏背景图 `top.jpg`，飞船工具的工具分享与具体收船分享统一使用飞船图片 `quick-ship.png`（Codex）
- 2026-08-27 [quick-transfer/v2.2] 新增“我发送的”历史闭环：接入 SentRecord Generated API，增加发送历史列表/详情、分页去重、领取进度轮询、后端 `canRecall` 驱动的召回、历史附件访问与删除记录；召回复用现有 `cancelQuickTransfer`，删除历史与召回严格隔离，微信游客可见、H5 未登录隐藏（Codex）
- 2026-08-27 [tools/quick-transfer] 完成 V2.3 页面职责拆分：管理页改为操作/我发送的/我收到的三 Tab，新增发送创建页、飞船票据页和独立 Receiver 页面；抽取历史列表组件，拆分工具分享与当前飞船分享路径，增加内存结果上下文并统一 Quick Transfer 按钮视觉（Codex）
- 2026-09-15 [tools/compendium-swc/rta] 兼容旧版趋势接口：当后端未返回可用未来估算点时，基于历史真实点与赛季结束时间生成前端展示用的趋势估算，确保折线图显示未来日期、虚线和空心点（Codex）
- 2026-09-15 [tools/compendium-swc/rta] 趋势估算开启时自动定位折线图的最新日期区域，避免未来估算点位于横向滚动区域外而造成“没有估算”的误解（Codex）
- 2026-09-15 [tools/compendium-swc/rta] 修正微信小程序折线图估算定位：将 scroll-left 的 rpx 位置转换为 px，并等待图表布局完成后再定位，避免估算曲线被滚出可视区域（Codex）
- 2026-09-17 [swc-tier-ranking] 在魔灵召唤统一入口增加 AI评级榜页面，接入已发布评级榜 API，支持来源/区域/属性/评级/关键词筛选、人物详情跳转和分享恢复筛选（Codex）
- 2026-09-18 [swc-tier-ranking] 评级榜支持多属性/多品级筛选，“全部”清空对应条件；将品级数量显示和列表/卡片聚合模式开关整合进筛选栏，并同步分享参数（Codex）
- 2026-09-19 [swc-tier-ranking] 新增星级与攻击型/防御型/体力型/辅助型多选筛选；筛选栏属性改用五行图标组件，列表 Other 标题缩小，补充后端 SSS 空数据来源说明与筛选回归测试（Codex）
- 2026-10-05 [scenic-frontend] 新增景区模式 uni-app 页面，支持可选省市区筛选、景区分页、景点搜索、海拔折线图和景点天气入口（Codex）
- 2026-10-06 [scenic-frontend] 简化海拔/天气工具交互，定位改为可选操作，打开页面后可直接进入地点、景区或地图选择流程（Codex）
- 2026-10-06 [scenic-frontend] 景区功能收回海拔查询的选择地点模式，隐藏地图选点入口，增加筛选确认和景点列表/折线图/柱状图切换（Codex）
