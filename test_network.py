"""Cross-site checks. Place the three DarkPawPet repositories side by side.
Serve their static source locally through browser routing (no live writes or external requests).
Run: CHROMIUM=/usr/bin/chromium python test_network.py
"""
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from xml.etree import ElementTree
import json, mimetypes, os
from playwright.sync_api import sync_playwright

parent=Path(__file__).resolve().parent.parent
sites={sub:parent/repo for sub,repo in {
    'names':'pet-name-generator','breeds':'pet-breed-guides','tools':'pet-collar-tools'
}.items()}
def serve(route):
    u=urlsplit(route.request.url)
    sub=u.hostname.split('.')[0]
    if u.hostname=='cdn.shopify.com':
        route.fulfill(content_type='image/svg+xml', body='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"/>')
        return
    if sub not in sites or u.hostname!=f'{sub}.darkpawpet.com':
        route.abort();return
    p=sites[sub]/u.path.lstrip('/')
    if p.is_dir():p=p/'index.html'
    if not p.is_file():route.fulfill(status=404,body='Not found');return
    route.fulfill(path=str(p),content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream')

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    ctx=b.new_context(viewport={'width':390,'height':900})
    ctx.route('**/*',serve)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('https://names.darkpawpet.com/')
    page.locator('.dp-consent [data-choice=no]').click()
    page.select_option('#pet','Cat')
    page.select_option('#sort','az')
    page.fill('#search','lu')
    assert page.locator('#results h3').all_text_contents()==sorted(page.locator('#results h3').all_text_contents())
    page.fill('#search','Luna')
    page.locator('#results .saved').click()
    page.click('#favorites')
    assert page.input_value('#pet')=='Cat' and page.locator('#results h3').inner_text()=='Luna'
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}})")
    page.click('#copyFavorites')
    assert page.evaluate('window.copied')=='Luna'
    page.locator('#results .cardActions button').click()
    assert page.inner_text('#chosen')=='Luna'
    page.click('#taglink')
    page.wait_for_selector('#tagName')
    assert page.input_value('#tagName').lower()=='luna'
    page.goto('https://names.darkpawpet.com/short-pet-names/')
    assert page.locator('a[href*="name="]').count()==30
    page.locator('a[href*="name=Finn"]').click()
    page.wait_for_selector('#chosen')
    assert page.inner_text('#chosen')=='Finn' and page.is_checked('#short')
    assert 'name=' not in page.url
    page.click('#taglink')
    page.wait_for_selector('#pet')
    assert page.input_value('#pet').lower()=='finn'
    page.goto('https://breeds.darkpawpet.com/')
    page.fill('#search','mini dachshund')
    assert page.locator('[data-breed]:visible h3').all_text_contents()==['Dachshund']
    page.fill('#search','Chihuahua')
    page.locator('[data-breed]:visible a').click()
    page.wait_for_selector('#goal')
    page.select_option('#goal','harness')
    page.select_option('#unit','cm')
    page.fill('#neck','34')
    page.fill('#chest','50')
    page.select_option('#unit','in')
    page.select_option('#unit','cm')
    assert float(page.input_value('#chest'))==50
    page.click('#submit')
    page.wait_for_selector('#prefillNote',state='visible')
    assert page.input_value('#chest')=='50' and page.input_value('#neck')=='34'
    assert page.input_value('#units')=='cm' and 'chest=' not in page.url and 'neck=' not in page.url
    assert page.locator('.hMatch').count()==4
    first=page.locator('.hMatch select').first
    first.select_option(index=1)
    color=first.input_value()
    page.fill('#chest','50.1')
    assert page.locator('.hMatch select').first.input_value()==color
    page.click('#reset')
    assert page.is_hidden('#prefillNote') and page.input_value('#chest')==''
    page.goto('https://tools.darkpawpet.com/dog-harness-size-calculator.html?unit=in&chest=120&neck=13')
    assert page.input_value('#chest')=='' and page.input_value('#neck')=='13'
    page.goto('https://breeds.darkpawpet.com/devon-rex/')
    assert page.is_hidden('#goalRow')
    page.select_option('#unit','cm')
    page.fill('#neck','24')
    page.fill('#chest','32')
    page.click('#submit')
    page.wait_for_selector('#catMatches .hMatch')
    assert page.input_value('#catNeck')=='24' and page.input_value('#catChest')=='32'
    assert page.locator('#catMatches a').count()==4
    page.goto('https://breeds.darkpawpet.com/chihuahua/')
    page.select_option('#unit','cm')
    page.fill('#neck','24')
    page.click('#submit')
    page.wait_for_selector('#matches .match')
    assert page.input_value('#measure')=='24'
    # Validate canonical URLs, sitemap completeness, same-host links and overflow.
    count=0
    for sub,root in sites.items():
        sitemap={e.text for e in ElementTree.parse(root/'sitemap.xml').findall('.//{*}loc')}
        local=set()
        for p in root.rglob('*.html'):
            path=p.relative_to(root).as_posix()
            path=path[:-len('index.html')] if path.endswith('index.html') else path
            local.add(f'https://{sub}.darkpawpet.com/'+path)
        assert local==sitemap,(sub,local^sitemap)
        for width in [320,1280]:
            page.set_viewport_size({'width':width,'height':850})
            for url in sorted(sitemap):
                page.goto(url)
                assert page.locator('h1').count()==1
                assert page.get_attribute('link[rel=canonical]','href')==url
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(url,width)
                assert page.locator('main').count()==1
                assert page.evaluate("""()=>[...document.querySelectorAll('a[href]')].every(a=>!a.href.startsWith('javascript:'))""")
                count+=1
    assert not errors,errors
    b.close()
print(f'Cross-site handoffs, favorites, privacy cleanup and {count} page/viewport checks passed.')
