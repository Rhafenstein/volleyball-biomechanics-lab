"""Run with Python 3, Pillow, lxml, Node and ffprobe before deployment."""
from pathlib import Path
from lxml import html
import subprocess, json, re
from PIL import Image

root = Path(__file__).resolve().parents[1] / "dist"
files = sorted(p for p in root.rglob("*") if p.is_file())
def check(ok, detail):
    if not ok:
        raise ValueError(detail)

manifest = (root/"athletes.js").read_text()
entries = re.findall(r"id:\s*'([^']+)'[^}]*attacks:\s*(\d+)[^}]*image:\s*'([^']+)'", manifest)
folders = {p.name for p in (root/"athletes").iterdir() if p.is_dir()}
check(folders and len(folders)==len(entries) and {a for a,n,i in entries}==folders, "Check roster and study directories")
for a,n,i in entries:
    page = root/"athletes"/a/"index.html"
    h = html.parse(str(page))
    videos = h.xpath("//video")
    paths = {page.parent/v.get("src") for v in videos}
    check(paths==set((page.parent/"assets/videos").glob("*.mp4")) and len(paths)==int(n)==len(videos) and paths, a+" videos")
    check((root/i).is_file(), i)
    for v in videos:
        check(v.get("aria-label") and v.get("poster") and v.get("controls") is not None, a+" replay")
    for phase in range(1,8):
        articles=h.xpath(f'//article[@id="phase{phase}"]')
        check(len(articles)==1 and len(articles[0].xpath('.//*[@class="why"]'))==4, (a,phase))
    check(not h.xpath('//svg[not(@aria-label) and not(@aria-hidden)]'),a+" diagram")
    print(a, n, "replays,",len(h.xpath('//svg[@aria-label]')), "labelled diagrams")
for p in files:
    if p.suffix == ".js":
        subprocess.run(["node","--check",str(p)],check=True)
    if p.suffix == ".jpg":
        with Image.open(p) as im:
            im.load()
    if p.suffix == ".mp4":
        v=json.loads(subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_entries","stream=codec_name,nb_read_frames","-of","json",str(p)]))["streams"]
        check(len(v)==1 and v[0]["codec_name"]=="h264" and int(v[0]["nb_read_frames"])>0,p)
        data=p.read_bytes()
        check(data.index(b"moov")<data.index(b"mdat"),p)
        print(p.name,v[0]["nb_read_frames"],"frames")
    if p.suffix == ".html":
        h=html.parse(str(p))
        ids=h.xpath("//@id")
        check(len(ids)==len(set(ids)) and not h.xpath("//img[not(@alt)]"),p)
        for ref in h.xpath("//@src|//@poster|//@href|//@data-src"):
            if "://" in ref: continue
            path,_,frag=ref.partition("#")
            f=(p.parent/path if path else p).resolve()
            if f.is_dir(): f=f/"index.html"
            check(root in f.parents and f.is_file(),(p,ref))
            if frag: check(frag in html.parse(str(f)).xpath("//@id"),(p,ref))
print("PASS",len(files),"files",sum(f.stat().st_size for f in files),"bytes")
