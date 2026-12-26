# シナリオ一覧の小さな絵（sc/<場面>.jpg）を盤の絵から作る。盤の絵を替えたら流す
import os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
S = dict(omiya=('b2', .47, .60, .52), yagi=('b4', .41, .43, .62), sakurada=('b3', .5, .25, .92), honma=('b5', .47, .50, .92), sumiya=('b15', .5, .55, .9), ikedaya=('b17', .52, .31, .6), sanjo=('b5y', .47, .50, .92), teradaya=('b10', .5, .56, .66), hanaya=('b21', .46, .74, .5), duel=('b6', .6, .52, .8)) # 絵・まん中の x・y・横幅（絵の幅に対する割合）
for k, (f, x, y, w) in S.items():
  im = Image.open(f + '.jpg').convert('RGB'); a = im.width * w; X = min(max(0, im.width * x - a / 2), im.width - a); Y = min(max(0, im.height * y - a / 2), im.height - a)
  im.crop((int(X), int(Y), int(X + a), int(Y + a))).resize((420, 420), Image.LANCZOS).save(f'sc/{k}.jpg', quality=86)
