# 工程制图智能交互导师｜Engineering Drawing Tutor

[7.0.0](CHANGELOG.md) · 面向大学工程制图。把同一个空间点投到不同视图，逐笔演示从题图到结果的过程。支持局部答疑、重影与虚实、交线、补视图、轴测孔弧、AutoCAD 入门、作业纠错和期末迁移训练。

## 安装

把压缩包解压到用户主目录下的 `.agents/skills/`。旧版先移到技能目录外备份。核对 `.agents/skills/engineering-drawing-tutor/SKILL.md` 只有一层同名目录。重新打开客户端或新会话，在技能列表确认版本。若同名项目版本仍存在，核对当前工作目录实际加载的文件。

> 使用 $engineering-drawing-tutor 给我讲解这道工程制图题，先看原题，再演示第一笔。

## 怎样提问

- 使用 $engineering-drawing-tutor 带我在英文 AutoCAD 里把选中的整图右移 10 mm。每次只示范一个操作，等我自己做。
- 使用 $engineering-drawing-tutor 检查这几张作业，先列错题号，只说错处及改法。
- 使用 $engineering-drawing-tutor 从主俯视图补左视图，先演示 45° 线从哪里起。
- 使用 $engineering-drawing-tutor 给我出一道重影点变式，等我作答再给第一层提示。
- 使用 $engineering-drawing-tutor 只放大当前孔心和厚度方向，讲清前后端面如何平移。
- 使用 $engineering-drawing-tutor 按这份实验说明直接协助绘图，先备份当前未保存的内容。需要可用的本机 CAD 和操作权限。

## 独立试用

在本目录打开终端。Python 3.9+，只需标准库。生成的 HTML 在启用 JavaScript 的现代浏览器中离线运行。只使用可信的模型。已存在的生成页需换名，确认可覆盖后才使用 --force。

```sh
python scripts/build.py examples/visibility.js visibility.html
python scripts/build.py examples/piercing.js piercing.html
python scripts/build.py examples/planes.js planes.html
python scripts/build.py examples/views.js views.html
python scripts/build.py examples/ellipse.js ellipse.html
python scripts/build.py --cad examples/cad.js cad.html
```

先做 visibility，再做 piercing。同样是主视重影，试着找出为何第二题需要换一个样点。选择图上对象可跨图高亮。点“仅看原题”核对初态。初次显示原题，进入作图时展开本步，独立判断步先作答。点“这一步没懂”进入局部讲解，返回时保留作图、选择和视角。页面只提供预写内容，可复制疑问回到聊天。普通页面刷新后重来，CAD 演示仅在浏览器允许本地存储时记住步号。

拖动平移二维图或旋转空间图。普通滚轮滚页，按住左键配合滚轮缩放，适应画面恢复视图。全屏只作用于学习页，Esc 退出。若嵌入环境限制全屏或复制，独立打开 HTML 或手动复制。

## 历史页面展示




## 复习与自检

```sh
python scripts/practice.py --chapter 2 --seed 12
python scripts/practice.py --chapter 2 --seed 12 --variant
python scripts/scale.py --actual 36 --measured 72 --factor 0.5 --ratio 1 1
python scripts/smoke.py
node scripts/geometry-test.cjs
```

练习可选第 1 至 6 章，省略章号依次练习。输入 a 直接核对，s 跳过，回车逐级提示。脚本不判自由文本。比例工具只对提供的实测数据做算术核查。检查记录格式见[作业检查](references/homework-review.md)。

Python 测试检查六页构建、链接、练习、输出保护、检查顺序及打印比例。几何测试需 Node 18+，包括 120 条新线段的独立深度核验。浏览器回归需 Node 22+ 和本机 Chromium 或 Edge。先在同一目录生成以上六个指定文件名的页面，再运行下方命令，将最后一项替换为浏览器可执行文件路径。只对可信页面运行，测试使用独立临时配置。

```sh
node scripts/browser-test.cjs . "BROWSER_EXECUTABLE"
```

## 维护与适用范围

- [入口](SKILL.md) 按意图加载[投影](references/projection.md)、[可见性](references/visibility.md)、[求交](references/intersections.md)、[三视图与剖视](references/three-views.md)、[轴测](references/axonometric.md)、[诊断与标注](references/methods.md)、[CAD 操作卡](references/autocad-guide.md)或[复习](references/exam-review.md)。[六章清单](references/final-2026.md)需与当前范围核对。
- [新题接口](references/teaching-principles.md)说明[投影模板](assets/template.html)、[几何库](assets/geometry.js)与[构建器](scripts/build.py)。用本题的约束建模，保留已知线型和缺口。二维坐标按同单位换算，空间相机只负责观察。模型示例见[穿板线](examples/piercing.js)和[补左视](examples/views.js)。
- [CAD 模板](templates/autocad-tutor.html)采用[逐步操作模型](examples/cad.js)。实机操作需要明确授权、兼容软件和文件权限。离线页不操作 CAD，不发送截图，不解析 DWG。
- 无通用识图或任意实体自动求解功能。动态遮挡面限于有序凸平面片。凹面与孔要剖分，曲面另建深度模型。两视图不唯一时保留候选。检查用户照片要区分透视、定位、线型和独立尺寸，不借用旧题容差。

沿用既有许可状态，未另行授予开源许可证。

## 通用工具

在本学科目录运行 `python scripts/study.py next` 查看当前进度。首次启用请先读 [进度管理](references/records.md)。运行 `python tests/portable.py` 检查记录。安装 PyMuPDF 和 Matplotlib 后可加 --pdf。

[试卷排版](references/papers.md) · [示例题库](examples/bank.json) · [更新日志](CHANGELOG.md)
