# 四科学习助手

四个可以单独安装的中文学习技能。先让学习者独立尝试，沿原思路找出第一处问题，再按条件比较更省时的解法。每科都有自己的练习、可选本地进度库和 A4 组卷工具。

| 学科 | 版本 | 适用场景 |
|---|---|---|
| [线性代数](linear-algebra-tutor/README.md) | 3.0.0 | 从列关系推到秩与方程，辨析充分必要条件，写规范证明和考场短证 |
| [工程制图](engineering-drawing-tutor/README.md) | 7.0.0 | 用同一空间模型联动正投影和立体图，逐笔补图，练习遮挡及 CAD 操作 |
| [C 语言](c-language-tutor/README.md) | 3.0.0 | 追踪数组、指针、递归和内存，按允许改动区域修复程序，整理考试截图 |
| [高等数学](calculus-tutor/README.md) | 1.0.0 | 核对极限与中值定理条件，训练构造函数、积分证明及独立识别考点 |

## 安装与更新

下载仓库并解压。Windows 使用 Python 3.9 或更高版本，双击 `Install.bat`，或在仓库目录运行 `python install.py`。仅更新一个学科可运行 `python install.py calculus-tutor`。安装器只识别表中四个名称，安装到用户主目录下的 `.agents/skills/`。不联网，不改其他技能。若没有 Python，可以备份旧版后手动放入一个完整技能目录，检查其中直接包含 SKILL.md。

安装器先校验暂存内容，再分学科保留旧目录。一般备份在 `.agents/study-backups/`。检测到匹配的 Windows SkillManager 配置时，先关闭监听，再安装。安装器沿用该管理器的 backups 和 installed 目录，保留保护项与自定义文件，在原技能名单追加缺少的名称。控制文件的副本位于备份下 install 的对应批次。遇到已登记文件的手工改动会停止。手动恢复先将当前技能副本移出，取回同批次原目录与对应清单。没有旧清单的，移出新清单。若使用管理器收件箱，只投递各学科目录，切勿投递带批处理的整合包。

## 怎样开始

刷新技能列表或新开会话。入口描述用于帮助客户端选择，实际匹配还取决于加载目录、客户端和学科语境。出现重名时先核对实际入口。可以明确调用。

- 使用 $linear-algebra-tutor 给我讲解这道线性代数题。我先写证明，你只指出第一处不成立的推断。
- 使用 $engineering-drawing-tutor 给我讲解这道工程制图题。先保留题图，让我自己判虚实，再逐笔画。
- 使用 $c-language-tutor 给我讲解这道C 语言题。只改允许的两行，给一个能暴露问题的输入。
- 使用 $calculus-tutor 给我讲解这道高等数学题。先让我独立想，不要先说用什么定理。

首次练习只需入口和当前模块。每科目录包含 SKILL.md、agents/openai.yaml、references、scripts、examples 与 tests。可视化资源随相应学科分发。公共脚本以相同副本随每个技能安装，无需上级目录。维护时在仓库根运行 `python verify_release.py`，核对四份公共文件一致。

## 可选的本地记录

进入对应技能目录，运行 `python scripts/study.py init`。在返回目录的 profile.md 设置教材、评分规则与考试范围。根目录默认在用户主目录的 Documents/StudyData，支持 STUDY_DATA_HOME 及显式 --home。选择记录后，重要批改应写增量事件，继续时用 `python scripts/study.py next` 恢复。使用同一目录、已获读写许可且当前会话加载技能，才能跨聊天恢复。没有后台监听、云同步和自动提醒。详细格式见任一学科的 [记录指南](calculus-tutor/references/records.md)。

数据和备份为本地明文，可能含题面与作答。始终放在源码目录外。不要提交私人档案、真实试卷、教师课件、日志或导出文件。只读环境提供待写入的增量，无法写入时不能报告已保存。项目已有指定进度源时沿用它。

## 试卷与测试

在一个学科目录运行以下命令。Python 标准库足以运行进度工具。生成试卷才需后两项依赖。

```text
python tests/portable.py
python -m pip install pymupdf matplotlib
python tests/portable.py --pdf
python scripts/paper.py examples/bank.json output
```

[组卷说明](calculus-tutor/references/papers.md) 覆盖原题净版、错题、模拟、薄弱点、专项、原题与变式、题答整理、指定题号。教材核实、题图转录和答案正确性需要人工或助手复核。离线页面可以复制提问上下文，不会自动发送。浏览器、编译器、CAD 及具体课程要求见各学科说明。

[版本变化](CHANGELOG.md) · 关键词 `agent-skills` `education` `linear-algebra` `engineering-drawing` `c-language` `calculus`

## 许可

尚未指定开源许可证。公开可见不代表已授予通用的再分发或改编许可。
