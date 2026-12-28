# #00604 复验记录

2026-12-28 · Windows x64 10.0.26300 · Chrome 159.0.8154.113 · Edge 159.0.4402.78。测试入口是解压后的本地文件，路径中也测试了中文和空格。自测由浏览器自动化、独立数字对照和实际图像检查组成。

## 不装测试工具也能检查

1. 断网后用 Chrome 或 Edge 打开 `web/index.html`。看姓名和三项项目，点统计旁的圆形信息按钮。两个月份以斜线表示重叠，一格空档不计。
2. 点“数据”，展开 R3，按 EN，再点月亮。检查有 Junction simulator、Traffic model、Ferry demand calendar。R1 证据仍收起。用开发者工具响应式视口调至 390 × 844，检查表格和页脚。
3. 点 Print CV。选择另存为 PDF、A4、纵向、默认边距、默认缩放，关闭浏览器页眉页脚，取消后核对界面。再进入预览，另存本地，用搜索框检查指定短语。若系统默认选择打印机，先改到 PDF 目的地。
4. 恢复全部，展开三项，切换中英文分别预览。用 [验收表](rubric.md) 记录结果。

## 本次实测

| 范围 | 方法与结果 | 原始输出 |
|---|---|---|
| 输入与区间 | 独立 JSON 生成脚本与内嵌数据一致。16 组有确定答案的用例、43 个异常输入、2,000 组固定种子 Set 逐月对照均通过。另验证输入不被改写。 | [months.txt](evidence/months.txt) |
| 本地页面 | 两个已安装的浏览器在独立离线上下文内各测 11 个宽度，页面脚本或控制台错误为 0，非本地页面请求为 0。全部、数据、研究、交互分别为 3/15、2/10、2/12、2/10。Tab、空格、回车、触控模拟、隐藏后恢复、刷新复位均通过。 | [browser.txt](evidence/browser.txt) |
| 原生预览 | 通过页面按钮打开两个有界面的浏览器自带预览，确认 A4 和另存为 PDF 目的地，抓取纸面区域，点击取消。均收到 beforeprint 和 afterprint，前后英文、深色、Data、R3 与 R1、只展开 R3、2 项 10 个月相同。没有向实体打印机发送任务。 | [preview.txt](evidence/preview.txt) |
| 可检索正文 | 另用两浏览器的 PDF 打印接口生成 8 份留档样本。1440 与 390 起始视口的数据短版均用 PyMuPDF 与 pypdf 双重提取，含 Traffic model，无 Route design、R2 和收起证据。另测中英文全展开。每份均为 1 页，594.96 × 841.92 pt。 | [pdf.txt](evidence/pdf.txt) |
| 扩展打印 | 2 浏览器 × 2 语言 × (全部 8 种展开组合 + 3 个方向各 4 种) = 80 次。逐次切换明暗主题，每种组合测一个主题。逐份断言单页 A4、计数、所选标题、摘要、展开证据内容和文字边界。全部通过。中间 PDF 可重建，包内保留日志。 | [matrix.txt](evidence/matrix.txt) · [pdf.txt](evidence/pdf.txt) |

测试宽度为 320、375、390、600、601、768、900、901、1024、1280、1440 CSS px。600 及以下用桌面浏览器触控模拟，未声称真机测试。纸面截图来自原生预览，留档 PDF 来自另一次自动化打印。两类证据相互补充。没有通过图片伪造文字层。默认视图的插画与正文、窄屏数据表、两端原生预览和打印样本已目视核对。将八份文件用 Poppler 渲染后，按同一内容分组，两个浏览器的纸面图一致。原生窗口与文件选择器受系统设置影响，其他系统的字体和分页可有差异。

## 复验命令

网页零构建。下面仅供希望重跑自动化的评测者使用。工作目录为 `resume-00604/`，建议使用仓库副本。测试环境为 Node.js 22.22.2、playwright-core 1.66.1、Python 3.13.9、PyMuPDF 2.1 和 pypdf 6.19.0。依赖可提前安装在独立环境，浏览器需已有本地 Chrome 和 Edge。测试数据在本地，运行网页与安装测试工具分开进行。

```powershell
node qa/embed.cjs --check
node qa/months.test.cjs
# 仅在需要准备自动化依赖时运行下一组安装命令
npm install --no-save --no-package-lock --ignore-scripts playwright-core@1.66.1
python -m pip install PyMuPDF==2.1 pypdf==6.19.0
# 保留随包证据，将重跑结果写到同级临时目录
node qa/browser.cjs ../recheck
node qa/preview.cjs . ../recheck
node qa/matrix.cjs ../print-matrix
python qa/check_pdf.py ../recheck ../print-matrix
# 也可只检查随包的 8 个样本
python qa/check_pdf.py evidence
# 安装了 Poppler 时，可逐个将 PDF 渲染为 PNG
pdftoppm -singlefile -scale-to 820 -png evidence/edge-data.pdf ../recheck/edge-sheet
```

`qa/preview.cjs` 需要可显示窗口的 Windows 桌面，使用独立临时浏览器配置，定位的是这两个版本的打印控件。若浏览器更新改变原生组件，按本页手动步骤复核，不把脚本超时当成通过。运行界面测试不会读取用户浏览器历史。自动化不需要本题以外的服务、令牌或账号。

## 检查文件

[SHA256SUMS](SHA256SUMS) 路径相对仓库根，覆盖除自身以外的交付文件。用原 ZIP 解压件核对，避免 Git 自动转换行尾。也可以在仓库根目录执行以下命令。

```powershell
Get-Content resume-00604/SHA256SUMS | ForEach-Object {
    $expected, $file = $_ -split '  ', 2
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash -ne $expected) { throw $file }
}
```
