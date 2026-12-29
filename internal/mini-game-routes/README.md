# 小游戏跨平台发布调研

2026 年 12 月 27 日　·　4 款作品，5 个国内入口

**[下载离线调研报告](dist/小游戏多平台发布调研-20261227.html)**　·　[按需加载验证包](dist/毛球澡堂-按需加载验证包.zip)　·　[21 秒玩法实录](../preview/fluff-bath.mp4)　·　[离线游戏源码](../fluff-bath/README.md)

点文件页的 **Download raw file** 即可下载。报告是单文件网页，可以直接用浏览器打开。两份 ZIP 供技术验证，报告中关于文件存放位置的说明记录了同步前的状态。此处保留的是 12 月 27 日的技术验证版本，平台记录以各作品后续更新为准。

<img src="checks/shots/01-entry.png" alt="先冲掉泥巴" width="25%"> <img src="checks/shots/10-done-01.png" alt="洗完后的橘猫" width="25%"> <img src="checks/shots/71-page-5.png" alt="五页图鉴，已收集三十只" width="25%">

## 试验次序

| 渠道 | 适合先试的内容 | 先确认什么 |
|---|---|---|
| [B 站 Toy](https://www.bilibili.com/toy/intro) | 《毛球澡堂》配实录 | 先看普通发布权限。获批后以链接访问测试，公开后绑定本人视频。 |
| [小红书小工具](https://creator.xiaohongshu.com/new/red-app) | 《毛球澡堂》洗前洗后对比，再试《掌心拼豆》 | 查看创作服务平台的小工具入口，接容器存档、相册，复测手势和安全区。 |
| [知乎 AI Works](https://www.zhihu.com/project/create?step=1) | 篮球加点对照实验 | 登录后确认工程入口和构建方式。 |
| [微信小游戏](https://mp.weixin.qq.com/wxopen/waregister?action=step1) | 验证复玩后再移植收集玩法 | 核对账号主体、类目和资质，另接小游戏运行环境。 |
| [抖音兴趣卡](https://developer.open-douyin.com/interest-cards) | 决胜球战术选择 | 做卡面和落地页。该入口仍在抖音内。 |

完整的出处、规则核对时间、其他三款游戏的体积估算、试验安排和文案都在离线报告中。账号权限、平台预检和真机适配未验证。

## 《毛球澡堂》本地验证

| 项目 | [初始拆包](dist/毛球澡堂-网页可行性测试包.zip) | [按需加载](dist/毛球澡堂-按需加载验证包.zip) |
|---|---:|---:|
| ZIP 字节 | 8,221,110 | 8,221,963 |
| 入口字节 | 3,304 | 3,304 |
| 首局启动请求的图片数 | 92 | 5 |
| 触屏模拟收集 | [30 / 30](checks/游玩核验-phone-30.json) | [30 / 30](checks/对照试验/游玩核验-phone-30.json) |
| 模拟缺少最后一只的耳朵图 | [第一局未打开](checks/运行边界.json) | [第一局可打开](checks/对照试验/运行边界.json) |

两包保留同一组 92 张原图。新版按需准备下一只和图鉴资源，避免一张未用图缺失阻塞首局。被删图的动物自身仍需要完整资源。模拟触屏验证涵盖 120 个洗护阶段、保存后重开、五页图鉴、三只动物的六张照片逐像素对比。另有[桌面鼠标结果](checks/对照试验/游玩核验-desktop-2.json)。本地浏览器的存档、图片下载和音频信号不能代替目标应用的真机体验。

## 在独立检出目录复查

从仓库根目录运行。归档环境为 Python 3.12.4、zlib 1.3.1。只做构建和报告复查时用 Python 标准库即可。运行交互测试另外需要 Pillow、Python Playwright 和 Chrome，归档环境使用 Pillow 13.0.0、Playwright 1.66.1。

```powershell
python -B internal/fluff-bath/build.py
python -B internal/mini-game-routes/tools/build_probe.py
python -B internal/mini-game-routes/tools/optimized_probe.py
python -B internal/mini-game-routes/tools/report.py
python -B internal/mini-game-routes/tools/verify.py
```

构建生成的离线 HTML 位于 `internal/fluff-bath/dist/`，可双击试玩。网页包和重建报告写入本目录的 `.work/`，不会覆盖已归档的文件。`verify.py` 会检查文件、原图、包结构和校验值。压缩库版本不同可能产生不同的 ZIP 字节。

```powershell
$env:BATH_LAB = 'baseline'
python -B internal/mini-game-routes/tools/test_boundaries.py
python -B internal/mini-game-routes/tools/play_probe.py --mode desktop --rounds 1
$env:BATH_LAB = 'on-demand'
python -B internal/mini-game-routes/tools/test_boundaries.py
python -B internal/mini-game-routes/tools/play_probe.py --mode phone --rounds 30
python -B internal/mini-game-routes/tools/play_probe.py --mode desktop --rounds 2
Remove-Item Env:BATH_LAB
```

浏览器在离线环境中从内存读取压缩包，无需外部服务器。故障测试会主动模拟缺图、缺接口和存储受限。脚本会核对每个预期结果。运行生成的截图与测试数据留在 `.work/`，`checks/` 始终保留原始实验结果，已剔除本机文件夹路径。

[四款作品的测算记录](checks/体积核验.json)保留了输入文件摘要。其他三款的游戏文件不参与《毛球澡堂》的复测。若手头有全部离线文件，可为 `build_probe.py` 增加 `--other-games` 和该目录路径，按记录中的文件名重新测算。报告根据归档数据与截图重建。
