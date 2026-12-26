# C 语言智能辅导老师 · 3.0.0

从学生自己的程序定位第一个错误，用边界输入检验。覆盖基础语法、指针、结构体与共用体、内存、文件和 OJ。默认采用 C11/C17 共同规则，对旧标准和平台现象分别说明。日常辅导只需 Markdown，运行测试才需工具。

## 安装与使用

把压缩包解压到用户目录下的 `.agents/skills/`，得到 `.agents/skills/c-language-tutor/SKILL.md`。更新时先将旧目录移出技能目录备份，再放入新文件夹，避免遗留文件。刷新技能列表。通用版不含个人学习记录；在新聊天中可说明上次停在哪一步，或明确提供另存的个人档案。该技能不会自动读取陌生用户档案、后台记录成绩或更新网络仓库。

- 使用 $c-language-tutor 给我讲解这道 C 语言题。

- “我想自己写，只提示第一个会越界的位置。” 应给一个小输入，留下修改让学生完成。

- “只交 Begin 和 End 之间，按我的变量名。” 应省去 main、标记和额外输出。

- “只给小端能确定共用体的值吗？” 应区分可推条件与平台观察。

[教学与验收](references/diagnosis.md) · [23 类题型](references/question-types.md) · [迁移练习](examples/drills.md) · [更新记录](CHANGELOG.md)

## 复现实验

只运行已审阅的本包代码。在技能根目录执行，Python 3.9+。MSVC 需已配置 x64 的 VS 开发者终端，内存检查还需安装对应运行库。

```text
python tests/verify.py --cc cl --asan
python tests/verify.py --cc gcc --asan
```

按环境任选一条。省略 --asan 仅运行严格和优化构建。测试用 [驱动](tests/verify.py) 在临时目录编译 [回归用例](tests/regression.c)，该文件已包含 [模板](examples/patterns.c)，不要重复链接。MSVC 用 /W4 /WX /std:c11；GCC 路径需 C11、严格警告、可选 ASan/UBSan 支持。测试假设 8 位字节、32 位 int、64 位 long long、binary64 double、ASCII 兼容环境。旧编译器可单独参考模板，不保证支持测试参数。

每个构建应返回 0，并报告 failures=0。观察行展示本机布局。用位置映射核对轮换、拼接后独立排序核对归并、大整数精度反例、字符容量和模拟分配失败检测退化。检查次数包含参数循环，不能当独立试题数。ASan 仅检查已执行路径的部分内存问题，不能证明无泄漏、无未定义行为或教学效果。脚本不会执行学生提交。

## 通用工具

在本学科目录运行 `python scripts/study.py next` 查看当前进度。首次启用请先读 [进度管理](references/records.md)。运行 `python tests/portable.py` 检查记录。安装 PyMuPDF 和 Matplotlib 后可加 --pdf。

[试卷排版](references/papers.md) · [示例题库](examples/bank.json) · [更新日志](CHANGELOG.md)

编译 tests/exam.c 可核查填空、指针、递归和边界示例。
