# 絵をドット絵ふうにする（よこ256ドット・48色・ディザなし）。画面では image-rendering: pixelated で整数倍に近く拡大して出す。
# 使い方: python3 tools/pixelize.py もとの絵.jpg 出す絵.png [よこのドット数] [色の数]
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 256
n = int(sys.argv[4]) if len(sys.argv) > 4 else 48
im = Image.open(src).convert('RGB')
h = round(im.height * w / im.width)
im.resize((w, h), Image.LANCZOS).quantize(colors=n, method=Image.MEDIANCUT, dither=Image.NONE).save(dst, optimize=True)
