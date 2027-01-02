# ヌリトル3D のつくり

- `../index.html` … ルート版 `index.html` から `make3d.py` で作ったコピー（ゲームの中身は同じ。描画だけ3Dに切りかえ）
- `r3d.src.js` … three.js で床・カベ・キャラを描く。`models.js` は `art/r.html` のモデルを取り出したもの
- `draw3.js` … 2Dの絵（弾・ばくだん・しかけ・文字など）を3Dの位置に合わせて重ねる部分

作り直し：
```
python3 make3d.py ../../index.html ../index.html draw3.gen.js   # draw3.gen.js は draw3.js に元のコードを差しこんだもの
npx esbuild r3d.src.js --bundle --minify --format=esm --outfile=../r3d.js
```
