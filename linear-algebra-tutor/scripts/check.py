"""Exact rational checks. Input is a rectangular array, never executable code."""
import argparse
import json
from fractions import Fraction as F


def parse(text):
    rows = [r.split() for r in text.replace(';', '\n').splitlines()]
    if not rows or not rows[0] or any(len(r) != len(rows[0]) for r in rows):
        raise ValueError('空行或列数不一致')
    return [[F(x) for x in r] for r in rows]


def reduce_rows(matrix, n):
    """Reduce the first n columns, carrying any right-hand side along."""
    a = [list(map(F, row)) for row in matrix]
    pivots, factor = [], F(1)
    for j in range(n):
        k = len(pivots)
        h = next((i for i in range(k, len(a)) if a[i][j]), None)
        if h is None:
            continue
        if h != k:
            a[h], a[k] = a[k], a[h]
            factor = -factor
        b = a[k][j]
        factor *= b
        a[k] = [x/b for x in a[k]]
        for i, row in enumerate(a):
            if i != k and row[j]:
                a[i] = [x-row[j]*y for x, y in zip(row, a[k])]
        pivots.append(j)
    return a, pivots, factor if len(pivots) == n else F(0)


def matvec(a, x):
    return [sum(u*v for u, v in zip(row, x)) for row in a]


def analyze(a, augmented=False):
    m, n = len(a), len(a[0])-int(augmented)
    if n < 1 or any(len(row) != len(a[0]) for row in a):
        raise ValueError('需至少一个未知量且各行等长')
    r, piv, det = reduce_rows(a, n)
    rank = len(piv)
    free = [j for j in range(n) if j not in piv]
    basis = []
    for j in free:
        x = [F(0)]*n
        x[j] = F(1)
        for k, col in enumerate(piv):
            x[col] = -r[k][j]
        basis.append(x)
    coef = [row[:n] for row in a]
    if any(any(matvec(coef, x)) for x in basis):
        raise ArithmeticError('核向量代回失败')
    result = dict(rank=rank, pivots=[j+1 for j in piv], kernel=basis,
                  reduced_coefficients=[row[:n] for row in r])
    if m == n:
        result['det'] = det
    if augmented:
        bad = any(row[n] for row in r[rank:])
        result['augmented_rank'] = rank+int(bad)
        result['solution'] = 'none' if bad else ('many' if free else 'unique')
        if not bad:
            x = [F(0)]*n
            for k, col in enumerate(piv):
                x[col] = r[k][n]
            if matvec(coef, x) != [row[n] for row in a]:
                raise ArithmeticError('特解代回失败')
            result.update(particular=x, free=[j+1 for j in free])
    return result


def assess(aug, point, directions):
    """Each direction is a row of the input list, representing one vector."""
    basic = analyze(aug, True)
    n = len(aug[0])-1
    if len(point)!=n or any(len(x)!=n for x in directions):
        raise ValueError('候选向量长度必须为未知数个数')
    if basic['solution']=='none':
        return dict(first='inconsistent')
    coef = [r[:n] for r in aug]
    if matvec(coef,point)!=[r[n] for r in aug]:
        return dict(first='particular')
    for j,x in enumerate(directions,1):
        if any(matvec(coef,x)):
            return dict(first='direction', index=j)
    d = len(reduce_rows(directions,n)[1])
    need = n-basic['rank']
    if d<need:
        return dict(first='incomplete', span=d, required=need)
    return dict(first=None, full=True, basis=(len(directions)==d))


def spectrum(a, value):
    """Coefficients of det(tI-A) by Newton identities, then synthetic division."""
    n = len(a)
    if any(len(row) != n for row in a):
        raise ValueError('特征值只对方阵检查')
    a = [list(map(F, row)) for row in a]
    coeff, traces, power = [F(1)], [], a
    for j in range(1, n+1):
        traces.append(sum(power[k][k] for k in range(n)))
        coeff.append(-sum(x*y for x, y in zip(coeff, reversed(traces)))/j)
        if j != n:
            power = [matvec(list(zip(*a)), row) for row in power]
    if coeff[-1] != (-1)**n*reduce_rows(a, n)[2]:
        raise ArithmeticError('特征多项式常数项复核失败')
    q = coeff
    while len(q) > 1:
        b = [q[0]]
        for x in q[1:]:
            b.append(x+value*b[-1])
        if b[-1]:
            break
        q = b[:-1]
    shifted = [[x-value if i == j else x for j,x in enumerate(row)]
               for i,row in enumerate(a)]
    ker = analyze(shifted)['kernel']
    k, g = len(coeff)-len(q), len(ker)
    if (k == 0) != (g == 0) or g > k:
        raise ArithmeticError('重数交叉检查失败')
    return dict(coefficients=coeff, algebraic=k, geometric=g, eigenbasis=ker)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('matrix', help='space between columns, semicolon between rows')
    opt = cli.add_mutually_exclusive_group()
    opt.add_argument('--aug', action='store_true')
    opt.add_argument('--root', help='test a rational eigenvalue')
    cli.add_argument('--candidate',help='particular point first, then one direction per row')
    arg = cli.parse_args()
    try:
        a = parse(arg.matrix)
        report = spectrum(a,F(arg.root)) if arg.root is not None else analyze(a,arg.aug)
        if arg.candidate is not None:
            if not arg.aug:
                cli.error('--candidate 需要同时给出 --aug')
            point,*dirs = parse(arg.candidate)
            report = assess(a,point,dirs)
        print(json.dumps(report, default=str, ensure_ascii=False))
    except (ValueError,ZeroDivisionError) as e:
        cli.error(str(e))
