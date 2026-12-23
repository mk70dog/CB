# 近江屋の盤に、立体の細い壁を描き足す（v650）。omiya_join.py のあとに流す：python3 tools/omiya_walls.py
#   入力 art/omiya{1,2}f_board.jpg（平らな壁）→ art/omiya{1,2}f_board3d.jpg（1マス144点）と b1.jpg・b2.jpg（1マス108点）
import sys;sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
import wall3d as W,omiya_plan as O;from omiya_plan import Y;from PIL import Image
# 壁を描かない所（家具・行灯・掛け軸）
a,b,c,d,e=O.a,O.b,O.c,O.d,O.e
F=lambda k,*r:(k,*r)
O1=[F('かまど',268,736,299,794),F('井戸',266,884,301,918),F('箪笥',649,1013,679,1135),F('階段',622,602,679,795),F('階段',444,887,570,950),F('行灯',396,517,419,542),F('行灯',543,856,566,879),F('行灯',361,1017,381,1039),F('地袋',358,800,377,878),F('軸',357,727,366,766)]
O2=[F('階段',626,603,680,795),F('階段',444,887,574,950),F('行灯',543,669,565,692),F('行灯',361,706,381,728),F('行灯',653,1018,673,1041),F('軸',358,526,367,562),F('軸',358,1070,367,1108)]
lp=lambda o:[((x0+x1)/2,(y0+y1)/2,95) for k,x0,y0,x1,y1 in o if k=='行灯']
for n,L,H,ob in((1,O.L1,[(a,Y(16),e,Y(38)),(d,Y(11),e,Y(16))],O1),(2,O.L2,[(b,Y(16),e,Y(38))],O2)):
  o=W.draw(Image.open(f'art/omiya{n}f_board.jpg').convert('RGB'),L,0,0,4,H,ob,lp(ob),amb=.44);o.save(f'art/omiya{n}f_board3d.jpg',quality=93);o.resize((2751,4794),Image.LANCZOS).save(f'b{n}.jpg',quality=86,optimize=True)
