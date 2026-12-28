"""Audit the eight retained PDFs and optionally all 80 generated combinations."""
from pathlib import Path
import json
import sys
import re
import platform
import pypdf
import pymupdf

root = Path(__file__).resolve().parents[1]
evidence = Path(sys.argv[1]) if len(sys.argv)>1 else root / "evidence"
projects = json.loads((root / "input/resume.json").read_text(encoding="utf-8"))["projects"]
groups = {"all": ("321",15), "data": ("31",10), "research": ("21",12), "interaction": ("32",10)}
compact = lambda s: re.sub(r"\s+", "", s)
print("Python", platform.python_version(), "PyMuPDF", pymupdf.VersionBind, "pypdf", pypdf.__version__)

def check(file, lang, skill, expanded):
    ids, month_count = groups[skill]
    with pymupdf.open(file) as doc:
        assert len(doc)==1, (file.name, len(doc))
        page = doc[0]
        w, h = page.rect.width, page.rect.height
        assert abs(w-595.28)<1 and abs(h-841.89)<1
        text = page.get_text()
        body = compact(text)
        assert not doc.metadata.get("author") and "file:/" not in text.lower()
        assert not any(x in body for x in ["PrintCV","打印简历","查看证据","收起证据","Evidence","Closeevidence","中文","file:///"])
        assert ("沈知遥" if lang=="zh" else "ZhiyaoShen") in body
        expected = (f"{len(ids)}个项目·{month_count}个月" if lang=="zh" else
                    f"{len(ids)}projects·{month_count}months")
        assert expected in body, (file.name,expected)
        for p in projects:
            key = p["id"][1:]
            for field, included in (("name",key in ids),("summary",key in ids),
                                    ("proof",key in expanded),("detail",key in expanded)):
                assert (compact(p[field][lang]) in body)==included, (file.name,key,field)
            assert (p["id"] in body)==(key in ids)
        boxes = [b[:4] for b in page.get_text("blocks") if b[6]==0]
        assert boxes and all(25<x0<x1<w-25 and 25<y0<y1<h-25 for x0,y0,x1,y1 in boxes),file.name
        assert not page.get_links()
        if lang=="en" and skill=="data" and expanded=="3":
            other = pypdf.PdfReader(file).pages[0].extract_text()
            for s in (other,text):
                assert "Traffic model" in s and "Route design" not in s
                assert "Sailing comparison" not in s and "R2" not in s
            print("SEARCH", file.name, "PyMuPDF + pypdf: Traffic model yes / Route design no / R2 no")
        print("PASS",file.name, "1 page",round(w,2),round(h,2),"pt",skill,ids,month_count,
              "open",expanded or "none","content and text bounds OK")

for browser in ("chrome","edge"):
    for suffix in ("data","narrow"):
        check(evidence / f"{browser}-{suffix}.pdf","en","data","3")
    for lang in ("zh","en"):
        check(evidence / f"{browser}-all-{lang}.pdf",lang,"all","321")
print("PASS 8 retained PDFs")
if len(sys.argv)>2:
    n = 0
    for channel in ("chrome","msedge"):
        for lang in ("zh","en"):
            for skill,(ids,_) in groups.items():
                for mask in range(1<<len(ids)):
                    opened = "".join(c for i,c in enumerate(ids) if mask & (1<<i))
                    file = f"{channel}_{lang}_{skill}_{opened or 'none'}.pdf"
                    check(Path(sys.argv[2])/file,lang,skill,opened)
                    n += 1
    assert n==80
    print("PASS",n,"additional generated print states")
