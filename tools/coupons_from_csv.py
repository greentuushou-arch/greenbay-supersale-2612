"""楽天 露出用クーポン一覧CSV → nz.html の ROUNDS を書き換える
使い方: python tools/coupons_from_csv.py "クーポン一覧.csv"
スーパーSALE終了後(12/11 2:00以降に終わる回)だけを入れる。停止(削除)の行は空にする。"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = os.path.join(ROOT, "nz.html")
FROM = "2026-12-11T02:00"           # これより前に終わる回は入れない
YEAR = "2026"
PID = {"8+": "pm08", "10+": "gb10", "15+": "gb15", "20+": "gb20"}


def dt(s, is_end):
    s = s.strip()
    m = re.match(r"(?:(\d{4})/)?(\d{1,2})/(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?$", s)
    assert m, s
    y, mo, d, h, mi = m.groups()
    if h is None:
        h, mi = ("23", "59") if is_end else ("0", "00")
    return "%s-%02d-%02dT%02d:%s" % (y or YEAR, int(mo), int(d), int(h), mi)


def yen(s):
    return int(re.sub(r"[^\d]", "", s))


def main(path):
    rows = list(csv.DictReader(open(path, encoding="utf-8-sig")))
    rounds = {}
    for r in rows:
        a, b = dt(r["開始"], False), dt(r["終了"], True)
        if b < FROM:
            continue
        key = (a, b)
        rd = rounds.setdefault(key, {"from": a, "to": b, "kind": r["区分"].strip(), "c": {}})
        pid = PID[r["商品"].strip()]
        c = rd["c"].setdefault(pid, [0, 0, "", "", "", 0])
        stopped = "停止" in r["状態"]
        m = re.search(r"getkey=([^&]+)", r["獲得URL（リンク先なし）"])
        gk = "" if stopped or not m else m.group(1)
        n = r["個数"].strip()
        if n == "1個":
            c[0], c[2] = yen(r["値引き"]), gk
        elif n == "2個":
            c[1], c[3] = yen(r["値引き"]), gk
        elif n == "3個":
            c[4], c[5] = gk, (0 if stopped else yen(r["値引き"]))
        if r["先着"].strip() and n in ("1個", "2個"):
            rd["first"] = int(r["先着"])
    out = []
    for key in sorted(rounds):
        rd = rounds[key]
        k = rd["kind"]
        m = re.match(r"(\d+)h限定", k)
        rd["lim"] = int(m.group(1)) if m else 0
        rd["fest"] = "大感謝祭" in k
        del rd["kind"]
        rd["c"] = {p: rd["c"][p] for p in ["pm08", "gb10", "gb15", "gb20"] if p in rd["c"]}
        out.append(rd)
    js = "  var ROUNDS = [\n" + ",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in out) + "\n  ];\n"
    html = open(HTML, encoding="utf-8").read()
    a, b = "  // ==== ROUNDS (tools/coupons_from_csv.py で自動生成) ====\n", "  // ==== /ROUNDS ====\n"
    i, j = html.index(a) + len(a), html.index(b)
    html = html[:i] + js + html[j:]
    open(HTML, "w", encoding="utf-8", newline="").write(html)
    for r in out:
        print(r["from"], "〜", r["to"], "限定%sh" % r["lim"] if r["lim"] else "通常", "感謝祭" if r["fest"] else "",
              {p: (v[0], v[1], v[5], bool(v[2]), bool(v[3]), bool(v[4])) for p, v in r["c"].items()})


if __name__ == "__main__":
    main(sys.argv[1])
