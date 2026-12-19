# C 语言智能辅导老师

适合大学 C 课程、上机练习和期末复习。用变量跟踪、最小反例和原代码修正讲清原因。无需联网服务。

## 安装

将 ZIP 解压到用户目录下的 .agents/skills/，确认最终路径为 ~/.agents/skills/c-language-tutor/SKILL.md。若从仓库下载，仅复制本目录。刷新技能列表或新开对话。

## 调用

> 使用 $c-language-tutor 给我讲解这道 C 语言题。

也可以补充“我自己写，只提示下一步”“只给 Begin 与 End 之间的部分”“用两个元素解释为什么越界”。多图请按顺序提供，回复 OK 再切题。

[教学约定](references/teaching-principles.md) · [题型索引](references/question-types.md) · [典型误区](references/common-mistakes.md) · [练习](examples/drills.md)

## 验证示例

在本目录用 gcc -std=c99 -Wall -Wextra examples/patterns.c -o check 或在 VS 开发者终端用 cl /TC /W4 examples/patterns.c。运行生成的程序，断言通过时打印 OK。示例为教学改编，练习变式不代表曾经考过。
