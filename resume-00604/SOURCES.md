# #00604 来源与使用边界

本题由本次网页题制作委托产生，按实际前端流程用 AI 辅助设计、撰写、编码和复验。两轮需求是任务作者为该情境编写的模拟原始需求。人名、人物、院校、项目、邮箱及模拟表格都是合成内容，未转录求职者材料、真实生产数据、历史客户验收或聊天。没有把示例经历当作承接方业绩或专业资质。

**题源限制**　可核查的是本次委托与交付物，不主张有另一份真实招聘委托、历史项目凭据或外部从业者背书。若数据集另行限定必须有真实求职档案、从业资格证明或全人工创作，应按本题上述来源单独判断。题号和场景用于识别任务，没有随包转授平台原文或无关资料。

**使用授权**　[本题授权](LICENSE.md)明确覆盖 AI 训练、评测和改写加工。下表的“本题”适用该授权，MIT 材料保留上游声明。截图和 PDF 仅呈现本题页面与纸面内容，测试工具仅用于生成或验证结果。

## 开源参考与具体改动

- 参考 [JSON Resume schema 的固定版本](https://github.com/jsonresume/resume-schema/blob/b25e3f4bbafd349c2c5bbaa62602c03c228762db/schema.json) 按 basics、education、skills 和 projects 组织简历的做法。为中英双语、月份闭区间与证据表设计了独立字段，未取用示例人物、范例履历或校验器，未宣称直接兼容该标准。附 [上游 MIT 声明](licenses/JSON-Resume-MIT.md)。
- 从 [Paper CSS 固定版本](https://github.com/cognitom/paper-css/blob/c69fbe2d687c328345774fb81b5e81d40ea7ad47/paper.css) 的 A4 纸张容器起步。改用每页页边距、自动高度和可流动内容，取消固定纸高、溢出裁剪与强制末页换页。新增针对筛选与证据的排版、白底打印和标题防孤行。附 [上游 MIT 声明](licenses/Paper-CSS-MIT.txt)。
- 插画、头像、标识和功能图标在本次制作中用 SVG 路径和基本几何图形绘制。没有远程图片、字体包、图标库、第三方分析或外部数据请求。字体使用系统回退栈。工具名称仅描述虚构候选人的工具清单。
- 交付前将 web/ 的 12 个文件与交付方本地可用的 49 个同类网页文件作只读对照。SHA-256 完全相同的配对数为 0，按连续十个词元集合比较的最高 Jaccard 相似度约 0.086。此结果仅限该集合，无全网唯一性承诺。题目独立性还可通过项目交叠、双语证据和打印排除项核实。未附其他项目内容。

## 文件索引

路径相对仓库根。文件校验值另见 [SHA256SUMS](SHA256SUMS)。

| 文件 | 来源与生成方式 | 适用许可 |
|---|---|---|
| `.gitattributes` | 本题仓库规则，保留文件字节并标识 PDF 和 PNG 为二进制 | 本题 |
| `README.md` | 本次编写的仓库入口和使用说明 | 本题 |
| `resume-00604/LICENSE.md` | 本次交付的训练、评测和加工授权 | 本题 |
| `resume-00604/SHA256SUMS` | 交付文件字节的 SHA-256 清单，自身除外 | 本题 |
| `resume-00604/SOURCES.md` | 本次来源说明及按实际文件枚举的索引 | 本题 |
| `resume-00604/VERIFY.md` | 本次复验方法、环境和记录解释 | 本题 |
| `resume-00604/brief.md` | 本次编写的候选人和招聘方两轮模拟委托 | 本题 |
| `resume-00604/evidence/browser.txt` | qa/browser.cjs 原始标准输出 | 本题 |
| `resume-00604/evidence/chrome-1440-data.png` | Chrome 实测，英文深色筛选截图 | 本题 |
| `resume-00604/evidence/chrome-1440-months.png` | Chrome 实测，月份解释截图 | 本题 |
| `resume-00604/evidence/chrome-1440-zh.png` | Chrome 实测，默认中文桌面截图 | 本题 |
| `resume-00604/evidence/chrome-390-data.png` | Chrome 实测，英文深色 390px 截图 | 本题 |
| `resume-00604/evidence/chrome-390-zh.png` | Chrome 实测，中文 390px 截图 | 本题 |
| `resume-00604/evidence/chrome-all-en.pdf` | Chrome 实测，英文全展开打印接口输出 | 本题 |
| `resume-00604/evidence/chrome-all-zh.pdf` | Chrome 实测，中文全展开打印接口输出 | 本题 |
| `resume-00604/evidence/chrome-cancel.png` | Chrome 实测，取消原生预览后的页面截图 | 本题 |
| `resume-00604/evidence/chrome-data.pdf` | Chrome 实测，桌面筛选状态打印接口输出 | 本题 |
| `resume-00604/evidence/chrome-narrow.pdf` | Chrome 实测，窄屏起始状态打印接口输出 | 本题 |
| `resume-00604/evidence/chrome-native.png` | Chrome 实测，原生预览纸面区域截图 | 本题 |
| `resume-00604/evidence/edge-1440-data.png` | Edge 实测，英文深色筛选截图 | 本题 |
| `resume-00604/evidence/edge-1440-months.png` | Edge 实测，月份解释截图 | 本题 |
| `resume-00604/evidence/edge-1440-zh.png` | Edge 实测，默认中文桌面截图 | 本题 |
| `resume-00604/evidence/edge-390-data.png` | Edge 实测，英文深色 390px 截图 | 本题 |
| `resume-00604/evidence/edge-390-zh.png` | Edge 实测，中文 390px 截图 | 本题 |
| `resume-00604/evidence/edge-all-en.pdf` | Edge 实测，英文全展开打印接口输出 | 本题 |
| `resume-00604/evidence/edge-all-zh.pdf` | Edge 实测，中文全展开打印接口输出 | 本题 |
| `resume-00604/evidence/edge-cancel.png` | Edge 实测，取消原生预览后的页面截图 | 本题 |
| `resume-00604/evidence/edge-data.pdf` | Edge 实测，桌面筛选状态打印接口输出 | 本题 |
| `resume-00604/evidence/edge-narrow.pdf` | Edge 实测，窄屏起始状态打印接口输出 | 本题 |
| `resume-00604/evidence/edge-native.png` | Edge 实测，原生预览纸面区域截图 | 本题 |
| `resume-00604/evidence/matrix.txt` | qa/matrix.cjs 原始标准输出 | 本题 |
| `resume-00604/evidence/months.txt` | qa/months.test.cjs 原始标准输出 | 本题 |
| `resume-00604/evidence/pdf.txt` | qa/check_pdf.py 原始标准输出 | 本题 |
| `resume-00604/evidence/preview.txt` | qa/preview.cjs 原始标准输出 | 本题 |
| `resume-00604/input/README.md` | 本次数据字典、标签关系与独立计算示例 | 本题 |
| `resume-00604/input/resume.json` | 本次合成的双语履历、数值和样例，分段参考 JSON Resume | 本题 |
| `resume-00604/licenses/JSON-Resume-MIT.md` | 上文 JSON Resume 固定版本的 LICENSE.md 原件 | 上游 MIT |
| `resume-00604/licenses/Paper-CSS-MIT.txt` | 上文 Paper CSS 固定版本的 LICENSE 原件 | 上游 MIT |
| `resume-00604/qa/browser.cjs` | 本次编写的本地双浏览器交互与打印样本测试 | 本题 |
| `resume-00604/qa/check_pdf.py` | 本次编写的正文与边界验证程序 | 本题 |
| `resume-00604/qa/embed.cjs` | 本次编写的输入嵌入与一致性检查 | 本题 |
| `resume-00604/qa/matrix.cjs` | 本次编写的多状态打印样本生成器 | 本题 |
| `resume-00604/qa/months.test.cjs` | 本次编写的单元用例及固定种子对照 | 本题 |
| `resume-00604/qa/preview.cjs` | 本次编写的原生预览和取消状态复验 | 本题 |
| `resume-00604/rubric.md` | 按 A1–B4 编写的逐项是非表 | 本题 |
| `resume-00604/web/app.js` | 本次编写的双语界面、筛选、证据与月份展示逻辑 | 本题 |
| `resume-00604/web/art/R1.svg` | 本次绘制的渡船和客流曲线 | 本题 |
| `resume-00604/web/art/R2.svg` | 本次绘制的折页地图、路线与指针 | 本题 |
| `resume-00604/web/art/R3.svg` | 本次绘制的等角路口、车辆和信号灯 | 本题 |
| `resume-00604/web/art/mark.svg` | 本次路径绘制的纸飞机标识 | 本题 |
| `resume-00604/web/art/portrait.svg` | 本次绘制的虚构头像，无照片来源 | 本题 |
| `resume-00604/web/art/skyline.svg` | 本次绘制的桥梁、城市和航线 | 本题 |
| `resume-00604/web/content.js` | qa/embed.cjs 从独立输入确定性生成的离线副本 | 本题 |
| `resume-00604/web/index.html` | 本题页面结构和内联 SVG 功能图标 | 本题 |
| `resume-00604/web/months.js` | 本次编写的区间排序与去重算法 | 本题 |
| `resume-00604/web/print.css` | 基于 Paper CSS A4 容器改写，另加本题打印规则 | 本题 + Paper CSS MIT |
| `resume-00604/web/screen.css` | 本题响应式布局、焦点、配色和主题 | 本题 |
