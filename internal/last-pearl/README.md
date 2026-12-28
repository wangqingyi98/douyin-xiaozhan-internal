# 救命，我是最后一颗珍珠

一个竖屏单指逃生游戏。用浏览器打开 `dist/index.html` 就能玩，图片、字体和声效都在单文件内。保留该文件的位置和浏览器使用环境有助于保存进度。

## 怎么玩

- 在杯子里点按或拖动黑珍珠，杯外也能当触控板。键盘用方向键或 WASD，空格开始。L 选关，P 暂停，M 静音，R 重开，回车继续。
- 看管口的吸气预告，横向闪避。用冰块挡住吸管，尽量把它推到管口。摇杯和斜杯会改变局部水流。拔管时留心高亮杯沿，提早往反方向游。
- 全 36 关可直接选择。每章 6 关，依次练习吸管、借冰、摇杯、双管、倾倒和拔管直喝。
- 浏览器本地存储键为 `pearl36.v1`，含 level、muted、best 和 records。每关最高 3 星。禁用存储也能玩，关闭页面后可能丢失进度。

## 实现与验证

`src/physics.js` 算运动、吸力、遮挡和弹性碰撞。`src/tea.js` 将同一份流速、涟漪和浓度场用于画面，优先使用 WebGL，失败时使用 Canvas 2D。它是为手机实时交互设计的近似模型。冰块和奶茶的基础纹理由生成式图像制作，动作、形变与水面变化来自运行时模拟。展示字体 ZCOOL KuaiLe 的许可见 `assets/OFL.txt`。

用 Node.js 20 或更新版本，在此目录执行以下命令。构建和模型测试只用 Node 内置模块。浏览器测试另需可被 require 解析的 Playwright 与 Chrome，也可用环境变量 PLAYWRIGHT_PATH 指定 Playwright 的目录。

```sh
node build.cjs
node tests/model.cjs
node tests/rules.cjs
node tests/withdrawal.cjs
node tests/tea.cjs qa/tea
node tests/sound.cjs qa/sound
node tests/journey.cjs qa/journey
node tests/touch.cjs qa/live
node tests/touch.cjs qa/fallback --2d
```

拔管前的 160 毫秒内，模型先将吸力平滑降至零，避免管口已经移走却仍能抓到珍珠。双吸管时，另一根吸管的危险提示优先于挡冰提示。回归测试涵盖第 22 关局部堵塞与第 34 关释放手指的路线。

本轮离线验证覆盖 6 种输入频率，共 216 局。控制时钟的浏览器测试通过 36 关且获得 108 星。另在 Chrome 的 390×844 正常渲染与 320×568 关闭 WebGL 两种视口，分别使用实时触屏事件通关 7 个代表关。可以用 PEARL_VIEWPORT 指定尺寸。自动操作证明有可行路线，难度和手感仍需真人判断。没有向平台发布。
