"""Finite counterexamples and conformable proof steps."""
def mul(a,b):
    if len(a[0])!=len(b):raise ValueError('dimensions')
    return [[sum(x*y for x,y in zip(r,c)) for c in zip(*b)] for r in a]
a=[[1,2],[2,4]]
p=[[1,0],[-2,1]]
k=[[1,0,-1],[0,2,0]]
b=mul(a,k)
if mul(p,b)!=mul(mul(p,a),k) or mul(p,b)[1]!=[0,0,0]:raise AssertionError()
u=[[1,1]]
q=[[1,-1],[0,1]]
x=[[1],[-1]]
if mul(u,x)!=[[0]] or mul(mul(u,q),x)!=[[1]]:raise AssertionError()
for row,t in [([1,2],3),([2,5],8)]:
    if mul([row],[[-1],[2]])!=[[t]]:raise AssertionError()
print('Matrix proof steps, lost coefficient relation and elimination OK')
