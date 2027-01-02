"""Homepage release checks. Install with python -m pip install playwright
and python -m playwright install chromium, or set VBL_CHROMIUM to a local executable.
Run with no arguments for dist, or pass the deployed homepage URL to check it.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright

SIZES = [
    (320,568), (360,800), (390,844), (430,932), (568,320), (667,375),
    (740,600), (760,1024), (761,1024), (768,1024), (844,390), (960,650),
    (961,650), (1024,480), (1024,768), (1280,720), (1440,900), (1920,1080),
    (1151,850), (559,785), (560,785), (650,890), (320,480), (375,667),
]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

@contextmanager
def local_site():
    root = Path(__file__).resolve().parents[1] / "dist"
    handler = partial(QuietHandler, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()

CHECK = """() => {
    const box = el => el.getBoundingClientRect(), errors = [];
    window.scrollTo({top:0,behavior:'instant'});
    if (document.documentElement.scrollWidth > innerWidth) errors.push('horizontal overflow');
    const hero = document.querySelector('.hero .cta');
    const library = document.querySelector('main .cta[href="movement/attack/"]');
    const a = box(hero), b = box(library), roster = box(document.querySelector('#roster'));
    if (a.bottom > innerHeight || a.top < 0) errors.push('hero action outside viewport');
    if (b.top < roster.bottom || b.top < a.bottom) errors.push('library action overlaps content');
    if (Math.abs(b.left - roster.left) > 1) errors.push('library action off grid');
    const cards = [...document.querySelectorAll('.study b')].map(box);
    if (cards.some(c => Math.abs(c.left - cards[0].left) > 1)) errors.push('study actions misaligned');
    for (const el of document.querySelectorAll('a:not(.skip),input:not([hidden]),.study b')) {
        el.scrollIntoView({block:'center',behavior:'instant'});
        const r = box(el), label = el.outerHTML.slice(0,75);
        const target = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if (!target || !el.contains(target)) errors.push('obstructed '+label);
        if (r.height < 43.99 || r.width < 43.99) errors.push('small target '+label);
    }
    return errors;
}"""

def run(url):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('VBL_CHROMIUM'),
                                    args=['--disable-gpu'])
        page = browser.new_page(reduced_motion='reduce')
        failures = []
        page.on('pageerror', lambda error: failures.append(str(error)))
        page.goto(url, wait_until='load')
        page.evaluate('document.fonts.ready')
        total = page.locator('.study').count()
        if total < 2:
            raise RuntimeError('Both published athletes must be present')
        for count in range(3):
            page.evaluate("""n => {
                if(n) localStorage.setItem('vbl:A00'+n,n===1?'#technique':'#phases');
                window.dispatchEvent(new Event('pageshow'));
            }""", count)
            if page.locator('.resume').count() != count:
                failures.append(f'Expected {count} resume actions')
            for width, height in SIZES:
                page.set_viewport_size(dict(width=width, height=height))
                errors = page.evaluate(CHECK)
                if errors:
                    failures.append(f'{width}x{height} saved={count}: {errors}')
        for term, expected in [('fornal',1),('vbl-no-such-athlete',0),('',total)]:
            page.locator('#filter').fill(term)
            if page.locator('.study').count() != expected:
                failures.append(f'Wrong search result count for {term!r}')
        page.locator('.hero .cta').click(timeout=4000)
        if not page.url.endswith('#studies'):
            failures.append('Explore athletes did not open the index')
        browser.close()
        if failures:
            raise RuntimeError('\n'.join(failures))
        print(f'PASS {len(SIZES)*3} homepage layouts, search and navigation')

if __name__ == '__main__':
    if len(sys.argv) > 1:
        run(sys.argv[1])
    else:
        with local_site() as url:
            run(url)
