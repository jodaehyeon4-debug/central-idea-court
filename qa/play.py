# v1.0 화면 찍기: python3 qa/play.py 폴더 [폭x높이 ...]
import asyncio, os, sys
from playwright.async_api import async_playwright
T='file://'+os.path.abspath('preview/index.html'); OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
SZ=[tuple(map(int,a.split('x'))) for a in sys.argv[2:]] or [(390,844)]
async def ff(pg,cond,n=220):
    for i in range(n):
        if await pg.evaluate(cond): return True
        await pg.evaluate("()=>{const s=document.querySelector('#vSkip');s&&s.click()}"); await pg.wait_for_timeout(60)
    print('  시간 초과', cond); return False
async def boot(b,w,h,errs,g='중',seen=True,extra=''):
    ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<900); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    if seen: await pg.add_init_script("if(!localStorage.getItem('ciCourt2_seenOpening'))localStorage.setItem('ciCourt2_seenOpening','true')")
    if extra: await pg.add_init_script(extra)
    await pg.goto(T); await pg.wait_for_timeout(900); return ctx,pg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h in SZ:
            errs=[]; t=f'{w}'; ctx,pg=await boot(b,w,h,errs)
            async def s(n): await pg.screenshot(path=f'{OUT}/{t}_{n}.png')
            await s('01title'); await pg.click('#tGrade [data-g="중"]'); await pg.click('#tStart'); await pg.wait_for_timeout(700); await s('02hub')
            await pg.evaluate("document.querySelector('#sHub').scrollTop=600"); await pg.wait_for_timeout(200); await s('03hub2'); await pg.evaluate("document.querySelector('#sHub').scrollTop=0")
            await pg.click('#hStory'); await pg.wait_for_timeout(3600); await pg.click('#dlg'); await pg.wait_for_timeout(200); await pg.click('#dlg'); await pg.wait_for_timeout(900); await s('10client')
            await ff(pg,"!document.querySelector('#board').classList.contains('hidden')"); await pg.wait_for_timeout(500); await s('11evidence')
            for i in (0,1,2): await pg.click(f'.ev[data-i="{i}"]')
            await pg.click('#bGo'); await pg.wait_for_timeout(1000); await s('12thread'); await pg.click('#bGo'); await pg.wait_for_timeout(300)
            await pg.click('.olist .opt[data-i="1"]'); await pg.wait_for_timeout(300); await s('13concept'); await pg.click('.olist .opt[data-i="0"]'); await pg.wait_for_timeout(200); await pg.click('#bn button'); await pg.wait_for_timeout(300)
            await pg.click('.olist .opt[data-i="0"]'); await pg.wait_for_timeout(900); await pg.click('.olist .opt[data-i="1"]'); await pg.wait_for_timeout(300); await s('14build')
            await pg.click('.olist .opt[data-i="0"]'); await pg.wait_for_timeout(900); await pg.click('.olist .opt[data-i="0"]'); await pg.wait_for_timeout(1400)
            await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.wait_for_timeout(500); await s('15cross'); await pg.click('#dCh .opt[data-v="3"]'); await pg.wait_for_timeout(300); await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.click('#dCh .opt[data-v="0"]')
            await pg.wait_for_timeout(300); await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.click('#dCh .opt[data-v="2"]'); await pg.wait_for_timeout(300); await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.wait_for_timeout(400); await s('16transfer'); await pg.click('#dCh .opt[data-v="0"]')
            await ff(pg,"!document.querySelector('#board').classList.contains('hidden')",400); await pg.wait_for_timeout(900); await s('17result')
            await pg.click('[data-own]'); await pg.wait_for_timeout(500); await s('18own'); await pg.click('#wCancel'); await pg.wait_for_timeout(400); await s('19hubafter')
            # 정식 재판
            await pg.click('#hFree'); await pg.wait_for_timeout(400); await pg.fill('#wText','날씨는 우리 생활에 영향을 준다.'); await pg.wait_for_timeout(500); await s('20write'); await pg.click('#wGo'); await pg.wait_for_timeout(500); await ff(pg,"!!document.querySelector('#vCard .w.concept')"); await pg.wait_for_timeout(300); await s('21read')
            await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.wait_for_timeout(400); await s('22ask'); await pg.click('#dCh .opt[data-v=fix]'); await pg.wait_for_timeout(500); await s('23fix'); await pg.click('.fr'); await pg.wait_for_timeout(300); await s('24frame')
            await pg.fill('#wText','사람들은 날씨에 따라 입는 옷과 먹는 음식을 바꾼다.'); await pg.click('#wGo'); await pg.wait_for_timeout(300); await ff(pg,"!!document.querySelector('#dCh .opt')"); await pg.wait_for_timeout(300); await s('25pass'); await pg.click('#dCh .opt[data-v=go]')
            await ff(pg,"document.querySelector('#wReport').classList.contains('on')",400); await pg.wait_for_timeout(900); await s('26report'); 
            for k,y in enumerate((520,1040)): await pg.evaluate(f"document.querySelector('#wReport .sheet').scrollTop={y}"); await pg.wait_for_timeout(150); await s(f'27report{k}')
            await pg.evaluate("document.querySelector('[data-tab=p2]').click()"); await pg.wait_for_timeout(200); await s('28better'); await pg.evaluate("document.querySelector('[data-tab=p3]').click()"); await pg.wait_for_timeout(200); await s('29pyp')
            await pg.evaluate("document.querySelector('[data-tab=p1]').click();document.querySelector('#rPic').click()"); await pg.wait_for_timeout(1200); await s('30pic'); await pg.click('#pX'); await pg.wait_for_timeout(300); await pg.click('#rHub'); await pg.wait_for_timeout(500)
            for m in ('evidence','judgeplay'):
                await pg.click(f'[data-mode={m}]'); await pg.wait_for_timeout(300); await ff(pg,"!!document.querySelector('#dCh button')"); await pg.wait_for_timeout(500); await s('40'+m); await pg.click('#vBack'); await pg.wait_for_timeout(500)
            for k in ('cases','codex','records','teacher'):
                await pg.click(f'[data-go={k}]'); await pg.wait_for_timeout(500); await s('50'+k)
                if k!='teacher': await pg.evaluate("document.querySelector('#bBody').scrollTop=900"); await pg.wait_for_timeout(200); await s('51'+k); await pg.click('#bBack'); await pg.wait_for_timeout(400)
            await pg.fill('#cT','사람들은 날씨에 따라 옷을 바꾼다.\n물은 중요하다.'); await pg.click('#cGo'); await pg.wait_for_timeout(300); await pg.click('[data-a="2"]'); await s('60class'); await pg.click('#kO'); await pg.wait_for_timeout(600); await s('61classopen'); await pg.click('#bBack'); await pg.wait_for_timeout(300)
            await pg.fill('#qTp','우리 지역의 물길'); await pg.fill('#qRl','물, 이용, 생활'); await pg.click('[data-p=kc] [data-v="4"]'); await pg.click('#qGo'); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#qOut').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200); await s('62case'); await pg.click('#qTry'); await pg.wait_for_timeout(500); await s('63caseopen'); await pg.click('#wCancel'); await pg.wait_for_timeout(300)
            await pg.click('#hSet'); await pg.wait_for_timeout(500); await s('70set')
            print(w,h,'오류',errs[:5]); await ctx.close()
        await b.close()
asyncio.run(main())
