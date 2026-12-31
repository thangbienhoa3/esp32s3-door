#!/usr/bin/env -S uv run --quiet --script
# /// script
# dependencies = ["markdown==3.*"]
# ///
"""Dựng ke-hoach.html từ ke-hoach.md và ke-hoach.mau.html. Sửa file .md rồi chạy lại, không sửa tay file HTML.

`ke-hoach.py <file>` dựng thêm bản để đăng web: liên kết tới file trong máy thành chữ thường.
"""
import html
import json
import re
import sys
from pathlib import Path

import markdown
from markdown.extensions.toc import slugify_unicode

here = Path(__file__).parent
src = (here / "ke-hoach.md").read_text()
STATES = {"now": "Làm được ngay", "you": "Cần bạn mua hoặc chốt", "part": "Chờ hàng về để đo",
          "prev": "Chờ việc trước xong", "board": "Chờ có board", "done": "Đã xong"}
LABEL = {v: k for k, v in STATES.items()}
CODE = r"(?:MUA|MACH|KIEM|VO|FW|NHA|DIEN)-\d+"


def md(s):
    s = re.sub(r"(?<![(<])(https://[^\s)]+)(?=\s)", r"<\1>", s)
    return markdown.markdown(s, extensions=["tables", "sane_lists"], tab_length=2).replace("<table>", '<table class="stack">')


def task(mark, text, subs):
    m = re.match(rf"\*\*(?:({CODE})\. )?(.+?)[.:]?\*\*:? ?(?:\*([^*]+)\.\*(?: |$))?(.*)", text)
    assert m and (m[1] or mark == "x"), f"việc chưa có mã: {text[:60]}"
    assert not m[3] or m[3] in LABEL, f"nhãn lạ: {m[3]}"
    state = "done" if mark == "x" else LABEL[m[3]] if m[3] else "now"
    body = m[4] + "\n\n" + "\n".join(x[2:] for x in subs)
    return {"id": m[1] or "", "title": re.sub("^<p>|</p>$", "", md(m[2])), "state": state, "body": md(body)}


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
assert len(tasks) == len(re.findall(r"^\s*- \[[ x]\]", src, re.M)), "mất ô việc khi dựng HTML"
assert len(codes) == len(set(codes)), "trùng mã việc"
mau = (here / "ke-hoach.mau.html").read_text()
unknown = set(re.findall(rf"\b{CODE}\b", src + mau)) - set(codes)
assert not unknown, f"nhắc tới mã không có: {unknown}"


def block(b):
    if isinstance(b, str):
        return f'<div class="prose">{b}</div>'
    if isinstance(b, tuple):
        return f'<h3 id="{b[0]}">{html.escape(b[1])}</h3>'
    s = b["state"]
    key = f' id="v-{b["id"].lower()}"' if b["id"] else ""
    head = f'<b class="code">{b["id"]}</b><span class="t">{b["title"]}</span><span class="st {s}">{STATES[s]}</span>'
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
    "DONE": json.dumps([t["id"] for t in tasks if t["id"] and t["state"] == "done"]),
    "CHIPS": "".join(f'<button type="button" data-f="{s}" aria-pressed="false">{n} <i>{sum(t["state"] == s for t in tasks)}</i></button>'
                     for s, n in STATES.items()),
}.items():
    assert "{{" + k + "}}" in page, f"mẫu thiếu {k}"
    page = page.replace("{{" + k + "}}", v)
ids = set(re.findall(r'id="([^"]+)"', page))
missing = set(re.findall(r'href="#([^"${]+)"', page)) - ids
missing |= {a for a in re.findall(r'"((?:v|muc)-[\w-]+)",\[', page) if a not in ids}   # trạm trên bản đồ
assert not missing, f"liên kết trong trang bị hỏng: {missing}"
(here / "ke-hoach.html").write_text(page)
if len(sys.argv) > 1:
    Path(sys.argv[1]).write_text(re.sub(r'<a href="(?!https?://|#)[^"]*">(.*?)</a>', r"\1", page))
print(f"{len(tasks)} mục, còn {sum(map(is_open, tasks))} việc")
