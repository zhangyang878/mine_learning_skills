"""Interactive practice with explicit hints, no network or student records."""
import argparse
import random
from fractions import Fraction

def exercise(ch, rng):
    n = rng.randint(3, 10)
    a, b = rng.sample(range(1, 10), 2)
    k = rng.randint(2, 8)
    return [
        (f"锥台大径 {4*n}、小径 {2*n}、长 {2*n*k}，求锥度。","取两端直径差","再除轴向长度",f"1:{k}，勿误用半径差。"),
        (f"主视从 +y 看，S 与 T 同 x、z，y 分别为 {a}、{b}。谁在前？","俯视找深度","比较 y","S 在前" if a>b else "T 在前"),
        (f"竖直圆柱半径 {n}，被距轴 {n-1} 的竖面截切。侧面交线是什么？","先画俯视圆","截面俯视积聚线割圆于两点","两条平行母线。再补顶底弦才是完整截面边界。"),
        (f"台阶后高前低，主视总高 {4*n}、俯视总深 {3*n}。左视外包框宽高？","宽相等","高平齐",f"宽 {3*n}，高 {4*n}。"),
        (f"斜二测前面为 xz，后孔口距前口 {2*n}，沿何轴退多少？","前为 +y","深度减半一次",f"沿 −y 量 {n}。"),
        (f"用轴向剖切面切开直径 {n*2} 的通孔，孔内画剖面线吗？","区分空腔和材料","标出被切到的实体","孔内留白，孔壁可见轮廓画粗实线。")
    ][ch-1]


def variant(ch, rng):
    n = rng.randint(4, 18)
    a, b = rng.sample(range(2, 15), 2)
    if ch == 1:
        return (f"直线升高 {a}，水平前进 {a*b}，求斜度。","先找水平方向","升高除以水平行程",f"1:{b}，别拿斜边当分母。")
    if ch == 2:
        return (f"从 +y 看，整段被板的主投影覆盖。板在 y={n}，AB 两端深度为 {n-a} 与 {n+b}。隐藏到哪里？",
                "先找与板等深的位置","从 A 起取参数 t，令 yA+t(yB−yA) 等于板深度",
                f"从 A 到穿面点 K 被遮住，AK/AB={Fraction(a,a+b)}，K 到 B 在前。只判开区间。")
    if ch == 3:
        return (f"两无限圆柱 x²+y²={n*n}、y²+z²={(n+2)**2}，y={n} 时有几个公共点？",
                "代入同一截面","先看 x 有多少种不同取值，再看 z",f"两个。x=0，z=±√{4*n+4}。零根只计一次。")
    if ch == 4:
        return (f"只给出正对孔口的一个视图，能认定通孔吗？只知道孔径 {2*n}。",
                "孔径能否限制深度？","对比朝向观察者的盲孔和通孔","不能。查沿孔轴的投影、孔底虚线、深度或剖视。")
    if ch == 5:
        return (f"简化正等测，前口沿 −y 退 {2*n}。纸面向左和向上各多少？",
                "别套用斜二测的轴向半长","沿轴取全长，再分解为水平与竖直分量",f"左 {n}√3，上 {n}。轴向长度仍为 {2*n}。")
    return ("剖切面后面还有凸台。全剖和普通移出断面都画它吗？",
            "确定材料是否被切到","再检查切面后的可见轮廓","全剖补后方可见边，普通断面只表示切到的截形。")


def drill(row, ask=input, show=print):
    show(row[0])
    for hint in row[1:3]:
        choice = ask("先独立作答。回车看一级提示，a 看答案，s 跳过。").strip().lower()
        if choice == 's':
            return
        if choice == 'a':
            break
        show(hint)
    else:
        if ask("回车核对，s 跳过。").strip().lower() == 's':
            return
    show(row[-1])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--chapter',type=int,choices=range(1,7))
    parser.add_argument('--seed',type=int)
    parser.add_argument('--variant',action='store_true')
    args = parser.parse_args()
    rng = random.Random(args.seed)
    for ch in [args.chapter] if args.chapter else range(1,7):
        print("第", ch, "章")
        drill((variant if args.variant else exercise)(ch,rng))
