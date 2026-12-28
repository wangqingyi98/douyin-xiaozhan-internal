# 12 款独立抖音小站

2026 年 12 月 28 日 · 12 个独立作品 · 每款 36 关 · 版本 0.0.1 · **均为未投稿草稿**

![十二款小站封面](./covers/index.jpg)

每个游戏目录都有自己的 `index.html`、`openplay.json`、推荐页、详情页、游戏逻辑、字体、图片和声音。单独复制一个目录就能交给抖音官方 CLI。首屏只加载本款标题图和小字库，进入详情直接到关卡。选关、星级、声音偏好和可回看的照片随各自的游戏记录。原有《这次轮到你了》合集保持在 0.0.2，独立站从自己的进度开始。

## 工程索引

| 序号 | 工程 | 第一关玩法 | 压缩包 | 预览材料 |
| --- | --- | --- | ---: | --- |
| 01 | [救命，我是最后一颗珍珠](./last-pearl/) | 滑动珍珠，躲开吸管 | 1.47 MB | [封面](./covers/last-pearl.png) · [操作](./qa/actions/last-pearl.json) |
| 02 | [火锅里别装熟](./hotpot-escape/) | 贴住冻豆腐，给虾滑降温 | 1.33 MB | [封面](./covers/hotpot-escape.png) · [操作](./qa/actions/hotpot-escape.json) |
| 03 | [这只蚊子有点礼貌](./polite-mosquito/) | 按住喝一口，变绿就松手 | 1.13 MB | [封面](./covers/polite-mosquito.png) · [操作](./qa/actions/polite-mosquito.json) |
| 04 | [我不想变成荷包蛋](./yolk-run/) | 拖动手柄，倾斜平底锅 | 1.31 MB | [封面](./covers/yolk-run.png) · [操作](./qa/actions/yolk-run.json) |
| 05 | [求你别吹了](./candle-dash/) | 左右滑动，把火苗传下去 | 0.95 MB | [封面](./covers/candle-dash.png) · [操作](./qa/actions/candle-dash.json) |
| 06 | [这件毛衣不能洗](./spin-cycle/) | 按住蓄力，在绿区松手 | 1.44 MB | [封面](./covers/spin-cycle.png) · [操作](./qa/actions/spin-cycle.json) |
| 07 | [客人说了不要葱](./no-scallions/) | 夹住葱花，拖到碗外 | 2.11 MB | [封面](./covers/no-scallions.png) · [操作](./qa/actions/no-scallions.json) |
| 08 | [婚礼直播消音师](./wedding-bleep/) | 红句按住消音，绿句放行 | 2.02 MB | [封面](./covers/wedding-bleep.png) · [操作](./qa/actions/wedding-bleep.json) |
| 09 | [电梯到了，我的包还没到](./bag-exit/) | 拖动橙色背包，挤出电梯 | 1.22 MB | [封面](./covers/bag-exit.png) · [操作](./qa/actions/bag-exit.json) |
| 10 | [给刺猬烫个头](./hedgehog-salon/) | 顺着箭头卷，做个新发型 | 3.36 MB | [封面](./covers/hedgehog-salon.png) · [操作](./qa/actions/hedgehog-salon.json) |
| 11 | [给月亮补个洞](./moon-mender/) | 顺着裂缝，补回一轮满月 | 1.92 MB | [封面](./covers/moon-mender.png) · [操作](./qa/actions/moon-mender.json) |
| 12 | [我的影子不想上班](./shadow-shift/) | 移动太阳，找出偷懒的影子 | 1.43 MB | [封面](./covers/shadow-shift.png) · [操作](./qa/actions/shadow-shift.json) |

## 复测

在本目录执行下面的命令。前两项离线检查只需要 Node.js。第一项对照本次内测的文件指纹，主动修改源码后会报告差异。第二项测试每款游戏的网页关卡模型。

```sh
node qa/verify-source.cjs
node ../arcade/test.cjs
```

使用抖音官方 CLI 1.3.1 和 SDK 3.0.0 做本地预览。下面用珍珠做示例，临时包和截图都放在工程外。其他游戏把目录名、ZIP 名和操作脚本名同步替换即可。

```sh
douyin-interact-bridge-cli check last-pearl --json
douyin-interact-bridge-cli pack last-pearl --out last-pearl.zip --json
douyin-interact-bridge-cli preview last-pearl.zip --no-open --port 0 --selftest-browser auto --scene detail --dpr 1 --evidence local-checks/cold/last-pearl --json
douyin-interact-bridge-cli preview last-pearl.zip --no-open --port 0 --selftest-browser auto --scene feed --dpr both --actions qa/actions/last-pearl.json --evidence local-checks/play/last-pearl --json
```

[详细核验记录](./qa/verification.json) 包含文件哈希、压缩体积、每个测试的触控事件数和未投稿状态。临时二维码、登录凭据、任务编号、含账号的原始截图和 CLI 绑定状态仅保存在本机。换电脑后先在创作者后台按标题核对原草稿，已建的 12 个项目无需重复新建。

## 已验证的范围

- 12 个包静态检查均无错误。每个包只有对应游戏的资源和一个详情分包，合计 187 个 MP3。逐包比对本地测试包和上传包，差别仅涉及 CLI 写入的构建时间和应用标识。
- 12 次独立详情冷启动。逐张检查画面后修复毛衣滚筒黑屏，调整电梯标题及结算时重复出现的背包，并重新打包复测。
- 每款均测试推荐页进入、玩法说明、关键触控、回到推荐与再次进入。1 倍和 2 倍像素密度共完成 32 组交互测试、200 步、640 个触控事件。另有[珍珠第 36 关](./qa/extra/last-pearl.json)、[蚊子失败重试](./qa/extra/polite-mosquito.json)、[婚礼双麦](./qa/extra/wedding-bleep.json)、[刺猬照片回看](./qa/extra/hedgehog-salon.json)的测试脚本。
- 平台处理成功且首屏样式检查通过。该状态仅供真机预览，没有提交发布审核。432 关由模型测试覆盖，未逐关用实体手机通关。
- 真机优先检查安卓与 iOS 的渐变、离屏画布内存、滚筒及遮罩、音频延迟、返回后的触控和跨设备存档。CLI 有宿主对象静态分析、渐变透明度、离屏画布和遮罩边界提示，分项记录在核验文件中。

## 试玩提示

01. **救命，我是最后一颗珍珠**　贴近冰块，借它挡住吸力。松手后还会随奶茶漂动。
02. **火锅里别装熟**　拖着虾滑靠近两块冻豆腐。留意熟度，别让自己煮熟了。
03. **这只蚊子有点礼貌**　轻按住，等信号变绿就放开。看到巴掌再跑就晚了。
04. **我不想变成荷包蛋**　移动左下角圆盘，控制蛋的滑向。对准目标，右下角还能颠锅。
05. **求你别吹了**　看风向，赶在蜡烛熄灭前移开。把火苗带到旁边，替它重新点亮。
06. **这件毛衣不能洗**　等指针落进绿色区间再放手。注意剩余次数和滚筒转速。
07. **客人说了不要葱**　从葱花上按下，拖到碗外再松手。看一眼小票，别夹错配菜。
08. **婚礼直播消音师**　点开始直播，按住拦下红色台词。绿句及时放手，双麦时可左右滑动。
09. **电梯到了，我的包还没到**　按住橙色背包，绕过乘客和行李。从下方亮起的门出去，中途可以松手。
10. **给刺猬烫个头**　按住亮点，沿白色箭头卷到末端。做好后拍照，选关页还能回看。
11. **给月亮补个洞**　从发亮的缺口开始，沿着缝隙慢慢走。填缝、磨平，再为月亮描金。
12. **我的影子不想上班**　左右拖动太阳，观察每个人的影子。点影子不对劲的那个人。

## 其他入口

同级目录保留[网页游戏柜](../arcade/README.md)及十二份原始网页工程，可独立维护。封面是本次游戏场景导出的 900 × 1600 竖图，已保留字体授权文件。正式投稿、外部推广与上架安排由作者决定。
