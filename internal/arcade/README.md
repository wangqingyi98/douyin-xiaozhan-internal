# 这次轮到你了 · 游戏柜

在 12 个游戏目录的上一级运行 `node arcade/build.cjs`，即可在同级 play 目录中找到两个入口和所有独立文件。运行 `node arcade/test.cjs` 检查各项目的关卡模型。

- `games.json` 定义顺序、分组、存档键、标题和配色。covers 下的同名 WebP 是游戏内截图。
- `index.tpl.html`、`shelf.css`、`shelf.js` 分别是结构、样式和交互。build.cjs 把它们与游戏和字体合成离线文件。
- 随身版可用片段直达游戏，如 `十二款小游戏随身版.html#last-pearl`。同一时刻只挂载一个游戏，回到列表时释放其页面和音频资源。
- 轻量目录和 12 个游戏要留在同一文件夹。浏览器可以返回目录。单个游戏可以单独带走。
- 运行 tests 目录下的浏览器测试需要 Playwright 和 Chrome。构建及模型测试本身不依赖外部软件包。
