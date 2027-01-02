"""Check phone navigation and desktop restoration in the existing release suite."""
import os
import sys
from playwright.sync_api import sync_playwright
from check_home import local_site

SIZES = [(390,844), (844,390), (320,568), (360,800), (430,932), (768,1024),
         (960,730), (961,730), (1440,900), (390,844)]

def check(condition, message):
    if not condition:
        raise RuntimeError(message)

def run(url):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('VBL_CHROMIUM'),
                                    args=['--disable-gpu'])
        for code in ('A001', 'A002', 'A003'):
            page = browser.new_page(viewport=dict(width=390,height=844),
                                    reduced_motion='reduce',has_touch=True)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(url.rstrip('/')+'/athletes/'+code+'/', wait_until='domcontentloaded')
            page.evaluate('document.fonts.ready')
            page.evaluate('window.originalReplay = document.querySelector(".clip video")')
            links = page.locator('.page-nav a')
            check(2<=links.count()<=4,code+' section count')
            for w,h in SIZES:
                name = f'{code} {w}x{h}'
                page.set_viewport_size(dict(width=w,height=h))
                narrow = w <= 960
                selector = 'body > header + nav.page-nav' if narrow else 'main > .page-nav'
                page.wait_for_selector(selector,timeout=4000)
                page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                page.wait_for_timeout(100)
                check(page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow')
                check(page.evaluate('window.originalReplay===document.querySelector(".clip video")'),name+' replaced player')
                if narrow:
                    check(page.evaluate("""() => Math.abs(document.querySelector('header').getBoundingClientRect().bottom -
                         document.querySelector('.page-nav').getBoundingClientRect().top)<2"""),name+' initial position')
                for i in [*range(1,links.count()),0]:
                    link = links.nth(i)
                    if narrow:
                        rect = link.bounding_box()
                        check(rect['height']>=44 and rect['width']>=44,name+' target size')
                        link.tap(timeout=4000)
                    else:
                        link.click(timeout=4000)
                    page.wait_for_function("""i => {
                        const a = document.querySelectorAll('.page-nav a')[i];
                        const title = document.querySelector(a.hash+' h2').getBoundingClientRect();
                        const rail = a.parentNode.getBoundingClientRect();
                        return location.hash===a.hash && a.hasAttribute('aria-current') &&
                          title.top>=rail.bottom-1 && title.top<innerHeight &&
                          (innerWidth>960 || Math.abs(rail.top)<2);
                    }""",arg=i,timeout=3500)
            check(not errors,str(errors))
            page.close()
            print('PASS',code,'section taps, sticky navigation, responsive transitions and desktop clicks')
        browser.close()

if __name__ == '__main__':
    if len(sys.argv)>1:
        run(sys.argv[1])
    else:
        with local_site() as address:
            run(address)
