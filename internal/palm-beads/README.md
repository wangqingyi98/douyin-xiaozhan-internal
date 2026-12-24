# 掌心拼豆 · 昔涟

[下载轻松版 HTML](dist/掌心拼豆-昔涟-轻松版-离线试玩.html)　·　[查看 27 秒有声实录](../preview/palm-beads.mp4)　·　[音效源码](src/audio.js)

在文件页点 **Download raw file**，双击下载的 HTML 就能开玩。建议使用当前版本的 Chrome 或 Edge。素材和音效全部内置，运行时不需要服务器。

## 一局怎么走

1. 选双眼款或眨眼款。在底稿上轻点放一颗，按住来回滑动铺一片。按撤销会撤回上一次松手前铺的所有豆子。
2. 铺满 88% 后可以补齐普通豆。脸部会放大，按圆圈指示放好最后三颗。
3. 盖上熨烫纸。按住纸面移动熨斗，松手可暂停。圆圈提示还需要加热的位置。
4. 从右下角拖向左上角揭纸。松开时会保留折痕，按住圆圈可继续。
5. 轻点成品查看细节。可以导出 1600 × 2000 的 PNG，或观看按实际铺豆顺序、熨烫轨迹生成的加速回放。回放中的时长和揭纸节奏会统一处理。

两款图纸的进度独立保存在浏览器的本地存储中。更换浏览器、文件路径或清除浏览器数据可能导致无法读取原进度。存储被禁用时，本次打开期间仍可切换图纸。右上角的重玩按钮只影响当前图纸，需再次确认。

## 项目文件

- src/index.html 和 style.css 负责竖屏、横屏与桌面布局。
- src/game.js 处理手势、步骤切换、存档、撤销和回放。
- src/field.js 负责图纸坐标投影、局部重绘、加热遮罩、点睛镜头和高清导出。
- src/bead.js 与 press.js 绘制豆子、纸张和熨斗，audio.js 生成音效，zoom.js 处理大图手势。
- art/chart.json 保存 35 色表与两幅图纸。双眼款 2717 颗，眨眼款 3042 颗。
- tools/reference 保存本次使用的原试样参数和材质源文件。图纸《昔涟-2》来自 @在我羽翼丰满时，实物参考 @fjw071018。保留署名，仅供本地试玩。

## 重新打包

在当前目录运行以下命令。现成的 art 文件已包括生成单文件所需的全部素材，打包只依赖 Python 3 标准库。

~~~powershell
python tools/package.py
~~~

需要重做材质时再运行 tools/materials.py、tools/bake_beads.py 和 tools/bake_press.py。它们使用 Python、NumPy、Pillow、ModernGL、SciPy 和 OpenGL 3.3 环境。

## 验证

tests/flow.py 使用 Chrome 与 Playwright 校验离线完整操作、撤销、存档、图片下载和回放。tests/responsive.py 检查各窗口尺寸，tests/play_movie.py 定时采集交互帧并合成声音。测试需要单独安装 Playwright 和 Pillow，录制还要安装 imageio-ffmpeg 和 NumPy。请用独立测试目录接收测试产物。

此原型只包含轻松拼，未接入抖音小站或任何在线服务。

## 这次试玩的复测记录

[桌面鼠标 · 眨眼款](tests/reports/desktop.json)　·　[模拟触控 · 双眼款](tests/reports/phone.json)

每份报告记录 32 个检查点。两次完整操作均未产生外部请求或脚本报错。手机体验仍需真机确认。

在本目录运行以下命令，可以把复测产物保存在独立目录中。打包只需要 Python 标准库。

~~~powershell
$game = Join-Path 'dist' '掌心拼豆-昔涟-轻松版-离线试玩.html'
$checks = Join-Path $env:TEMP ('palm-beads-' + [guid]::NewGuid().ToString('N'))
python tools/package.py
python tests/flow.py $game $checks --extended
python tests/audio_check.py (Join-Path $checks 'sound') $game
python tests/play_movie.py $game (Join-Path $checks 'play.mp4') --check
~~~

去掉最后一条命令的 `--check` 即可录制视频。声音由游戏自身的合成器根据操作时序生成，不采集电脑或麦克风声音。

完整录制时，脚本会把每一帧与同一时刻的游戏画布比对。若截图缺少拼板，会暂停游戏时间并重新取帧。导出前还会解码整个 MP4，再次核对画面与帧数。保留 --check 时只验证操作和音效，不生成或校验视频。
