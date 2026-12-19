"""Interactive practice with explicit hints, no network or student records."""
import argparse
import random

def exercise(ch, rng):
    n = rng.randint(3, 10)
    a, b = rng.sample(range(1, 10), 2)
    return [
        (f"锥台大径 {4*n}、小径 {2*n}、长 {8*n}，求锥度。","取两端直径差","再除轴向长度","1:4，勿误用半径差。"),
        (f"主视从 +y 看，S 与 T 同 x、z，y 分别为 {a}、{b}。谁在前？","俯视找深度","比较 y","S 在前" if a>b else "T 在前"),
        (f"竖直圆柱半径 {n}，被距轴 {n-1} 的竖面截切。侧面交线是什么？","先画俯视圆","截面俯视积聚线割圆于两点","两条平行母线。再补顶底弦才是完整截面边界。"),
        (f"台阶后高前低，主视总高 {4*n}、俯视总深 {3*n}。左视外包框宽高？","宽相等","高平齐",f"宽 {3*n}，高 {4*n}。"),
        (f"斜二测前面为 xz，后孔口距前口 {2*n}，沿何轴退多少？","前为 +y","深度减半一次",f"沿 −y 量 {n}。"),
        (f"用轴向剖切面切开直径 {n*2} 的通孔，孔内画剖面线吗？","区分空腔和材料","标出被切到的实体","孔内留白，孔壁可见轮廓画粗实线。")
    ][ch-1]

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--chapter',type=int,choices=range(1,7))
    parser.add_argument('--seed',type=int)
    args=parser.parse_args()
    rng=random.Random(args.seed)
    for ch in [args.chapter] if args.chapter else range(1,7):
        row=exercise(ch,rng)
        print(ch,row[0])
        input("先作答，回车查看提示。")
        for part in row[1:]:
            print(part)
            if part!=row[-1]:input("回车继续。")
