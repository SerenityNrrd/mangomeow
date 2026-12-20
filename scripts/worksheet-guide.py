"""Build both teacher downloads from the real Chromium printouts. See render-worksheets.cjs."""
import json
import math
from pathlib import Path
import sys

import pymupdf as pdf

root = Path(sys.argv[1])
out = Path("downloads")
skills = json.loads((root / "skills.json").read_text())
stages = json.loads((root / "stages.json").read_text())
number = 5461
site = "https://meow.nrrdy.net"
ink, teal, plum = (0.07, 0.18, 0.19), (0, 0.35, 0.32), (0.43, 0.22, 0.38)
paper, line = (0.94, 0.96, 0.95), (0.66, 0.73, 0.72)

def label(page, x, y, text, size, width, color=ink, bold=True):
    font = "hebo" if bold else "helv"
    text = text.replace("’", "'")
    size = min(size, width / pdf.get_text_length(text, fontname=font, fontsize=1))
    page.insert_text((x, y), text, fontname=font, fontsize=size, color=color)

def preview(page, source, i, rect):
    page.draw_rect(rect, fill=(1, 1, 1), color=line, width=0.65)
    page.show_pdf_page(rect, source, i)

# The poster uses one practice cover per unit. Continuous rows keep the image
# small enough to zoom on phones. Each caption names its grade.
width, height = 314, 486
cols = 12
poster = pdf.open()
board = poster.new_page(width=cols * width + 40, height=math.ceil(len(skills)/cols)*height + 162)
board.draw_rect(board.rect, color=None, fill=paper)
label(board, 28, 70, "MangoMeow    /    Worksheets by grade", 46, 1600)
label(board, 30, 114, f"Pre-K1 to Grade 12    ·    {len(skills)} units    ·    Practice set {number}    ·    Zoom in to see each worksheet. Find the full set at meow.nrrdy.net/worksheet", 25, 3500, teal, False)

guide = pdf.open()
toc = []
index = 0
for level, stage in enumerate(stages):
    units = [(i, s) for i, s in enumerate(skills) if s["stage"] == stage["id"]]
    toc.append([1, stage["title"], len(guide) + 1])
    slot = 0
    for i, skill in units:
        title = skill["title"]
        x, y = 28 + index % cols * width, 150 + index // cols * height
        index += 1
        color = teal if level % 2 == 0 else plum
        label(board, x, y+15, stage["title"].upper(), 15, 292, color)
        label(board, x, y+39, title, 19, 292)
        for kind in ("practice", "test"):
            stem = f"{i:03}{kind[0]}"
            data = json.loads((root / f"{stem}.json").read_text())
            assert data["id"] == skill["id"] and f"Set {number}" in data["title"]
            assert not data["bad"] and not data["imgs"], stem
            link = f"{site}/worksheet?unit={skill['id']}&kind={kind}&set={number}"
            with pdf.open(root / f"{stem}.pdf") as src:
                if kind == "practice":
                    preview(board, src, 0, pdf.Rect(x, y+48, x+298, y+469))
                for n, original in enumerate(src):
                    assert original.get_text(clip=pdf.Rect(0, 0, 595, 804)).strip(), (stem, n)
                    if slot % 16 == 0:
                        page = guide.new_page(width=920, height=1440)
                        page.draw_rect(page.rect, color=None, fill=paper)
                        label(page, 26, 39, f"{stage['title']}    /    Worksheets and tests", 24, 650)
                        label(page, 26, 61, f"Set {number}    ·    Choose a preview to open its printable set. Use the bookmarks to jump to a grade.", 12, 655, teal, False)
                        label(page, 760, 38, "MangoMeow", 19, 118, teal)
                        label(page, 760, 60, f"Teacher guide   /   {len(guide)}", 12, 140, ink, False)
                    if kind == "practice" and n == 0:
                        toc.append([2, title, len(guide)])
                    left, top = 26 + slot % 4 * 220, 83 + (slot % 16 // 4) * 336
                    label(page, left, top+10, title, 11.5, 204)
                    label(page, left, top+25, f"{kind.title()}    ·    {n+1} of {len(src)}", 10, 202, teal if kind == 'practice' else plum)
                    preview(page, src, n, pdf.Rect(left, top+31, left+206, top+322))
                    page.insert_link({"kind": pdf.LINK_URI, "from": pdf.Rect(left, top, left+206, top+322), "uri": link})
                    slot += 1
    print(stage["title"], slot, "pages", flush=True)
assert index == len(skills)
guide.set_toc(toc)
guide.set_metadata({"title": "MangoMeow | Worksheets and tests by grade", "author": "MangoMeow"})
board.get_pixmap(matrix=pdf.Matrix(.46, .46), clip=pdf.Rect(17, 140, 1580, 1120)).save(
    out / "MangoMeow-worksheets-preview.jpg", jpg_quality=86)
board.get_pixmap().save(out / "MangoMeow-worksheets.jpg", jpg_quality=88)
guide.save(out / "MangoMeow-worksheets.pdf", garbage=4, deflate=True, use_objstms=1)
