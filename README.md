# 同一份简历，给两种读者

**#00604 · Visual Coding · 在线简历 · 中等**

沈知遥是一位虚构的交互设计师。她的三个项目分别与路口、步行路线和渡口有关。读者可以选中一项技能，展开自己关心的设计证据，把眼前的简历打印成一页 A4。

[原始需求](resume-00604/brief.md)　[独立输入](resume-00604/input/README.md)　[参考成品入口](resume-00604/web/index.html)　[逐项验收表](resume-00604/rubric.md)

![桌面中文简历，个人概览与出行项目时间轴](resume-00604/evidence/chrome-1440-zh.png)

## 离线打开

1. 下载整个仓库的 ZIP 并完整解压。进入 `resume-00604/web/`，用 Chrome 或 Edge 双击打开 `index.html`。GitHub 文件页只显示源码。
2. 任选“数据”，展开 R3 后按 EN 和月亮图标。右侧只应保留 R3 与 R1，统计为 2 个项目、10 个月。点击合计旁的信息图标可核对月份。
3. 点 Print CV，选择另存为 PDF、纵向 A4、默认缩放、默认边距，关闭浏览器页眉和页脚。取消预览后可接着阅读，重新载入可恢复初始视图。

网页不需要编译、安装、账号或服务器。只要保留整个 `web/` 文件夹就能运行。若修改原始输入，可在 `resume-00604/` 下用 Node.js 执行 `node qa/embed.cjs` 再刷新。原包已包含生成的脚本。

## 核验与来源

- [英文筛选效果](resume-00604/evidence/edge-1440-data.png) · [390px 窄屏](resume-00604/evidence/chrome-390-data.png) · [可搜索的短版 PDF](resume-00604/evidence/edge-data.pdf)
- [复验命令和结果](resume-00604/VERIFY.md) · [逐文件来源与题源限制](resume-00604/SOURCES.md) · [训练、评测和改写授权](resume-00604/LICENSE.md) · [文件校验值](resume-00604/SHA256SUMS)

这是本次委托的 AI 辅助原创实例。履历及模拟数值完全虚构，没有收录真实求职者资料。原始需求和输入可单独发给作答者，参考成品、验收与测试资料可留作对照。
