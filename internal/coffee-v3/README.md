# 咖啡拉花 V3.3 · 一笔一画

这是基于 V3.2 的本地开发版，用于电脑离线试玩。下载[单文件试玩](../cappuccino-characters.html)后直接用浏览器打开。也可以看[从第一笔到出杯的离线演示](../preview/coffee-v33.mp4)。脚本、角色、图案与咖啡桌面均包含在一个文件中。启动和保存杯面都可以断网完成。本版只在私有仓库内同步，未提交平台审核。

## 从第一笔开始

1. 打开即是芙宁娜，第一笔画左脸，第二笔画下颌。点「选角色」可以换人。六张精选的脸型、发丝、眼睛与配饰经过逐笔整理。其余头像由程序提取路线，遮挡、复杂头饰与小表情可能有缺口。
2. 按住金环，沿虚线画到菱形，看到对勾后抬手。中途松开可以从新金环接上。「轻点金环」用来点极短的细节。眼睛和鼻尖建议先点「放大」。偏离较远时，回到金环继续。起笔点错时先抬手。
3. 点「底稿开」收起未画的线条，只看当前笔。点头像对照原图和线稿。跟画时笔尖有轻微稳线，起点偏移用于辅助识别进度。落笔速度会影响线条粗细。跳过的笔留白，已开画的笔先撤销到起点再跳过。
4. 「自由补画」直接按你的手势落笔。咖啡可勾边，焦糖可加浅影，奶泡可点高光，挑针可从已有颜色往外拉。滑杆调笔尖。点「回跟画」可以回到没画完的那一笔。Ctrl+Z 撤销，Ctrl+Y 或 Ctrl+Shift+Z 重做，最多保留最近 88 次操作。
5. 可随时「出杯」，只保留已画的内容。画完最后一笔自动出杯。「继续画」返回进度，完成全部笔画后会进入自由补画。「放大看」可切换我的手绘和角色原图。「保存杯面」导出 1000 × 1000 PNG。回放按实际落笔顺序播放，可拖动和逐笔查看。回放速度按轨迹长度安排。
6. 误点重置、切换玩法或重开页面后，从「选角色 → 接着画」找回最近一杯有笔迹的草稿。本机仅存一杯。另一杯有了笔迹会覆盖旧草稿。移动文件、改用其他浏览器或清除浏览数据可能导致记录不可用。如果禁用了本地存储，草稿只在本次打开期间有效。重要成品建议另存 PNG。

## 玩法与材料

- 库内含 433 张项目提供的头像，按素材编号区分同名角色。每张有 32 至 40 个跟画步骤，合计 15,578 笔，含 805 个点。回放数按实际落笔计数，分段画同一条线会多记一次。
- 角色用单独的 600 × 600 杯面记录颜色、边缘与挑花。只有玩家落笔会改变这层内容。参考图和未画底稿只用于练习提示，不进入保存图片。挑针按移动方向拖动已有颜色。手绘拉花采用简化的奶泡与咖啡色模拟。
- 「自由拉花」「画朵花」「磨豆」继续使用原有流程。「图案库」保留经典演示、15 个引导图案和本机图片，图案库仍有模板显影。这项效果与角色手绘相互独立。声音默认关闭。

## 维护和复测

直接使用已内嵌的脚本及素材打包。Python 3.10 以上，打包只需标准库，目标文件名需尚未占用。离线测试需要 Playwright 与本机 Chrome，录像另需 imageio-ffmpeg。以下命令从本目录执行。

~~~powershell
python tools/bundle_coffee.py preview.html
python tests/characters.py preview.html
python tests/score_paths.py preview.html
python tests/guide_noise.py preview.html
python tests/album.py preview.html checks/album
python tests/portrait_live.py preview.html checks/touch
python tests/offset_touch.py preview.html checks/offset
python tests/draw_edit.py preview.html checks/edit
python tests/replay_check.py preview.html checks/replay
python tests/draft_check.py preview.html checks/draft
python tests/fallback.py preview.html
python tests/coffee.py preview.html
python tests/guidance.py preview.html
python tests/flower_play.py preview.html checks/flower
python tests/flower_play.py preview.html checks/flower-touch --touch
python tests/hand_demo.py preview.html checks/movie/gameplay.mp4
~~~

- 修改角色路线时，六个精选文件 furina.js、mika.js、march.js、herrscher.js、anby.js、jinxi.js 按素材编号优先使用。普通角色的 scores.js 由 tools/compile_score.py 结合 portraits.js 和早期的 strokes.js 生成，需 numpy 与 opencv-python-headless。日常打包无需重算。
- contour.js 处理采样、进度和识别，portrait.js 处理工具与手势，foam_art.js 负责奶泡绘制，replay.js 在独立画布上回看，draft.js 在浏览器内保存最近一杯。WebAssembly 加速不可用时，自由拉花会回退到 JavaScript。
- 应按上列命令验收当前角色流程。直接打开源码目录的 index.html 可能受本地文件的图片权限限制，请优先测试打包后的单文件。
- 路线检查遍历全部头像。交互测试采用桌面 Chrome 的实际鼠标事件及模拟触控，覆盖六个精选和部分自动提线角色。尚未验证手机真机、抖音容器和所有浏览器。短线在较大晃动时可能较早收笔，可撤销并放大重画。
