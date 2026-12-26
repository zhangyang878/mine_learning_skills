// Original task. Coordinates in mm in an existing blank metric model.
const A=[-30,0],B=[10,0],D=[-20,0],E=[20,0]
const course={id:'line-move-v5',title:'第一条直线 · 再向右移动 10 mm',scale:6,reference:'原题 · 从 (−30,0) 向右画 40 mm 的线，再整体向右移 10 mm。',commands:'LINE 直线 · MOVE 移动 · DIST 量距 · U 撤销 · ESC 取消。使用空白毫米图的模型空间，世界坐标，动态输入关闭。每次只复制本步输入。',steps:[]}
function action(title,why,mouse,input,keys,result,at,extra={}){
 course.steps.push({title,goal:title,why,mouse,input,keys,result,at,prompt:result,layer:'0 · 连续线',error:'先核对命令提示。输错未确认可退格；已确认先 Esc，确有错误图元再撤销。',...extra})
}
const wait='暂不回车',enter='按一次 Enter',none='指针留在绘图区，不点击'
action('认识空白模型','先辨认绘图区与命令行','左击模型选项卡，找到底部命令输入区','','空闲时按 Esc 清除残留选择','空白毫米模板，当前图层 0。先确认单位和世界坐标。',[0,0],{error:'有其他内容请先另开空白公制图。若光标按格跳，检查 F9。'})
action('检查输入模式','保证坐标按绝对值解释','查看状态栏动态输入图标的悬停提示','','仅当启用时按 F12 关闭','动态输入关，命令行可用。图中浮签仅为教学提示。',[0,0])
action('输入直线命令','L 是 LINE 的常用别名',none,'_LINE',wait,'看到 _LINE 待执行',[0,0])
action('启动直线','让软件等待第一点',none,'',enter,'指定第一点',[0,0])
action('输入起点','左侧取负 x',none,'-30,0',wait,'核对英文逗号',A)
action('确认起点','固定第一端',none,'',enter,'指定下一点',A,{snap:'起点'})
action('指向右侧','先辨认正 x 方向','向右移，不点击','',wait,'只出现预览橡皮线',B,{preview:true})
action('输入相对位移','@ 表示从刚才的点出发',none,'@40,0',wait,'水平增加 40，竖直不变',B,{preview:true})
action('画出直线','终点为 (10,0)',none,'',enter,'出现长 40 的线，仍等待下一点',B,{add:{key:'L',a:A,b:B}})
action('结束连续绘制','不再增加线段',none,'','按 Esc','保留一条直线',B)
action('输入移动命令','MOVE 改位置并保留长度',none,'_MOVE',wait,'等待执行',B)
action('进入选择','确认命令',none,'',enter,'选择对象',B)
action('确定选框第一角','从左向右只选完全包含的对象','左击线左上方空白处','',wait,'指定对角点',[-36,9],{click:true})
action('框住全线','避免误选图框','向右下移动，左击空白处','',wait,'找到 1 个对象',[17,-9],{select:[[-36,9],[17,-9]],click:true})
action('结束选择','进入位移阶段',none,'',enter,'指定基点',[17,-9])
action('指定基点','从左端量位移','启用端点捕捉，看到方框后左击左端','',wait,'指定第二点',A,{snap:'端点',click:true,error:'若未捕捉，Shift 加右键选端点后再靠近左端。'})
action('输入目标位移','相对向右 10，向上 0',none,'@10,0',wait,'检查 @ 和正负号',D)
action('确认移动','两端同量移动',none,'',enter,'左端 (−20,0)，右端 (20,0)',D,{add:{key:'L',a:D,b:E,from:A,to:B}})
action('复核长度','移动不改变长度','选中线，查看特性中的长度','','按 Ctrl+1 打开特性','长度仍为 40 mm，只有一条线。',E,{error:'若为两条，请确认是否误用 COPY。撤销错误步骤后重做。'})

for(const s of course.steps){
 if(s.select||s.title==='结束选择'||s.title==='指定基点'||s.title==='输入目标位移')s.selected=['L']
 if(s.input==='@10,0')s.error='此处已选基点。漏写 @ 可能把目标误读成绝对点。尚未确认先改正。'
 if(s.input==='_MOVE')s.error='只想移动视野用按住中键拖动。要改变图元坐标才用 MOVE。'
}
