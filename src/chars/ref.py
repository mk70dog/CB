from PIL import Image,ImageDraw
W=4;C=420;G=24
im=Image.new('RGB',(W*C+(W+1)*G,3*C+4*G),'#efe6cf');d=ImageDraw.Draw(im)
# 姿勢: (刀の向き 'mid'/'up'/'short'/None, 体格)
P=[('none_hand',1.0),('none_hand',1.0),('none',1.35),('mid',1.05),('up',1.0),('short',0.9),('mid',1.0),('low',1.0),('mid',0.95),('low',0.95),('none',1.0),('none',0.85)]
for i,(sw,k) in enumerate(P):
  x0=G+(i%W)*(C+G);y0=G+(i//W)*(C+G);d.rectangle([x0,y0,x0+C,y0+C],outline='#b8a888',width=3)
  cx=x0+C*0.45;hy=y0+130
  r=int(42*k);d.ellipse([cx-r,hy-r,cx+r,hy+r],fill='#111')
  sw_w=int(130*k);d.polygon([(cx-sw_w,y0+C-10),(cx-sw_w*0.55,hy+r+20),(cx+sw_w*0.55,hy+r+20),(cx+sw_w,y0+C-10)],fill='#111')
  hx,hy2=cx+40,hy+150
  if sw=='mid':d.line([(hx,hy2),(x0+C-40,hy2-120)],fill='#111',width=8)
  if sw=='low':d.line([(hx,hy2),(x0+C-40,hy2+90)],fill='#111',width=8)
  if sw=='up':d.line([(cx,hy-r-10),(cx+60,y0+20)],fill='#111',width=8)
  if sw=='short':d.line([(hx,hy2),(x0+C-90,hy2-60)],fill='#111',width=8)
  if sw=='none_hand':d.line([(hx,hy2),(x0+C-60,hy2+60)],fill='#111',width=10)
im.save('/home/claude/sumiya/counter_portraits_reference_for_gemini.png')
