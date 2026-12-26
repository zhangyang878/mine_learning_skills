"""Python 3.9+. Independent minor expansion and exact arithmetic. Run from package root."""
from pathlib import Path
from fractions import Fraction as F
from itertools import combinations
from random import Random
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
import check


def determinant(a):
    if not a:
        return 1
    return sum((-1)**j*x*determinant([r[:j]+r[j+1:] for r in a[1:]])
               for j,x in enumerate(a[0]))


def rank(a):
    m, n = len(a), len(a[0])
    for k in range(min(m,n),0,-1):
        for rows in combinations(range(m),k):
            for cols in combinations(range(n),k):
                if determinant([[a[r][c] for c in cols] for r in rows]):
                    return k
    return 0


def exact_cases():
    rng = Random(5102)
    for k in range(100):
        m,n = k%4+1, (k//4)%5+1
        a = [[F(rng.randrange(-3,4),rng.randint(1,3)) for _ in range(n+1)] for _ in range(m)]
        if k%3==0:
            a[-1][:n]=a[0][:n] if m>1 else [F(0)]*n
        b = check.analyze(a,True)
        r = rank([row[:n] for row in a])
        assert (b['rank'],b['augmented_rank'])==(r,rank(a))
        assert len(b['kernel'])==n-r
        assert not b['kernel'] or rank(b['kernel'])==n-r
        assert ('particular' in b)==(r==rank(a))
    for k in range(40):
        n=k%4+1
        a=[[rng.randint(-3,3) for _ in range(n)] for _ in range(n)]
        p=check.spectrum(a,F(0))['coefficients']
        for t in range(n+1):
            val=sum(c*t**(n-j) for j,c in enumerate(p))
            assert val==determinant([[t*(i==j)-x for j,x in enumerate(row)]
                                    for i,row in enumerate(a)])
    for matrix,root,alg,geo in [
        ('3 0 0 0;0 3 0 0;0 0 4 0;0 0 0 5',3,2,2),
        ('3 1 0 0;0 3 0 0;0 0 3 0;0 0 0 4',3,3,2),
        ('3 1 0 0;0 3 0 0;0 0 3 1;0 0 0 3',3,4,2),
        ('0 1;0 0',0,2,1),('0 -1;1 0',1,0,0),('1/3',F(1,3),1,1)]:
        b=check.spectrum(check.parse(matrix),F(root))
        assert (b['algebraic'],b['geometric'])==(alg,geo)
    aug=check.parse('1 0 0 2;0 0 0 0')
    a=[2,0,0]
    y,z=[0,1,0],[0,0,1]
    assert check.assess(aug,[1,0,0],[y,z])['first']=='particular'
    assert check.assess(aug,a,[y,a])['index']==2
    assert check.assess(aug,a,[y,y])['first']=='incomplete'
    assert check.assess(aug,a,[y,z,y])==dict(first=None,full=True,basis=False)
    assert check.assess(aug,[2,4,1],[z,[0,-2,1]])['basis']
    assert check.assess([[0,1]],[0],[])['first']=='inconsistent'
    assert check.assess([[2,4]],[2],[])['full']
    print('Candidate: 7 passed')
    print('Exact: 100 systems, 40 polynomials, 6 multiplicity cases passed')


def exam_cases(folder):
    header='group,paper,item,page,topic,points,exercise\n'
    row='spring,A,1,2,rank,10,q1\n'
    sample=(folder/'assets/sample.csv').read_text('utf-8-sig')
    cases=[
        (sample,False,'示例春 秩 2 2 2 1 18 0'),
        (sample,True,'合并样本 秩 2 3 2 1 18 0'),
        (sample,False,'示例秋 方程组 1 1 1 1 未标 1'),
        (header+row+row.replace('10','11'),False,None),
        (header+row.replace('10','-1'),False,None),
        (header+row.replace('10','NaN'),False,None),
        (header+row.rstrip()+',extra\n',False,None),
        (header,False,None),
        (header+row.replace('10','?'),False,None),
        (header+row.replace(',q1',''),False,None),
        (header.rstrip()+',item\n'+row.rstrip()+',2\n',False,None)]
    failed=[]
    for j,(data,pool,expected) in enumerate(cases,1):
        cli=[sys.executable,'-X','utf8',str(folder/'scripts/exam.py'),'-']
        # Read a real CSV path even under Windows.
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            f=Path(tmp)/'exam.csv'
            f.write_text(data,'utf8')
            cli[-1]=str(f)
            result=subprocess.run(cli+['--pool']*pool,capture_output=True,encoding='utf8')
        if expected:
            ok=not result.returncode and expected in result.stdout
        else:
            ok=result.returncode!=0 and 'Traceback' not in result.stderr
        if not ok:
            failed.append(j)
    print('Exam CSV:',len(cases)-len(failed),'/',len(cases),'failed:',failed)
    return not failed


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Run without -O')
    if len(sys.argv)==1:
        exact_cases()
    if not exam_cases(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT):
        raise SystemExit(1)
