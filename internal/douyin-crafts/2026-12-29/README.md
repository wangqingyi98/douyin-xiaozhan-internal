# 2026-12-29 · 手艺体验馆 · 四款独立抖音小站

**版本 0.0.1，共 144 关。** 四份手机测试草稿均已处理成功，未投稿、未发布。归档日期按北京时间记录，Git 标签为 `douyin-crafts-2026-12-29`。

| 烧瓷 | 漆扇 | 景泰蓝 | 扎染 |
| --- | --- | --- | --- |
| [![一窑青花](covers/blue-kiln.png)](blue-kiln/) | [![一水一漆扇](covers/lacquer-fan.png)](lacquer-fan/) | [![掐丝点蓝](covers/cloisonne.png)](cloisonne/) | [![棉线里开花](covers/tie-dye.png)](tie-dye/) |
| [一窑青花](blue-kiln/) | [一水一漆扇](lacquer-fan/) | [掐丝点蓝](cloisonne/) | [棉线里开花](tie-dye/) |
| 拉坯、画坯、施釉、守火、开窑 | 水面滴漆、梳纹、入水提扇 | 弯丝、点蓝、烧蓝、磨光 | 收线、浸染、沥水、拆线展布 |
| [操作用例](qa/actions/blue-kiln.json) · [开窑用例](qa/actions/blue-kiln-open.json) | [操作用例](qa/actions/lacquer-fan.json) | [操作用例](qa/actions/cloisonne.json) | [操作用例](qa/actions/tie-dye.json) |

[关卡与手势清单](catalog.json) · [测试与文件校验记录](qa/verification.json) · [烧瓷 36 单结果](qa/36-commissions.json)

## 继续开发

四个游戏各自有入口、存档、推荐页、详情页和本地素材。一次选择一个游戏目录交给抖音官方 CLI，外层日期目录仅用于归档。封面放在工程外，避免随游戏重复打包。

烧瓷默认进入自由模式，点「委托」可选 36 单。按住添柴，松手让火力回落，指针在金色区内累计三秒后等待冷却。成品可以选字落款，瓷架最多保留最近十二件。要保存画面，点「留影」调整角度后用手机截屏。

换机时按上表标题查找原草稿，避免重复建站。仓库未收录个人预览码、任务号、设备绑定或登录凭据。此版本仅供内测。

## 从干净副本复测

在本日期目录运行。第一条命令只用 Node.js 内置模块，校验 142 个工程文件、四张封面、五份操作用例和关卡索引。修改源码后出现文件指纹差异是正常现象。第二条命令独立运行烧瓷逻辑测试，需要可解析的 `@napi-rs/canvas`，归档时使用 Node.js 24.22.3 和该库 1.2.1。

```sh
node qa/verify-source.cjs
node qa/commissions.cjs
```

本轮使用 CLI 1.3.1 和 SDK 3.0.0。下面以烧瓷为例进行本地检查。其他三款将 `blue-kiln` 同步换成所选目录名即可。

```sh
douyin-interact-bridge-cli check blue-kiln --json
douyin-interact-bridge-cli pack blue-kiln --out blue-kiln.zip --json
douyin-interact-bridge-cli preview blue-kiln.zip --no-open --port 0 --selftest-browser auto --scene detail --dpr 1 --evidence local-checks/cold/blue-kiln --json
douyin-interact-bridge-cli preview blue-kiln.zip --no-open --port 0 --selftest-browser auto --scene feed --dpr both --actions qa/actions/blue-kiln.json --evidence local-checks/play/blue-kiln --json
```

开窑用例按固定时间补火，使用 `--dpr 1` 和 `qa/actions/blue-kiln-open.json`。模拟器负载会影响节奏，若时间断言失败，先查看火力指针和窑门截图。

## 验证范围和手机复查

- 官方模拟器对每款执行了两种像素密度的 12 步交互、切页往返和独立详情冷启动。冷启动使用像素比 1。烧瓷另跑完一局开窑流程。36 份委托在逻辑测试中均可获得三星。
- 四款都保留了静态分析提示 `api.escape`。部分传递给函数的画布或宿主对象无法被静态工具完整追踪。实体手机上的音效、触控、切后台和恢复进度待反馈。
- 漆扇和景泰蓝还提示遮罩边界及渐变透明度。项目使用等大离屏遮罩从原点合成。重点观察扇面边缘和釉色有无漏色、发虚。
- 归档记录中的 ZIP 哈希对应当次本地打包。重建时构建时间可能改变，核对源文件指纹和代码哈希更可靠。