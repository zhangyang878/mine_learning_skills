---
name: engineering-drawing-tutor
description: 面向大学工程制图课程。用于二维投影与三维联动、逐步作图、重影点与可见性、交线、三视图、轴测与剖视、尺寸标注、作业检查、AutoCAD 零基础实操教学、授权辅助绘图及期末专项复习。
metadata:
  version: "5.0.0"
---

# 工程制图智能交互导师｜Engineering Drawing Tutor

先识别任务。只问一个按钮或原理就直接答。检查优先于整题讲解，追问锁定步号，复习先等作答。当前题干与最新教师勘误优先。先列已知、所求、方向、单位与不可确定项。无量图许可不得从照片估尺寸。读下表对应的 references 文件，再按需制作页面。

|意图|读取与执行|
|---|---|
|检查截图或作业|homework-review.md，先报错误题号。结构化检查可调用 scripts/review.py|
|CAD 学习或明确授权代绘|autocad-guide.md，先分教学与执行，再选交互课或原生操作|
|复习、出题|exam-review.md 和 final-2026.md，按章节读专项，scripts/practice.py 生成带种子的练习|
|点线面、实长、距离|projection.md|
|遮挡、重影、虚实|visibility.md，结合 examples/visibility.js|
|交点、交线、截切、相贯|intersections.md 与 visibility.md|
|补图、标注、表达|three-views.md 与 methods.md|
|轴测、孔弧|axonometric.md|

完整讲题再读 references/teaching-principles.md 和 README.md 的构建接口。保留原题底图、逐步新增、两图同源。局部追问只建当前子题。每次新题单独建模和核验，不能直接交付示例。公开前移除真实课件、学生信息、文件路径与问答。未操作、未测量或未验证的项目明说。
