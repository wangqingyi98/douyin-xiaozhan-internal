# 抖音小站开发交接 · 2026-12-23

## 下次会话先看这里

用户反馈单圈引导太抽象，希望能描出头发、眼睛等特征。角色模式已切换为每张头像 4 至 6 笔，等待实际试玩反馈。九点引导和闭合单圈均为历史尝试。

- 继续开发时以 [内测 V3](internal/coffee-v3/games/cappuccino/index.html) 为准。根目录 games/cappuccino 是公开 V2 快照。两个版本的 JS 和测试不同。
- 用户已直接提供《角色素材库-433.zip》。[离线试玩文件](internal/cappuccino-characters.html) 下载后用浏览器打开。首页点「选角色」跳到拉花，或完成制作流程后在「图案 / 上传」里选角色。五个游戏共 433 张，支持按游戏、名称、编号查找。
- portraits.js 包含 288 像素 WebP 头像、原始名称、记录号、来源页和官方原图链接。头像由本地动画人脸检测模型初选取景，再检查缩略图，手工修正了六张特殊构图。characters.js 在选择时根据亮度与局部对比度生成杯面图层。角色模式使用 tools/portrait_strokes.py 离线提取发丝、侧缘、下颌和眼线，按记录号存入 strokes.js。contour.js 每次只引导一笔，松手换笔，全部完成后显影。362 张双眼、61 张单眼、10 张只有轮廓。自动提取可能沿着头饰或背景，未人工逐笔核实所有头像。原创模板和自选图仍用九点引导。Chrome 离线测试覆盖 433 套笔画的路径推进和结束判断，并用芙宁娜模拟鼠标逐笔跟练。

<img src="internal/preview/hair.png" width="30%" alt="发丝跟练"> <img src="internal/preview/pour.png" width="30%" alt="眼线跟练"> <img src="internal/preview/portrait.png" width="30%" alt="芙宁娜出杯">

- 用户要求先内部测试，不公开发布。此仓库为私有副本。公开仓库 [douyin-xiaozhan-lab](https://github.com/wangqingyi98/douyin-xiaozhan-lab) 截至这次交接仍保留在 8aee137。不要把内测内容当成公开发布授权。
- 用户偏好直接实现、少反复确认。重视写实材质、真实手感、连贯动画、能马上打开的单文件和实测截图。此前希望用并行协作提速。

## 产品反馈与版本演变

| 阶段 | 已完成工作 | 关键反馈与仍待验证的事 |
|---|---|---|
| 机会研究 | [原帖](https://x.com/Re7_AI/status/2135545420210466955)、[早期分析](README.md)、[微信榜单](research/market.md)、[实验记录表](experiment.csv) | 用低成本作品验证互动与复玩，公开涨粉案例不能归因到单款。DOU+ 不计现金。尚无实际投放、收入或用户画像数据 |
| 平台准备 | 用户已提交抖音小站创作资格申请，截图提示次日开始审核、分批开通。已整理 [Skill](skills/douyin-xiaozhan/SKILL.md) 和离线预检 | 申请成功不能等同开通。上次官方 CLI 1.2.2 check 返回未登录。无抖音 SDK 适配、真机验证、上传或发布记录 |
| 第一批原型 | 根目录追日、[水杯挑战](games/water-cup/index.html) | 水杯从三款增加到八款，杯型应改变水位节奏。按截面积模拟，按虚拟 120 mm 杯高记录停水距离 |
| 洗毯 | [洗毯日记](games/carpet-wash/index.html)，虎头、几何花毯，冲泥、旋转刷洗、吸干，支持拖动或单击扫一行 | 用户希望接近真实捏捏解压视频的触感，又希望有意外感。加料版加入小苏打、牙膏、洗洁精、跳跳糖、珍珠奶茶 |
| 咖啡 V1 | 写实咖啡台和奶缸、实时杯面回流、三款经典演示 | 用户反馈早期画面不够真实。改用写实场景素材，保留实时液体和泡沫动画 |
| 咖啡 V2 | [五步手作](games/cappuccino/index.html)、高度滑杆、速度控奶、12 个原创模板、本机取图和保存 PNG | 旧版快速拖动会在每个输入事件中多次重算整杯。改成按帧合并，桌面 Chrome 合成快速折返对照约 24 到 60 FPS。这个测量只代表该桌面环境 |
| 咖啡 V3 | [私有版本说明](internal/coffee-v3/README.md)，角色分笔跟练、15 个原创模板、自选图取景 | 选图后不提前显示成品，实际注奶后显影。原创模板有固定落点数量，最终轮廓仍来自模板。用户反馈未达预期，尚未确定下一版交互 |

## 咖啡的核心要求

用户想要“选择图案之后用户倒牛奶的时候有对应的指示，倒完牛奶之后才出现对应的图案”。不接受选完就出现整幅图、直接刷出可可粉图案。预设演示、自由画花和手动跟练是不同入口。需要保留按住、移动、松手的反馈，高位混合、低位铺泡、快速收线，以及对奶缸高度和手速的响应。

以下是旧版九点引导记录，仅适用于原创模板和自选图。当前版本的局限是引导点只能概括图案的分布，无法表达复杂局部轮廓。下一轮可先用同一个原创图案验证用户实际希望的提示形式。根据输入轨迹产生更自然的成品过渡是候选想法，用户尚未确认。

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
python tests/coffee_motion.py cappuccino-private.html
~~~

### 素材清单

[原始索引](internal/catalog/原始索引.json) · [游戏角色目录](internal/catalog/游戏角色目录.csv) · [本地核验清单](internal/catalog/本地核验.json)

共 433 条，原神 124、星穹铁道 91、崩坏3 91、绝区零 67、鸣潮 60。404 PNG、29 WebP。全部可解码且含真实透明像素。433 个文件哈希各不相同，原索引附带的 50 个哈希均相符。星穹铁道两条三月七按不同 ID 保留，游戏归属和名称沿用索引。未逐一人工核对角色身份。官网原始链接与来源页在索引和核验清单中，原始下载状态保留不改，实际核验请看 state、local_file 和 actual_* 字段。

本机原工作区 outputs 下保留 角色素材库/index.html、角色素材库-433.zip、cappuccino-private.html 和 cappuccino-private-source.zip。原图合计 417435265 字节。GitHub 保存索引和核验记录，未提交整套原图或用户的私人资料库地址。新设备上不能假定这些本地文件可用。

## 选题与后续

[61 个选题和 15 个机制参考](research/game-ideas.md) 已按首次操作与复玩动机整理。曾讨论的方向包括番茄连招、30 秒早餐摊、恐龙吞噬成长、最后一防、虚构行情交易所和收纳解谜。当前先处理咖啡。微信小游戏榜单是参考截面，尚未验证捏捏类女性受众占比。

## 公开版本历史

| 提交 | 内容 |
|---|---|
| 8c31e95 | 原帖分析、追日、实验表 |
| 72acf2b | 水杯、Skill、预检打包 |
| 36f8a47 | 五种新增杯型 |
| 30345b2 | 洗毯、纹理、选题库 |
| 547acd1 | 咖啡早期版、洗毯加料 |
| 8aee137 | 五步手作、速度和高度控奶、本机选图及性能优化 |
