"""nz.html → 納品ZIP(dist/greenbay-manatsu-xmas-page.zip)
noindex と確認用の帯を外し、参照している画像だけを入れる。"""
import os, re, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "nz.html")
OUT = os.path.join(ROOT, "dist", "greenbay-manatsu-xmas-page.zip")
DIR = "greenbay-manatsu-xmas/"

html = open(SRC, encoding="utf-8").read()
for a in ['<meta name="robots" content="noindex, nofollow">\n', '  <div class="draft">確認用</div>\n']:
    assert html.count(a) == 1, a
    html = html.replace(a, "")

imgs = sorted(set(re.findall(r'img/[\w/.-]+\.(?:jpg|png|webp)', html)))
imgs = [p for p in imgs if not p.endswith("/' + id + '.jpg")]
# JSで組み立てる商品画像
imgs = sorted(set(imgs) | {"img/pm08.jpg", "img/gb15.jpg", "img/gb20.jpg"})
for p in imgs:
    assert os.path.isfile(os.path.join(ROOT, p)), p

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr(DIR + "index.html", html.encode("utf-8"))
    for p in imgs:
        z.write(os.path.join(ROOT, p), DIR + p)
print(len(imgs) + 1, "files:", imgs)
print(os.path.getsize(OUT), "bytes")
