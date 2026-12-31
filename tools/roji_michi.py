import sys; sys.path.insert(0,'tools')
from roji_plan import *; from collections import deque
def ok(a,b):
  (x0,y0),(x1,y1)=hexc(*a),hexc(*b)
  for l,t,r,d,s in WL:
    v=l==r; p=X(l) if v else Y(t); A,B=(x0,x1) if v else (y0,y1); C,D=(y0,y1) if v else (x0,x1); f=Y if v else X; lo,hi=(f(t),f(d)) if v else (f(l),f(r))
    if (A-p)*(B-p)<0:
      c=C+(D-C)*(p-A)/(B-A)
      if lo-1<c<hi+1 and not any(k!='g' and f(P)-3<=c<=f(Q)+3 for k,P,Q in ops(s)): return False
  return True
roof=lambda c:any(X(a)<hexc(*c)[0]<X(e) and Y(b)<hexc(*c)[1]<Y(d) for a,b,e,d in ROOF)
room=lambda c:next((n for n,_,a,b,e,d,_l in RM if X(a)<hexc(*c)[0]<X(e) and Y(b)<hexc(*c)[1]<Y(d)),'路地')
ob={(c,r) for n,c,r,h in OB}
def nb(c):
  q,r=c
  for z in [(q-1,r),(q+1,r)]+[(q+d+(r&1)-1,r+s) for s in(-1,1) for d in(0,1)]:
    if 0<=z[0]<COLS and 0<=z[1]<ROWS and not roof(z) and z not in ob and ok(c,z): yield z
def bfs(s,allow):
  D={s:0};Pv={};Q=deque([s])
  while Q:
    c=Q.popleft()
    for z in nb(c):
      if z not in D and allow(z): D[z]=D[c]+1;Pv[z]=c;Q.append(z)
  return D,Pv
s=(8,41)
for nm,al in(('路地だけ',lambda z:room(z) in('路地','宿')),('家の中も',lambda z:True)):
  D,Pv=bfs(s,al); t=min((z for z in D if room(z)=='宿'),key=D.get); p=[t]
  while p[-1]!=s:p.append(Pv[p[-1]])
  print(nm,D[t],list(dict.fromkeys(room(z) for z in p[::-1])))
print('入れない部屋',[n for n,*_ in RM if n not in {room(z) for z in D}])
