# 线性代数智能辅导老师 · v1.0.0

从一道题入手，练习判断条件、寻找证明入口、独立推导和检查答案。覆盖行列式、矩阵、向量组、秩、线性方程组、特征值、对角化与二次型。

## 安装

下载仓库并解压，将整个 `linear-algebra-tutor` 文件夹复制到用户目录下的 `.agents/skills/` 或项目的 `.agents/skills/`。确认 `linear-algebra-tutor/SKILL.md` 直接位于技能文件夹内。重新打开 Codex，在新会话输入 `$linear-algebra-tutor` 检查识别情况。

## 试一试

- 使用 $linear-algebra-tutor 只展开 B=AK 的第 j 列，解释为什么能线性表示。
- 使用 $linear-algebra-tutor 检查我的证明，只指出第一处逻辑漏洞。
- 使用 $linear-algebra-tutor 出一道关于行满秩的判断题，等我回答后再给反例。
- 使用 $linear-algebra-tutor 比较我这道题的解法与更快的考场方法。

## 离线演示

下载后用浏览器打开 HTML 文件，无需启动服务器。普通滚轮滚动页面，按住鼠标左键滚轮缩放。数值显示采用近似计算，证明与临界情况请用精确运算核对。

| 实验 | 先预测，再操作 |
|---|---|
| [向量与空间](templates/vector-visualizer.html) | 拖动向量使它们共线，观察面积和秩，再切到三维与正交投影 |
| [矩阵变换](templates/matrix-transform.html) | 修改矩阵，预测特征方向，再比较平行和重合的方程组 |
| [逐步消元](templates/elimination-tutor.html) | 每行末项为常数，用空格分隔整数。先找主元，再验证自由变量是否一定排在最后 |

## 专项训练

从[练习](examples/drills.md)开始，配合[证明方法](references/proof-methods.md)与[反例](references/counterexamples.md)复测。将[学习档案模板](templates/profile.md)另存到仓库外。

在本目录执行 `python scripts/exam.py assets/sample.csv` 体验考频统计。示例数据仅供演示，换成自己的试卷记录前先读[统计说明](references/exam-strategies.md)。
