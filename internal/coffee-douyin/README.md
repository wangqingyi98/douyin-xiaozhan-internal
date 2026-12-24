# 给阿姨一杯卡布奇诺 · 抖音小站

2026 年 12 月 24 日 17:03（北京时间），用户以「阿姨说要一杯卡布奇诺，没说要一杯芙宁娜啊！」为标题提交了正式版，选择公开可见。平台显示资源包处理成功、已投稿。最终审核结果尚未核实，请在抖音创作者中心的「内容管理」查看。

| 项目 | 正式版 | 独立测试草稿 |
|---|---|---|
| 源码 | [release-003](release-003) | [test-b04](test-b04) |
| 平台版本 | 0.0.3 | 0.0.1 |
| 详情初始图案 | 芙宁娜 | 小猫，绿色 B04 标记 |
| 记录 | [已投稿](https://creator.douyin.com/doubridge/?task_id=7722772395019520802) | [未投稿](https://creator.douyin.com/doubridge/?task_id=7722766869933296403) |

两个项目使用同一推荐流首屏。各自保留独立的源码快照和 SDK。后续开发请从正式版复制新工程，保留已投稿快照。

[双列封面](preview/cover.png) · [推荐流首屏](preview/feed.png) · [正式版详情](preview/release.png) · [B04 详情](preview/b04.png) · [图案库](preview/gallery.png) · [挑花针](preview/needle.png)

## 玩法与复测

推荐流点杯面添加爱心，点「我来画一杯」进入详情。详情提供 433 张角色头像、15 个图案、三档壶高、自由倒奶、挑花针、撤销、重做、回放和草稿恢复。奶迹通过手势、停留时间和壶高模拟。挑花针拉伸已有奶迹。

在本目录执行以下命令。Python 脚本依赖 Playwright 和 Chrome，使用模拟宿主和内存存档检查推荐流入口、芙宁娜 38 笔及出杯。官方工具使用已登录的抖音小站 CLI 1.2.3，校验和预览不会投稿。

~~~sh
python smoke.py
douyin-interact-bridge-cli check release-003 --json
douyin-interact-bridge-cli preview release-003 --scene detail --selftest-browser auto --json
~~~

## 已上传包的 SHA-256

- 正式版 `67f789d86473477f56499d82e793b41ab97d384c51f316593f1b45fdec4f3f84`
- B04 `67222a8c2f59975b16cedb90b004c5cb71b57dc09ae0c388155cc79b95ee00a4`

仓库只保存源码、资源和记录。CLI 任务绑定、上传包、授权信息和真机码留在本机。
