# 转转公司（HTML5）

一款受《Round and Round Inc.》启发的浏览器增量游戏。拖动旋转门画圈，或按住空格键，接待访客、赚取收入并购买升级；进度保存在当前浏览器。支持触屏、数字键 1–8 和暂停。

当前版本实现了手动与自动转门、访客队列、宣传、齿轮、门体、叶片、入场费、团体入场、甩飞计数和重新开业加成。游戏机制和数值为独立实现，并非原作的完整复刻；完整人群物理、多场景、合同、丰富的访客事件和原作的完整结局等内容尚未实现。

运行：在项目目录执行 `python3 -m http.server 8765`，打开 <http://localhost:8765>。自动测试需安装 Playwright 和 Chromium，依次运行 `node tests/smoke.cjs` 和 `node tests/extended.cjs`。

参考：[Steam 官方页面](https://store.steampowered.com/app/5455960/Round_and_Round_Inc/)；[官方截图与预告](https://steamdb.info/app/5455960/screenshots/)。本项目未使用原作素材。
