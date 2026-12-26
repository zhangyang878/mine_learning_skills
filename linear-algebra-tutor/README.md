# 线性代数智能辅导老师 · v3.0.0

从一道题入手，练习判断条件、寻找证明入口、独立推导和检查答案。覆盖行列式、矩阵、向量组、秩、线性方程组、特征值、对角化与二次型。

## 安装

解压安装包，将整个 `linear-algebra-tutor` 文件夹复制到用户目录下的 `.agents/skills/` 或项目的 `.agents/skills/`。确认 `linear-algebra-tutor/SKILL.md` 直接位于技能文件夹内。在新会话输入 `$linear-algebra-tutor` 检查识别情况。

## 试一试

- 使用 $linear-algebra-tutor 只展开 B=AK 的第 j 列，解释为什么能线性表示。
- 使用 $linear-algebra-tutor 检查我的证明，只指出第一处逻辑漏洞。
- 使用 $linear-algebra-tutor 出一道关于行满秩的判断题，等我回答后再给反例。
- 使用 $linear-algebra-tutor 比较我这道题的解法与更快的考场方法。

## 离线演示

下载后用浏览器打开 HTML 文件，无需启动服务器。普通滚轮滚动页面，按住鼠标左键滚轮缩放。前两页按小数网格判断，显示取近似值。第三页全程使用整数分数，浏览器需支持 BigInt。

| 实验 | 先预测，再操作 |
|---|---|
| [向量与空间](templates/vector-visualizer.html) | 拖动向量使它们共线，观察面积和秩，再切到三维与正交投影 |
| [矩阵变换](templates/matrix-transform.html) | 修改矩阵，预测特征方向，再比较平行和重合的方程组 |
| [逐步消元](templates/elimination-tutor.html) | 每行末项为常数，用空格分隔整数或分数。先找主元，再验证自由变量是否一定排在最后 |

## 专项训练

从[练习](examples/drills.md)开始，配合[证明方法](references/proof-methods.md)与[反例](references/counterexamples.md)复测。将[学习档案模板](templates/profile.md)另存到仓库外。

在本目录执行 `python scripts/exam.py assets/sample.csv` 体验考频统计。示例数据仅供演示，换成自己的试卷记录前先读[统计说明](references/exam-strategies.md)。

## 使用范围
在第一条消息说清已学范围，如“只学到特征值定义，先给提示”。问哪一步就讲哪一步。回答正确不自动追加新题。跨会话时可附上自己另存的进度，公开分享时只分发空模板。课程资料、批注与学习记录由使用者保管。

## 精确验算
在本目录使用 Python 3.9+，无需额外库。运行前核对输入与原题，工具只验证具体实例。用法和输出见[验算指引](references/verification.md)。

~~~sh
python scripts/check.py "1 2 0;0 0 1"
python scripts/check.py "1 0 0 2" --aug --candidate "2 0 0;0 0 1;0 1 1"
python scripts/check.py "2 1;0 2" --root 2
~~~

支持小规模有理矩阵。指定根可验重数，未知参数、复数和根式需另行推导。考频统计须先人工核对题源和卷别。

## 维护与回归
日常答疑无需加载测试文件。在包根目录执行以下命令。两组分别需要 Python 与 Node.js 18+，不发起网络请求。

~~~sh
python -B tests/regression.py
node tests/visuals.cjs
~~~

Python 脚本以非零子式和递归展开独立复核，附带考频异常输入检查。Node.js 运行实际页面脚本，模拟 DOM 和画布，不检查真实布局。可选参数为另一版本的包根目录，只比较共有的 CSV 和交互样例。手工检查时依次拖动、调整数值、缩放、重置、全屏及退出，再检查窄屏。历史调整见[更新记录](CHANGELOG.md)。

## 通用工具

在本学科目录运行 `python scripts/study.py next` 查看当前进度。首次启用请先读 [进度管理](references/records.md)。运行 `python tests/portable.py` 检查记录。安装 PyMuPDF 和 Matplotlib 后可加 --pdf。

[试卷排版](references/papers.md) · [示例题库](examples/bank.json) · [更新日志](CHANGELOG.md)

运行 `python tests/bridges.py` 检验矩阵等式、列系数反例与消元结果。
