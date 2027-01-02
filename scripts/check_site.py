"""Run with Python 3, Pillow, lxml, Node, ffprobe and Playwright Chromium (see check_home.py) before deployment."""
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
    check(paths==set((page.parent/"assets/videos").glob("*.mp4")) and len(paths)==len(videos) and paths, a+" videos")
    check((root/i).is_file(), i)
    for v in videos:
        check(v.get("aria-label") and v.get("poster") and v.get("controls") is not None, a+" replay")
    library = h
    if h.xpath('//*[@id="phases"]'):
        check(h.xpath("//header//a[@class='libraryTab']") and len(h.xpath("//*[@id='phases']//*[@class='pose']/svg"))==7,a+" library and drawings")
        library=html.parse(str(root/"movement/attack/index.html"))
        ids=[e.get("id") for e in h.xpath("//main/*[@id]")]
        expected=["overview","reconstruction"]+(["technique"] if h.xpath('//article[@class="lesson"]') else [])+["phases","what-we-learned"]
        check(ids==expected,a+" section order")
        check(h.xpath('//nav[@class="page-nav"]/a/@href')==["#"+i for i in ids[1:] if h.xpath(f'//*[@id="{i}"]/h2')],a+" navigation")
        check(0<=len(h.xpath('//article[@class="lesson"]'))<=4,a+" findings")
        check(str(n)+" ATTACKS" in h.xpath('//*[@id="overview"]')[0].text_content().upper(),a+" action count")
        check(len(videos)==min(5,int(n)) if a in {"A001","A002"} else bool(videos),a+" selected replays")
        check(h.xpath('//*[@id="clean"]') and not h.xpath('//*[@id="marks"]'),a+" video toggle only")
        for v in videos:
            clean=page.parent/v.get("data-clean")
            check(clean.is_file() and clean.name==Path(v.get("src")).name,clean)
            def media(f):
                return subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height,avg_frame_rate,nb_frames,duration","-of","csv=p=0",str(f)])
            check(media(clean)==media(page.parent/v.get("src")),str(clean)+" timing")
        for phase in range(1,8):
            check(h.xpath(f'//a[@id="step{phase}" and @href="../../movement/attack/#phase{phase}"]'),(a,phase,"link"))
            check(library.xpath(f'//*[@id="phase{phase}"]//a[@href="../../athletes/{a}/#step{phase}"]'),(a,phase,"return"))
    else:
        check(len(videos)==int(n),a+" legacy replays")
    for phase in range(1,8):
        articles=library.xpath(f'//article[@id="phase{phase}"]')
        check(len(articles)==1 and len(articles[0].xpath('.//*[@class="why"]'))==4, (a,phase))
    check(not h.xpath('//svg[not(@aria-label) and not(@aria-hidden)]'),a+" diagram")
    print(a, n, "attacks,",len(videos),"replays,",len(h.xpath('//svg[@aria-label]')), "labelled diagrams")
home=html.parse(str(root/'index.html'))
check(home.xpath('//header//a[@href="movement/attack/"]'),"library navigation")
for p in files:
    check(p.suffix.lower() not in {".csv",".zip",".json",".py",".md"},"private artifact "+str(p))
    if p.suffix in {".js",".html",".css"}:
        check(not re.search(r"drive[.]google[.]com|libfile_|/workspace/|volleyball-biomechanics-research",p.read_text(),re.I),p)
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
        for ref in h.xpath("//@src|//@poster|//@href|//@data-src|//@data-clean|//@data-plain|//@data-poster"):
            if "://" in ref: continue
            path,_,frag=ref.partition("#")
            f=(p.parent/path if path else p).resolve()
            if f.is_dir(): f=f/"index.html"
            check(root.resolve() in f.parents and f.is_file(),(p,ref))
            if frag: check(frag in html.parse(str(f)).xpath("//@id"),(p,ref))
print("PASS",len(files),"files",sum(f.stat().st_size for f in files),"bytes")
for who in ("A001","A002","A003"):
    study = html.parse(str(root/"athletes"/who/"index.html"))
    check(len(study.xpath('//div[@class="phaseTiles"]/a/span[@class="pose"]/img')) == 7,who+" phase strip")
    for idx in range(1,8):
        check(study.xpath(f'//*[@id="step{idx}"]/b[text()]'),(who,idx,"caption"))
print('PASS shared athlete layout and phase links')

# A layout regression must stop the same release check as a missing replay.
import sys
subprocess.run([sys.executable, str(Path(__file__).with_name('check_home.py'))], check=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('check_study_layout.py'))], check=True)
