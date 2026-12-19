# 工程制图智能交互导师｜Engineering Drawing Tutor

[v5.0.0](CHANGELOG.md) · 面向大学工程制图课程。用于二维投影与三维联动、逐步作图、重影点与可见性、交线、三视图、轴测与剖视、尺寸标注、作业检查、AutoCAD 零基础实操教学、授权辅助绘图及期末专项复习。


在二维投影和可旋转的三维图之间对照同一个对象，逐步判断哪里应画实线、哪里应画虚线。适用于投影关系、实长、距离和可见性等问题。由支持 Skill 的助手读题并编写几何模型，Python 脚本负责生成单文件网页。

## 不安装也能试用

下载仓库，在本目录打开终端。使用 Python 3.9 或更高版本，仅需标准库。

```sh
python scripts/build.py examples/visibility.js lesson.html
```

如系统提供的命令是 python3 或 py，请替换命令开头的 python。输出文件同名时会被覆盖，请选择新文件名。用启用 JavaScript 的现代浏览器打开 lesson.html，之后可离线使用。只构建可信的模型，模型中的 JavaScript 会在打开页面时运行。

1. 收起第一步看原始投影。正视图中板内一段留白，俯视图下方靠前。展开后先确定两条边界。
2. 在图上方作答、前进或回退。选择点线可联动高亮。第四步先判断谁在前，第五步只给板内一段补虚线。
3. 切换三维正视和俯视，再拖动旋转。正视时线段中部被挡，俯视时板与线段分离。二维作图不随观察角改变。
4. 普通滚轮滚页。图内按住左键滚轮缩放，左拖二维图平移、三维图旋转。右上角切换整页全屏，Esc 退出。
5. 点「这一步没懂／我要提问」，输入疑问，再点「进入局部讲解」。可单独回看条件、作图和依据。返回恢复原作答、视角和选择。需要针对新问题讲解时，先检查复制的上下文，再自行发给助手。页面不会自动发送内容，普通投影页刷新会清空临时状态。

## 安装与调用

将整个 engineering-drawing-tutor 目录复制到支持本地 Skills 的客户端技能目录。以 Codex 为例，可放在用户主目录下的 `.agents/skills/engineering-drawing-tutor/`，确认其下直接包含 SKILL.md。已有同名技能时先备份和比较版本。重新打开客户端，检查技能列表。仅下载或在 GitHub 查看不会自动安装。

附上有权使用的题图或文字条件，输入：

> 使用 $engineering-drawing-tutor 给我讲解这道工程制图题

例如继续追问「为什么一个重影点的比较能决定整段？请单独演示前后次序可能改变的位置。」

## 文件和限制

- [SKILL.md](SKILL.md) 定义读题、建模、分步讲解和验收规则。[界面配置](agents/openai.yaml) 提供名称与调用提示。
- [页面模板](assets/template.html) 实现 SVG 绘图、相机和交互。[构建脚本](scripts/build.py) 将模型嵌入模板。[原创示例](examples/visibility.js) 展示模型接口。另做新题时新建模型文件，替换构建命令中的输入路径。
- 未标尺寸只作示意。需逐一核对题图条件和投影方向，脚本不识图、不自动求解，也不验证几何推导。
- 遮挡计算使用正交投影与有序凸多边形。凹面需先剖分，曲面需另外建模。示例的竖板为零厚度，未启用投影面开关。
- 全屏和剪贴板可能受嵌入环境限制，可独立打开网页或手动复制。局部视图提供预写讲解，宿主侧边栏能力取决于客户端。

### 相对 v3 的变化

增加独立局部讲解和返回恢复，合并相邻遮挡区间，改用左键指针捕获判断滚轮缩放。保留逐步绘制和默认展开。

尚未指定开源许可证。

## 2026 课程复习

- [六章考点与考场检查](references/final-2026.md)
- [九类作图方法与常见误判](references/methods.md)

示例演示逐步卷面自查。模型可选用字符串数组 examChecks，与 lessons 一一对应。旧模型不提供此数组时隐藏自查栏。作图依据按题目和课程要求核对，题目明确允许量图时才从原页取值。

## 离线演示

![作业三第 3 题 · 圆弧凸台完成图](assets/views.png)

![实验四 · 左视图后叉内壁教学](assets/lab.png)

上图展示作业三第 3 题第 13 步（已知视图经重绘）和实验四第 81 步（标题栏已脱敏）。截图取自课程页面，下方构建命令使用独立练习数据。下载后在本目录执行，HTML 直接用浏览器打开。原题切换、前后步骤与局部放大都在同一页。

```sh
python scripts/build.py examples/planes.js planes.html
python scripts/build.py examples/views.js views.html
python scripts/build.py examples/ellipse.js ellipse.html
python scripts/build.py --cad examples/cad.js cad.html
python scripts/practice.py --chapter 2 --seed 12
python scripts/smoke.py
```

最后一条检查离线构建、错题排序及练习生成。可另用 Node 运行 
ode scripts/geometry-test.cjs`。训练省略 --chapter 时逐章练习，换种子可更换数据。由助手根据具体错因设计进一步变式。

## 怎样提问

- 使用 $engineering-drawing-tutor 带我在英文 AutoCAD 里把选中的整图右移 10 mm。每次只示范一个操作，等我自己做。
- 使用 $engineering-drawing-tutor 检查这几张作业，先列错题号，只说错处及改法。
- 使用 $engineering-drawing-tutor 从主俯视图补左视图，先演示 45° 线从哪里起。
- 使用 $engineering-drawing-tutor 给我出一道重影点变式，等我作答再给第一层提示。
- 使用 $engineering-drawing-tutor 只放大当前孔心和厚度方向，讲清前后端面如何平移。
- 使用 $engineering-drawing-tutor 按这份实验说明直接协助绘图，先备份当前未保存的内容。需要可用的本机 CAD 和操作权限。

## 开发新题

- [教学约定与模型接口](references/teaching-principles.md) 说明 paint、paintLayers 和 spatialEdge。投影模型可声明 `const gates=[3]` 让第 4 步答后揭示。局部模式可从提问框进入，先选点线再聚焦。未提供题目专属模型时不要假装已识图。
- [几何库](assets/geometry.js) 由构建器注入。EDT.views、iso、oblique 采用左、前、上为正的课程坐标。旧示例的自由相机用向右增加的横坐标，转换时注意符号。EDT.meet 接受按周界排序、前三点不共线的两个凸面，返回平行、共面、无交、点或线段。EDT.arc 用两个正交单位向量采样圆弧，曲面遮挡需另建深度模型。
- [CAD 模板](templates/autocad-tutor.html) 使用 [示例数据](examples/cad.js) 的 course 对象。每题独用 id，scale 为每毫米的画布单位，initial 为初始图元列表，reference 为原题摘要。steps 每步只给一个动作，含 title、goal、why、mouse、input、keys、result、error、prompt、layer、at。可用 snap、click、select 提示捕捉与选区。add 指定 key、起点 a、终点 b 或半径 r 或 arc 数组（半径、起止角度，逆时针）。同键替换，from 和 to 为平移前两端点。remove 删除指定键。按版本和语言核对提示后编写，示例为离线模拟，不能控制真实软件。
- [CAD 操作卡](references/autocad-guide.md) · [投影](references/projection.md) · [可见性](references/visibility.md) · [交线](references/intersections.md) · [补图与表达](references/three-views.md) · [轴测](references/axonometric.md) · [作业检查](references/homework-review.md) · [复习](references/exam-review.md)
- 浏览器本地存储可用时 CAD 页只记步号。截图用本地临时预览，需自行向聊天附图。离线页面不含 AI、DWG 解析器或自动批改器。全屏、复制和本地存储受浏览器策略影响。交付前另检原题、线型、退回与视图对应。

