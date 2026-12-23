import sys;sys.path.insert(0,'tools')
import ponto_plan as O
from collections import deque,Counter
def nm(r,q):
  s='';n=r+1
  while n:n,m=divmod(n-1,26);s=chr(65+m)+s
  return s+str(q+7)
C={(r,q) for r in range(58) for q in range(-6,25) if not O.blocked(r,q)}
def cut(p,t):
  for k,x0,y0,x1,y1,op in O.L:
    v=abs(x0-x1)<.1;i=0 if v else 1;c=x0 if v else y0
    a,b=p[i]-c,t[i]-c
    if a*b>=0:continue
    f=a/(a-b);m=p[1-i]+(t[1-i]-p[1-i])*f;lo,hi=sorted((y0,y1) if v else (x0,x1))
    if lo-.5<=m<=hi+.5 and not any(o[0] in 'dso' and o[1]-.5<=m<=o[2]+.5 for o in op):return True
  return False
def nb(r,q):
  o=r%2
  for d in((0,1),(0,-1),(1,o-1),(1,o),(-1,o-1),(-1,o)):
    n=(r+d[0],q+d[1])
    if n in C and not cut(O.cen(r,q),O.cen(*n)):yield n
def flood(s):
  D={s:0};Q=deque([s])
  while Q:
    u=Q.popleft()
    for n in nb(*u):
      if n not in D:D[n]=D[u]+1;Q.append(n)
  return D
D=flood((30,10));print('walk',len(C),'reach',len(D),'miss',[nm(*c) for c in sorted(C-set(D))])
# 川と通りの出入り
for r in range(58):
  for q in(-6,-5,-4,-3):
    pass
print('river-street',[(nm(r,q),nm(*n)) for (r,q) in sorted(C) if O.cen(r,q)[0]<O.k0-9 for n in nb(r,q) if O.cen(*n)[0]>O.k0-9 and r<55][:30])
for n,c in(('本間 旧C11',(2,10)),):print(n,{nm(*e):D2.get(e) for D2 in[flood(c)] for e in[(0,-2),(57,-3),(56,-6),(56,10),(56,24)]})
