## 2026-12-30 · 补齐 40 款手艺游戏

[工程总览](internal/craft-museum/2026-12-30/README.md) · [试玩包](https://github.com/wangqingyi98/douyin-xiaozhan-internal/archive/refs/tags/craft-play-2026-12-30.zip) · [网页源码](https://github.com/wangqingyi98/douyin-xiaozhan-internal/archive/refs/tags/craft-source-2026-12-30.zip) · [抖音小站](https://github.com/wangqingyi98/douyin-xiaozhan-internal/archive/refs/tags/craft-douyin-2026-12-30.zip)

按原图录编号核对了 40 款、1,440 关。竖屏 20 款各有独立小站，横屏 20 款为网页游戏。烧瓷另计，12 月 29 日四款测试工程继续保留。本次只归档到 GitHub，未变更平台草稿和投稿状态。

主仓库版本标签为 `craft-museum-2026-12-30`。同日三个下载标签只含对应子目录，分别用于离线试玩、网页开发和小站调试。修改游戏时优先编辑 `web/games/<id>`，使用 `node web/build.cjs` 重建，随后核对对应单页和独立小站。测试范围及重建命令见[日期目录](internal/craft-museum/2026-12-30/README.md)。

---

## 2026-12-29 · 再度和你

视频存放在 [GitHub 发布页](https://github.com/wangqingyi98/douyin-xiaozhan-internal/releases/tag/palm-beads-pv-2026-12-29)。仓库的[视频目录](internal/palm-beads-pv/2026-12-29/README.md)收录 17 条单片和完整包的下载链接、总览图与文件校验值。纯白收尾版长 27.9 秒，合影版长 38 秒，两版均无片尾对白。

---

## 2026-12-29 · 24 条小站记录

[离线试玩包](https://github.com/wangqingyi98/douyin-xiaozhan-internal/releases/tag/douyin-games-2026-12-29)单独提供四款手艺、十二款随身版、六款网页合集和刺猬移动适配包。[手艺网页打包步骤](internal/craft-offline/README.md)与四份小站原工程分开存放。

[目录和复查命令](internal/projects/2026-12-29/README.md)　·　[本次补充的四个工程](internal/douyin-projects/2026-12-29/README.md)

按平台标题和版本逐条核对。新增缤纷工坊、惊喜工坊、你防詹姆斯、毛球澡堂的四份 0.0.1 工程。惊喜工坊原工程沿用图纸馆的页面标题，已用上传包校验值和投稿记录确认归属。十二款里的珍珠已有投稿记录，12 月 28 日拆分时的草稿标记保留在当时的记录里。合集 0.0.2 在此仅对应网页游戏柜。

---

## 2026-12-29 · 公开仓库说明

本仓库现公开项目文件和开发记录。下方关于私有同步、内测及投稿状态的说明保留各次交接时的情况。GitHub 上可下载源码，与抖音小站是否投稿、审核通过或正式上线是独立的事项。开发者账号、登录状态和临时手机预览码请保留在本地。

---

## 2026-12-29 · 烧瓷、漆扇、景泰蓝、扎染

[打开日期归档](internal/douyin-crafts/2026-12-29/README.md) · [玩法和关卡](internal/douyin-crafts/2026-12-29/catalog.json) · [文件指纹与测试](internal/douyin-crafts/2026-12-29/qa/verification.json)

版本 0.0.1，共四个独立的手机草稿。开窑、落漆、掐丝、扎线均在本轮操作用例中覆盖。官方模拟器通过，手机实测待反馈。后续按游戏标题定位原草稿，个人预览码及 CLI 绑定保留在本机。当前未投稿、未发布。

复现本次测试版本可用 Git 标签 `douyin-crafts-2026-12-29`。从日期目录执行 `node qa/verify-source.cjs` 可检查代码和素材。烧瓷先从自由模式进入，点「委托」选择关卡。漆扇和景泰蓝留意遮罩边缘，扎染留意收线和沥水的跟手感。

---

## 2026-12-28 · 12 款独立小站真机预览

[打开工程索引](internal/douyin-solo/README.md) · [核验数据](internal/douyin-solo/qa/verification.json) · [网页工程](internal/arcade)

每款 36 关，共 432 关。12 个独立的抖音草稿均为 0.0.1，平台处理成功、未投稿。本轮仅做作者真机预览，保留原合集 0.0.2 和原有其他作品。继续迭代时按标题查找相应的独立草稿，避免误改合集或重复建站。未获得明确的发布指令前，保持草稿状态。

第一轮手机测试建议从珍珠的吸管碰撞、毛衣的滚筒显示、婚礼的双麦切换、刺猬的照片回看开始，再检查切后台、恢复进度和关卡星级。更新某款时只打包该款目录，按索引的 CLI 示例重跑测试。预览码有时效，失效后为原草稿重取即可。仓库不保存预览码、任务编号或本地 CLI 状态。

---

## 2026-12-27 · 网页跨平台验证

[完整说明](internal/mini-game-routes/README.md) · [两版校验记录](internal/mini-game-routes/checks) · [网页源码](internal/fluff-bath)

建议先确认 B 站 Toy 与小红书小工具权限，用《毛球澡堂》做首轮验证。保留按需加载版和初始拆包，两份都能从同一套原始素材重建。本次仅归档调研与本地验证。正式移植前还要核对授权、平台存档与相册、安全区、后台切换、声音和真机交互。其他三款作品在本轮只做容量与适配评估，未迁移工程。

---

# 抖音小站开发交接 · 2026-12-25

## 12 月 25 日 · 掌心拼豆小站 0.0.9

- [小站源码](internal/palm-beads-douyin/test-009) · [改动、验证和复测](internal/palm-beads-douyin/README.md) · [校验结果](internal/palm-beads-douyin/checks/receipt.json)
- 当前内测草稿已处理成功，首屏校验通过，未投稿、未发布。实机反馈 0.0.8 会卡在「正在打开图纸库」。0.0.9 把 81 张图纸的基础数据和操作放进主包，高清素材、音效和存档在后台加载。自由拼支持 16、24、32 格。原先的熨烫反馈已保留。
- 下一步用 0.0.9 真机码核对首次点「挑一张开拼」能否马上看到九宫格、立绘和自由拼是否可点、上次进度是否正常。模拟端已复现旧故障并做了阻塞测试，仍待手机反馈。用户要求先别发布，素材和内测包保留在私有仓库，临时二维码不入库。

## 12 月 25 日 · 早期离线版

- [轻松版源码](internal/palm-beads/README.md)　·　[离线试玩](internal/palm-beads/dist/掌心拼豆-昔涟-轻松版-离线试玩.html)　·　[有声实录](internal/preview/palm-beads.mp4)
- 本轮确认的体验是滑动铺豆、手动点睛、拖动熨斗和沿纸角揭开。用户尤其认可解压感和音效。后续调整可用这个版本对照落豆节奏与声音。逐颗自由拼仍是备选玩法。
- 双眼款 2,717 颗，眨眼款 3,042 颗。两张图纸单独存档。已验证离线鼠标与模拟触控、撤销、刷新续玩、半揭停留、回放和高清导出。这是早期离线版本，供比对手感。

## 12 月 24 日进展

- [抖音小站正式版 0.0.3](internal/coffee-douyin/README.md) 于 17:03 由用户投稿，标题为「阿姨说要一杯卡布奇诺，没说要一杯芙宁娜啊！」。平台显示已投稿，最终审核结果未核实。后续小站开发以 release-003 为基准。

- 抖音小站独立测试草稿 B04 以小猫为默认图案，详情页有绿色 B04 标记。用户扫码后反馈正常。草稿未投稿、未发布。[B04 源码](internal/coffee-douyin/test-b04) 已存档，和仓库中的离线版分开存放。
- [在线拼豆](research/game-ideas.md#02清洁解压和修复) 只记录选题，暂不开发，玩法为候选建议。

## 离线版本 V3.3

- 用户已认可逐笔手绘的效果，并同意同步到私有 GitHub。离线版开发从 [internal/coffee-v3](internal/coffee-v3/README.md) 开始。根目录 games/cappuccino 保留公开 V2。
- [下载离线版](internal/cappuccino-characters.html)　·　[查看 24 秒操作实录](internal/preview/coffee-v33.mp4)。默认画芙宁娜。从金环画到菱形，抬手换笔。手绘模式出杯只保留实际画过的部分，原图仅供参考。支持关闭底稿、局部放大、中断续笔、跳过留白、四种工具、撤销重做、回放和本机最近一杯草稿。
- 433 张头像来自此前用户提供的角色素材库。六张精选由单独的笔画文件定义，其余用 compile_score.py 从原有头像和旧版的定位数据生成。每张有 32 至 40 个步骤，共 15,578 笔。自动提线可能缺少局部细节，短笔在手抖时可能提前结束。原图索引与核验记录保持原样。
- 已检查全部图片解码和全库路径，使用离线桌面 Chrome 对六个精选及三个普通角色逐笔出杯。对芙宁娜和米卡做了模拟触控与 PNG 对比。重开页面恢复草稿、暂停续画、跳过、自由补画和回放均已测试。浏览器禁用存储时只能在当前页面保留草稿。

<img src="internal/preview/v33-start.png" width="30%" alt="首笔跟画"> <img src="internal/preview/v33-mid.png" width="30%" alt="角色逐笔成形"> <img src="internal/preview/v33-cup.png" width="30%" alt="芙宁娜出杯">

- 小站正式版由用户在抖音投稿。GitHub 仓库继续保持私有。公开仓库 [douyin-xiaozhan-lab](https://github.com/wangqingyi98/douyin-xiaozhan-lab) 截至这次交接仍保留在 8aee137。不要把内测内容当成公开发布授权。
- 用户偏好直接实现、少反复确认。重视写实材质、真实手感、连贯动画、能马上打开的单文件和实测截图。此前希望用并行协作提速。

## 产品反馈与版本演变

| 阶段 | 已完成工作 | 关键反馈与仍待验证的事 |
|---|---|---|
| 机会研究 | [原帖](https://x.com/Re7_AI/status/2135545420210466955)、[早期分析](README.md)、[微信榜单](research/market.md)、[实验记录表](experiment.csv) | 用低成本作品验证互动与复玩，公开涨粉案例不能归因到单款。DOU+ 不计现金。尚无实际投放、收入或用户画像数据 |
| 平台准备 | 小站创作资格已开通，已完成咖啡小站适配和真机预览 | B04 首屏校验通过，仅限内部测试 |
| 第一批原型 | 根目录追日、[水杯挑战](games/water-cup/index.html) | 水杯从三款增加到八款，杯型应改变水位节奏。按截面积模拟，按虚拟 120 mm 杯高记录停水距离 |
| 洗毯 | [洗毯日记](games/carpet-wash/index.html)，虎头、几何花毯，冲泥、旋转刷洗、吸干，支持拖动或单击扫一行 | 用户希望接近真实捏捏解压视频的触感，又希望有意外感。加料版加入小苏打、牙膏、洗洁精、跳跳糖、珍珠奶茶 |
| 咖啡 V1 | 写实咖啡台和奶缸、实时杯面回流、三款经典演示 | 用户反馈早期画面不够真实。改用写实场景素材，保留实时液体和泡沫动画 |
| 咖啡 V2 | [五步手作](games/cappuccino/index.html)、高度滑杆、速度控奶、12 个原创模板、本机取图和保存 PNG | 旧版快速拖动会在每个输入事件中多次重算整杯。改成按帧合并，桌面 Chrome 合成快速折返对照约 24 到 60 FPS。这个测量只代表该桌面环境 |
| 咖啡 V3 | [离线版本说明](internal/coffee-v3/README.md)，角色分笔跟练、15 个原创模板、自选图取景 | 选图后不提前显示成品，实际注奶后显影。原创模板有固定落点数量，最终轮廓仍来自模板。早期显影与玩家手势关联不足，角色手绘已替换该交互 |
| 咖啡 V3.3 | 角色逐笔手绘、保存、回放、草稿，另有自由拉花及五瓣花练习 | 用户认可本版试玩，已同步私有仓库。仍待真机体验 |

## 早期图案库的核心要求

用户想要“选择图案之后用户倒牛奶的时候有对应的指示，倒完牛奶之后才出现对应的图案”。不接受选完就出现整幅图、直接刷出可可粉图案。预设演示、自由画花和手动跟练是不同入口。需要保留按住、移动、松手的反馈，高位混合、低位铺泡、快速收线，以及对奶缸高度和手速的响应。

以下是旧版九点引导记录，仅适用于原创模板和自选图。角色模式现已独立实现，参见 [portrait.js](internal/coffee-v3/games/cappuccino/portrait.js) 和 [foam_art.js](internal/coffee-v3/games/cappuccino/foam_art.js)。

<img src="internal/preview/start-pour.png" width="30%" alt="选图后只有金圈"> <img src="internal/preview/guide-pour.png" width="30%" alt="拖动注奶"> <img src="internal/preview/final-pour.png" width="30%" alt="完成后显影">

### 源码和复现

- [station.js](internal/coffee-v3/games/cappuccino/station.js) 管磨豆、压粉、萃取、打奶泡，转动约两圈半到 18 g，压粉目标 15 kg，萃取目标 36 g，奶温 60–65°C。这些是游戏参数。
- [coffee.js](internal/coffee-v3/games/cappuccino/coffee.js) 管 300 × 300 网格、按帧采样、移动速度、高度、演示与保存。输入只更新目标，避免在 pointermove 重算液体。手机可用另一指调节滑杆，桌面可滚轮调高度。
- [patterns.js](internal/coffee-v3/games/cappuccino/patterns.js) 管原创图案、导入 PNG/JPG/WebP、取景缩放、明暗、轮廓、反色、跟练与收线显影。导入图片只在本地内存处理。
- [引导测试](internal/coffee-v3/tests/guidance.py) 覆盖圈外停留、错误高度、中断续画、最后显影、复位、自选图片和模板路径。四视口测试覆盖完整流程或预设。尚未在手机真机和抖音宿主验收。
- V3 的打包命令必须进入子目录执行，输出文件需不存在。下面用 Python 3、Chrome 和 Playwright，Windows 可以用 py。

~~~sh
cd internal/coffee-v3
python tools/bundle_coffee.py cappuccino-private.html
python tests/characters.py cappuccino-private.html
python tests/guidance.py cappuccino-private.html
python tests/coffee.py cappuccino-private.html
python tests/score_paths.py cappuccino-private.html
python tests/portrait_live.py cappuccino-private.html checks/touch
python tests/replay_check.py cappuccino-private.html checks/replay
python tests/draft_check.py cappuccino-private.html checks/draft
~~~

### 素材清单

[原始索引](internal/catalog/原始索引.json) · [游戏角色目录](internal/catalog/游戏角色目录.csv) · [本地核验清单](internal/catalog/本地核验.json)

共 433 条，原神 124、星穹铁道 91、崩坏3 91、绝区零 67、鸣潮 60。404 PNG、29 WebP。全部可解码且含真实透明像素。433 个文件哈希各不相同，原索引附带的 50 个哈希均相符。星穹铁道两条三月七按不同 ID 保留，游戏归属和名称沿用索引。未逐一人工核对角色身份。官网原始链接与来源页在索引和核验清单中，原始下载状态保留不改，实际核验请看 state、local_file 和 actual_* 字段。

本机原工作区 outputs 下保留 角色素材库/index.html、角色素材库-433.zip、cappuccino-private.html 和 cappuccino-private-source.zip。原图合计 417435265 字节。GitHub 保存索引和核验记录，未提交整套原图或用户的私人资料库地址。新设备上不能假定这些本地文件可用。

## 选题与后续

[62 个选题和 15 个机制参考](research/game-ideas.md) 已按首次操作与复玩动机整理。曾讨论的方向包括番茄连招、30 秒早餐摊、恐龙吞噬成长、最后一防、虚构行情交易所和收纳解谜。当前先处理咖啡。微信小游戏榜单是参考截面，尚未验证捏捏类女性受众占比。

## 公开版本历史

| 提交 | 内容 |
|---|---|
| 8c31e95 | 原帖分析、追日、实验表 |
| 72acf2b | 水杯、Skill、预检打包 |
| 36f8a47 | 五种新增杯型 |
| 30345b2 | 洗毯、纹理、选题库 |
| 547acd1 | 咖啡早期版、洗毯加料 |
| 8aee137 | 五步手作、速度和高度控奶、本机选图及性能优化 |
