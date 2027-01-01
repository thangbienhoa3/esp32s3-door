#!/usr/bin/env -S uv run --quiet --script
# /// script
# dependencies = ["markdown==3.*"]
# ///
"""Dựng ke-hoach.html từ ke-hoach.md và ke-hoach.mau.html. Sửa file .md rồi chạy lại, không sửa tay file HTML.

`ke-hoach.py <file>` dựng thêm bản để đăng web: liên kết tới file trong máy thành chữ thường.
"""
import base64
import html
import re
import sys
from datetime import date
from pathlib import Path

import markdown
from markdown.extensions.toc import slugify_unicode

here = Path(__file__).parent
src = (here / "ke-hoach.md").read_text()
STATES = {"now": "Làm được ngay", "you": "Cần bạn mua hoặc chốt", "part": "Chờ hàng về để đo",
          "prev": "Chờ việc trước xong", "board": "Chờ có board", "done": "Đã xong"}
LABEL = {v: k for k, v in STATES.items()}
CODE = r"(?:MUA|MACH|KIEM|VO|FW|NHA|DIEN|BC)-\d+"


def md(s):
    s = re.sub(r"(?<![(<])(https://[^\s)]+)(?=\s)", r"<\1>", s)
    return markdown.markdown(s, extensions=["tables", "sane_lists"], tab_length=2).replace("<table>", '<table class="stack">')


def task(mark, text, subs):
    m = re.match(rf"\*\*(?:({CODE})\. )?(.+?)[.:]?\*\*:? ?(?:\*([^*]+)\.\*(?: |$))?(.*)", text)
    assert m and (m[1] or mark == "x"), f"việc chưa có mã: {text[:60]}"
    assert not m[3] or m[3] in LABEL, f"nhãn lạ: {m[3]}"
    state = "done" if mark == "x" else LABEL[m[3]] if m[3] else "now"
    body = m[4] + "\n\n" + "\n".join(x[2:] for x in subs)
    sub = re.findall(r"^- \[([ x])\] (?:(\d\d)/(\d\d)\. )?", body, re.M)
    assert all(d for _, d, _ in sub), f"việc con thiếu hạn: {m[1]}"
    assert mark == " " or all(x == "x" for x, _, _ in sub), f"việc đã xong còn việc con mở: {m[1]}"
    body = re.sub(r"^- \[([ x])\] (\d\d/\d\d)\.", lambda k: f"- <span class='o'>{'☑' if k[1] == 'x' else '☐'}</span> **{k[2]}.**", body, flags=re.M)
    return {"id": m[1] or "", "title": re.sub("^<p>|</p>$", "", md(m[2])), "state": state, "body": md(body),
            "sub": [(x == "x", mm + dd) for x, dd, mm in sub]}


# Tách file thành mục; mỗi mục là danh sách khối: chữ (str), tiêu đề nhỏ (tuple) hoặc việc (dict)
sections, buf, anchors = [("cach-cap-nhat", "Cách cập nhật", [])], [], {}


def flush():
    if "".join(buf).strip():
        sections[-1][2].append(md("\n".join(buf)))
    buf.clear()


lines, i = src.split("\n")[1:], 0
while i < len(lines):
    line = lines[i]
    if m := re.match(r"## (\d+)\. ", line):
        flush()
        sections.append((f"muc-{m[1]}", line[3:], []))
        anchors[slugify_unicode(line[3:], "-")] = f"muc-{m[1]}"
    elif line.startswith("### "):
        flush()
        key = f"{sections[-1][0]}-{len(sections[-1][2])}"
        sections[-1][2].append((key, line[4:]))
        anchors[slugify_unicode(line[4:], "-")] = key
    elif m := re.match(r"- \[([ x])\] (.+)", line):
        flush()
        subs = []
        while i + 1 < len(lines) and lines[i + 1].startswith("  "):
            i += 1
            subs.append(lines[i])
        sections[-1][2].append(task(m[1], m[2], subs))
    else:
        buf.append(line)
    i += 1
flush()

tasks = [b for _, _, blocks in sections for b in blocks if isinstance(b, dict)]
codes = [t["id"] for t in tasks if t["id"]]
assert len(tasks) + sum(len(t["sub"]) for t in tasks) == len(re.findall(r"^\s*- \[[ x]\]", src, re.M)), "mất ô việc khi dựng HTML"
assert len(codes) == len(set(codes)), "trùng mã việc"
rows = re.findall(rf"^\| (\d\d)/(\d\d) \| .*?\(`({CODE})`\) \|", src, re.M)   # bảng chặng ở mục 1
due = {c: mm + dd for dd, mm, c in rows}
assert len(due) == len(rows), "một việc có hai dòng hạn"
for t in tasks:
    assert t["state"] == "done" or t["id"] in due, f"việc chưa có hạn trong mục 1: {t['id']}"
    late = [d for _, d in t["sub"] if d > due.get(t["id"], "1231")]
    assert not late, f"việc con muộn hơn việc mẹ: {t['id']} {late}"
mau = (here / "ke-hoach.mau.html").read_text()


# Đồ thị tiến độ: chặng lấy từ tiêu đề, khối việc và mốc ghép lấy từ bảng ở mục 1
def at(d):   # "dd/mm" -> phần trăm trên trục 01/01 đến 15/05
    return ((date(2027, int(d[3:]), int(d[:2])) - date(2027, 1, 1)).days) / 135 * 100


def vn(mmdd):
    return f"{mmdd[2:]}/{mmdd[:2]}"


done = {t["id"] for t in tasks if t["state"] == "done"}
blocks_ = [(a, b, c, re.findall(CODE, d)) for a, b, c, d in
           re.findall(r"^\| (Phần cứng|Phần mềm|Chung) \| ([^|]+) \| (\d\d/\d\d|theo hạn) \| (.+) \|$", src, re.M)]
inside = [c for *_, cs in blocks_ for c in cs]
assert sorted(inside) == sorted(due), f"việc thiếu hoặc lặp trong khối đồ thị: {set(inside) ^ set(due)}"
stages = re.findall(r"^### (?:Chặng (\d)|(Nghỉ Tết)), (\d\d/\d\d) đến (\d\d/\d\d)", src, re.M)
marks = re.findall(r"^\| (\d\d/\d\d) \| ([^|(]+) \|(?:[^|]+\|){3}$", src, re.M)
bands = "".join(f'<span class="{"tet" if tet else "chan" if int(n) % 2 == 0 else ""}" style="left:{at(a):.2f}%;width:{at(b) - at(a) + 100 / 135:.2f}%"></span>' for n, tet, a, b in stages)
gantt = '<div class="row axis"><b>Chặng</b><div class="track">' + "".join(
    f'<a href="#{anchors[slugify_unicode(re.search(rf"^### (Chặng {n},.*)$", src, re.M)[1], "-")]}" style="left:{at(a):.2f}%;width:{at(b) - at(a) + 100 / 135:.2f}%">{n}<small>{a}</small></a>' if n else
    f'<em style="left:{at(a):.2f}%;width:{at(b) - at(a) + 100 / 135:.2f}%">Tết</em>' for n, tet, a, b in stages) + "</div></div>"
for side, name in (("Phần cứng", "Phần cứng"), ("Phần mềm", "Phần mềm"), ("Chung", "Làm chung")):
    gantt += f'<h3>{name}</h3>'
    for k, title, start, cs in blocks_:
        if k != side:
            continue
        end = vn(max(due[c] for c in cs))
        ok = sum(c in done for c in cs)
        if start == "theo hạn":
            bar = "".join(f'<a class="dot{" ok" if c in done else ""}" href="#v-{c.lower()}" style="left:{at(vn(due[c])):.2f}%" aria-label="{c}, hạn {vn(due[c])}"></a>' for c in cs)
            when = f"{len(cs)} lần"
        else:
            assert at(start) <= at(end), f"khối kết thúc trước khi bắt đầu: {title}"
            bar = f'<a class="bar" href="#v-{cs[0].lower()}" style="left:{at(start):.2f}%;width:{at(end) - at(start) + 100 / 135:.2f}%" aria-label="{title}, {start} đến {end}, xong {ok}/{len(cs)}"><i style="width:{ok / len(cs) * 100:.0f}%"></i></a>'
            when = f"{start}–{end}"
        gantt += f'<div class="row {("cung", "mem", "chung")[("Phần cứng", "Phần mềm", "Chung").index(k)]}"><b>{title}<small>{when}</small></b><div class="track">{bands}{bar}</div></div>'
gantt += '<h3>Mốc ghép</h3><div class="row moc"><b>Hai phần gặp nhau</b><div class="track">' + bands + "".join(
    f'<span class="kim" style="left:{at(d):.2f}%">{i}</span>' for i, (d, _) in enumerate(marks, 1)) + "</div></div>"
gantt += '<ol class="key">' + "".join(f"<li><b>{d}</b> {t}</li>" for d, t in marks) + "</ol>"
unknown = set(re.findall(rf"\b{CODE}\b", src + mau)) - set(codes)
assert not unknown, f"nhắc tới mã không có: {unknown}"


def block(b):
    if isinstance(b, str):
        return f'<div class="prose">{b}</div>'
    if isinstance(b, tuple):
        return f'<h3 id="{b[0]}">{html.escape(b[1])}</h3>'
    s = b["state"]
    key = f' id="v-{b["id"].lower()}"' if b["id"] else ""
    d = due.get(b["id"])
    han = f", hạn {d[2:]}/{d[:2]}" if d and s != "done" else ""
    n = f' <i>{sum(x for x, _ in b["sub"])}/{len(b["sub"])}</i>' if b["sub"] else ""
    head = f'<b class="code">{b["id"]}</b><span class="t">{b["title"]}{n}</span><span class="st {s}">{STATES[s]}{han}</span>'
    if not b["body"]:
        return f'<div class="task flat"{key} data-s="{s}">{head}</div>'
    return f'<details class="task"{key} data-s="{s}"><summary>{head}</summary><div class="body">{b["body"]}</div></details>'


def is_open(b):
    return isinstance(b, dict) and b["state"] != "done"


sections.append(sections.pop(0))   # cách cập nhật xuống cuối trang
nav = docs = ""
for key, title, blocks in sections:
    n = sum(map(is_open, blocks))
    nav += f'<a href="#{key}"><span>{html.escape(title)}</span>{f"<i>{n}</i>" if n else ""}</a>'
    docs += f'<section id="{key}"><h2>{html.escape(title)}</h2>{"".join(map(block, blocks))}</section>'
docs = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{anchors.get(m[1], m[1])}"', docs)
docs = re.sub(rf"<code>({CODE})</code>", lambda m: f'<a class="ma" href="#v-{m[1].lower()}">{m[1]}</a>', docs)
h1, lead = re.search(r"^\*\*Tình hình:\*\* (.+?)\. (.+)$", src, re.M).groups()
page = mau
for k, v in {
    "H1": html.escape(h1), "LEAD": re.sub("^<p>|</p>$", "", md(lead)), "OPEN": str(sum(map(is_open, tasks))),
    "DATE": re.search(r"^Cập nhật ([\d/]+)", src, re.M)[1], "NAV": nav, "DOCS": docs,
    "GANTT": gantt,
    "CHIPS": "".join(f'<button type="button" data-f="{s}" aria-pressed="false">{n} <i>{sum(t["state"] == s for t in tasks)}</i></button>'
                     for s, n in STATES.items()),
}.items():
    assert "{{" + k + "}}" in page, f"mẫu thiếu {k}"
    page = page.replace("{{" + k + "}}", v)
ids = set(re.findall(r'id="([^"]+)"', page))
missing = set(re.findall(r'href="#([^"${]+)"', page)) - ids
assert not missing, f"liên kết trong trang bị hỏng: {missing}"
KIND = {".webp": "image/webp", ".svg": "image/svg+xml"}   # nhúng hình để trang vẫn là một file
page = re.sub(r'src="(hinh/[^"]+)"', lambda m: f'loading="lazy" src="data:{KIND[Path(m[1]).suffix]};base64,{base64.b64encode((here / m[1]).read_bytes()).decode()}"', page)
(here / "ke-hoach.html").write_text(page)
if len(sys.argv) > 1:
    Path(sys.argv[1]).write_text(re.sub(r'<a href="(?!https?://|#)[^"]*">(.*?)</a>', r"\1", page))
print(f"{len(tasks)} mục, còn {sum(map(is_open, tasks))} việc")
