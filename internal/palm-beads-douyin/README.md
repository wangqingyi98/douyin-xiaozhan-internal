# 掌心拼豆 · 抖音小站 0.0.9

[工程入口](test-009/main.js) · [场景与图纸](test-009/scenes/detail.js) · [上传和测试校验](checks/receipt.json) · [素材来源](sources)

2026-12-25 上传到原内测草稿，处理成功，首屏校验通过。未投稿，未发布。实际设备仍待复测。此处保留 0.0.9 工程快照，不存授权、CLI 状态或临时预览码。

## 真机先测这三步

1. 从粉色首屏立即点「挑一张开拼」。图库应直接显示九宫格，切到立绘再切回帕姆。
2. 进「自由拼」选 16 × 16，点填色后点一下拼板。点「拼好了」「铺上熨烫纸」，马上滑过一趟。检查第一趟是否有进度，松手后熨斗应让开。再试撤销和重新进入。
3. 在网慢时先选图。如果高清材质超过 2.4 秒仍未就绪，会启用简化的本地材质，下载完成后可以在原局恢复高清。读取云档前不会写入。若同一幅图已有两个进度，回到图库时选择保留上次或这次。完全离线且未同步时，关闭小站可能丢失本次进度。

## 这次修复了什么

0.0.8 在详情分包、云档或字形图片有一项不返回时，会一直显示「正在打开图纸库」。模拟中三种情况均可复现，尚无手机日志指向其中某一项。0.0.9 让主包直接切换到可操作的图纸库，按当前页的实际图纸画预览。高清缩略图、字形、工具、五组材质和进度分别就绪。加载迟到时，已取消的图纸不会抢回当前拼板。

主包压缩后从 306,597 增至 448,203 字节。本地 4 Mbps、80 毫秒延时，各测三次，旧版首屏平均约 0.75 秒，新版约 1.03 秒。只测主包传输、解压与首屏模块绘制，未计抖音启动和扫码。详见 [首屏数据](checks/start.json)、[旧版阻塞](checks/before.json)、[新版七种启动场景](checks/after.json) 和 [云档冲突及迟到素材](checks/late.json)。

## 复测

在本目录下使用抖音小站 CLI 1.3.0 或经验证的兼容版本。以下命令只做本地检查与预览。工程根目录是 test-009。

```sh
douyin-interact-bridge-cli check test-009
douyin-interact-bridge-cli pack test-009 --out preview.zip
douyin-interact-bridge-cli preview preview.zip --selftest-browser auto --dpr both --actions checks/p6run.json --json
douyin-interact-bridge-cli preview preview.zip --selftest-browser auto --dpr both --actions checks/p8heat.json --json
douyin-interact-bridge-cli preview preview.zip --selftest-browser auto --dpr both --scene detail --json
```

使用 Node.js、Playwright 和本机 Chrome 运行 `node launch.cjs`，脚本只在本机模拟宿主接口和资源延迟，输出到 ignored-results。两套操作脚本沿用早期文件名，均已在 0.0.9 测试包运行。官方模拟器在 DPR 1 和 2 下验证进入、自由拼、熨烫、撤销和返回，另测直接打开详情。浏览器测试覆盖 [81 张图](checks/all.json) 铺豆与最后三颗的音效顺序、[七张图完整流程](checks/full.json)、[编辑与回放](checks/editor.json) 及 [旧档迁移](checks/migration.json)。手机音效、振动和实际加载耗时以真机为准。
