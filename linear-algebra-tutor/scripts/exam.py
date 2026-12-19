"""Aggregate verified question annotations. UTF-8, standard library only."""
import argparse,csv
from decimal import Decimal
from collections import defaultdict

def summarize(rows,pool=False):
    groups=defaultdict(list)
    seen={}
    for raw in rows:
        g,p,i,page,t,v,x=[raw[k].strip() for k in 'group paper item page topic points exercise'.split()]
        if not all((g,p,i,t,x)):raise ValueError('缺组别、卷号、题号、考点或同题编号')
        k=(g,p,i)
        val=(page,t,Decimal(v) if v else None,x)
        if v and (not val[2].is_finite() or val[2]<0):raise ValueError('分值异常')
        if k in seen:
            if seen[k]!=val:raise ValueError(f'同卷同题记录冲突 {k}')
            continue
        seen[k]=val
        groups['合并样本' if pool else g].append((p,i,t,val[2],x,g))
    for g,items in groups.items():
        total=len({(a[5],a[0]) for a in items})
        for t in sorted({a[2] for a in items}):
            z=[a for a in items if a[2]==t]
            yield (g,t,len({(a[5],a[0]) for a in z}),total,len(z),len({a[4] for a in z}),sum(a[3] for a in z if a[3]!=None),sum(a[3]==None for a in z))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('csv');p.add_argument('--pool',action='store_true')
    args=p.parse_args()
    with open(args.csv,encoding='utf-8-sig',newline='') as f:
        result=list(summarize(csv.DictReader(f),args.pool))
    print('组别 考点 命中卷 总卷 题次 独立题 已知分合计 未标分题次')
    for row in result:print(*row)
