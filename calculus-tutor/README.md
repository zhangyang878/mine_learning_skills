# 高等数学辅导 · 1.0.0

用于大学微积分的逐题训练、证明题突破口、作业批改、错题复盘和跨卷组卷。

## 安装

将完整 calculus-tutor 目录放入用户主目录下的 .agents/skills。无需安装其他学科。输入“使用 $calculus-tutor 给我讲解这道高等数学题”。只想练习时加上“先让我做，不要透露考点”。

## 配置教材

如需跟踪进度，先运行 `python scripts/study.py init`，在返回的私人目录填写 profile.md。例如写明书名、作者、版本、考到哪一章、哪些方法必须使用、解答题用其他方法是否计训练错误。未配置时不会设定个人教材。老师范围和方法依据缺失时标为待核。

## 资料

[知识与条件](references/map.md)　[证明与辅助函数](references/proof.md)　[跨卷训练](references/review.md)　[练习](examples/drills.md)　[更新](CHANGELOG.md)

运行 `python tests/calculus.py` 核对解析恒等式与反例。数值测试只验证示例，普遍结论需要证明。

## 通用工具

在本学科目录运行 `python scripts/study.py next` 查看当前进度。首次启用请先读 [进度管理](references/records.md)。运行 `python tests/portable.py` 检查记录。安装 PyMuPDF 和 Matplotlib 后可加 --pdf。

[试卷排版](references/papers.md) · [示例题库](examples/bank.json) · [更新日志](CHANGELOG.md)
