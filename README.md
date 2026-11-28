# 转转公司（HTML5）

一款受《Round and Round Inc.》启发的浏览器增量游戏。拖动旋转门画圈、按住旋转门或按住空格键，接待访客、赚取收入并购买升级；进度保存在当前浏览器。支持触屏、数字键 1–8 和暂停。

当前版本包含由三片弯曲叶片组成、碰撞时会带动访客并随升级扩展为六片和八片的旋转门；访客会相互挤压、甩飞后返回队伍、连击收入加成、通过出口后结算收入、自动驱动、飞轮储能、吸客装置、车辆到站卸客、交通路线、随门体升级变化的场景和远处队列、重新开业强化、加盟合同、三个分店场景，以及高峰、节庆、快递、团体和广告气球事件。设置中可切换明暗主题、调整亮度和镜头缩放，并将门附近的实体访客上限调整为 60–800 人（默认 180）；人数较多时一个模拟访客可代表一组实际访客，入口与出口远处的点阵分别表现等待和已接待的人群；靠近门后进入碰撞模拟。原作页面提到的人群规模最高为 1,000,000，本项目当前只对近门人群进行实体碰撞模拟，机制和数值也为独立实现，并非原作的完整复刻；完整人群规模、更多特殊访客、原作的全部合同与结局等内容仍有差距。

运行：在项目目录执行 `python3 -m http.server 8765`，打开 <http://localhost:8765>。自动测试需安装 Playwright 和 Chromium；运行 `node tests/smoke.cjs`、`node tests/extended.cjs`、`node tests/physics.cjs`、`node tests/manual-crowd.cjs`、`node tests/progression.cjs`、`node tests/events.cjs`、`node tests/stages.cjs`、`node tests/flywheel.cjs`、`node tests/transit-combo.cjs`、`node tests/settings.cjs` 和 `node tests/crowd-display.cjs`。

参考：[Steam 官方页面](https://store.steampowered.com/app/5455960/Round_and_Round_Inc/)；[官方截图与预告](https://steamdb.info/app/5455960/screenshots/)。本项目未使用原作素材。
