"""Numerical cross-checks for the examples, not general proofs."""
import math
def check(cond):
    if not cond:raise AssertionError()
for x in (.001,-.001):
    check(abs((math.expm1(x)-x)/x**2-.5)<.0002)
    check(abs(2*math.sin(x/2)**2/x**2-.5)<1e-6)
for n in (200,1000):
    approx=sum(2*(k+.5)/n*math.exp(((k+.5)/n)**2)/n for k in range(n))
    check(abs(approx-(math.e-1))<.00003)
    x=1/(n*math.pi)
    check(abs(x*math.sin(1/x))<1e-8)
# f(x)=x^3, g(x)=x^2 on [1,2]
c=14/9
check(1<c<2 and abs(3*(3*c*c)/(2*c)-7)<1e-12)
# decreasing f(t)=2-t, H(a)=a(1-a)/2
for k in range(1,100):
    a=k/100
    check(2*a-a*a/2-1.5*a>0)
    F=math.sqrt(4+2*a**3)
    check(abs(F*(3*a*a/F)-3*a*a)<1e-12)
print('Limit, Cauchy, integral, stationary point and proof examples OK')
