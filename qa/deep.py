# v1.0 깊은 점검: 모든 사건·판결·예외 상황
import asyncio, os, re, json, random, base64
from playwright.async_api import async_playwright
T='file://'+os.path.abspath('preview/index.html'); bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('  실패',m)
async def boot(b,errs,extra='',g='중',w=390,h=844,url=T,**k):
    ctx=await b.new_context(viewport={'width':w,'height':h},**k); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('dialog',lambda d: errs.append('dialog '+d.message))
    await pg.add_init_script("try{localStorage.setItem('ciCourt2_seenOpening','true')}catch(e){};"+extra); await pg.goto(url); await pg.wait_for_timeout(300)
    if g: await pg.click(f'#tGrade [data-g="{g}"]'); await pg.click('#tStart'); await pg.wait_for_timeout(450)
    return ctx,pg
async def ff(pg,cond,t=300):
    for i in range(t):
        if await pg.evaluate(cond): return True
        await pg.evaluate("document.querySelector('#vSkip').click()"); await pg.wait_for_timeout(40)
    return False
HAS="!!document.querySelector('#dCh button')&&document.querySelector('#board').classList.contains('hidden')"; REP="document.querySelector('#wReport').classList.contains('on')"
async def trial(pg,t,sel='#hFree'):
    if sel: await pg.click(sel); await pg.wait_for_timeout(120)
    await pg.fill('#wText',t); await pg.click('#wGo'); await pg.wait_for_timeout(100)
async def finish(pg):
    for _ in range(4):
        if not await ff(pg,f"({HAS})||({REP})"): return False
        if await pg.evaluate(REP): return True
        await pg.click('#dCh [data-v=go]'); await pg.wait_for_timeout(60)
    return await pg.evaluate(REP)
async def ep(pg,i,wrong):
    await pg.evaluate(f"document.querySelector('[data-ep=\"{i}\"]').click()"); BV="!document.querySelector('#board').classList.contains('hidden')"
    ok(await ff(pg,BV),f'사건{i+1} 증거 단계'); D=await pg.evaluate(f"(()=>{{const e=CI_STORY.EP[{i}];return {{ev:e.ev.map(x=>x[3]),con:e.con.opts.map(x=>x[1]),build:e.build.map(b=>b[1].map(x=>x[1])),cross:e.cross.map(c=>c[2]),tr:e.tr.opts.map(x=>x[1])}}}})()")
    good=[k for k,v in enumerate(D['ev']) if v]; no=[k for k,v in enumerate(D['ev']) if not v]
    if wrong and no:
        for k in good[:2]+no[:1]: await pg.click(f'.ev[data-i="{k}"]')
        await pg.click('#bGo'); await pg.wait_for_timeout(60); ok(await pg.evaluate("document.querySelector('#bSay').className=='bad'"),'틀린 증거 안내'); await pg.click(f'.ev[data-i="{no[0]}"]'); await pg.click(f'.ev[data-i="{good[2]}"]')
    else:
        for k in good[:3]: await pg.click(f'.ev[data-i="{k}"]')
    await pg.click('#bGo'); await pg.wait_for_timeout(60); await pg.click('#bGo'); await pg.wait_for_timeout(60)
    for k,v in sorted(enumerate(D['con']),key=lambda x:(bool(x[1]) if wrong else not x[1])):
        await pg.evaluate(f"document.querySelector('.olist .opt[data-i=\"{k}\"]').click()")
        if v: break
    await pg.click('#bn button'); await pg.wait_for_timeout(80)
    for b in D['build']:
        for k,v in sorted(enumerate(b),key=lambda x:(bool(x[1]) if wrong else not x[1])):
            await pg.evaluate(f"document.querySelector('.olist .opt[data-i=\"{k}\"]').click()")
            if v: break
        await pg.wait_for_timeout(1250)
    for c in D['cross']:
        opts=([k for k in range(4) if k not in c][:1] if wrong else [])+c[:1]
        for k in opts: ok(await ff(pg,HAS),f'사건{i+1} 반대신문'); await pg.click(f'#dCh [data-v="{k}"]'); await pg.wait_for_timeout(60)
    for k,v in sorted(enumerate(D['tr']),key=lambda x:(bool(x[1]) if wrong else not x[1])):
        ok(await ff(pg,HAS),f'사건{i+1} 옮겨 보기'); await pg.click(f'#dCh [data-v="{k}"]'); await pg.wait_for_timeout(60)
        if v: break
    ok(await ff(pg,"!!document.querySelector('.res')",500),f'사건{i+1} 결과'); s=await pg.evaluate(f"JSON.parse(localStorage.ciCourt2_profile).story['e{i+1}'].s"); ok(s==(3 if not wrong else 1) or wrong and s<3,f'사건{i+1} 별 {s}'); await pg.click('[data-hub]'); await pg.wait_for_timeout(350); return s
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        # 1 여섯 사건
        for wrong in (False,True):
            ctx,pg=await boot(b,errs); ss=[await ep(pg,i,wrong) for i in range(6)]; print('별',ss)
            ok(await pg.evaluate("JSON.parse(localStorage.ciCourt2_profile).badges.includes('storyAll')"),'여섯 사건 배지'); await ctx.close()
        # 2 학년별 판결 + 화면 넘침
        S=['물의 순환과 날씨','오늘 급식은 맛있었다.','물은 중요하다.','동물은 먹이를 찾기 위해 움직인다.','사람들은 날씨에 따라 입는 옷을 바꾼다.','공동체의 규칙은 구성원의 행동을 조절하여 모두가 안전하게 살아가도록 돕는다.','왜 비가 올까?','우리는 물을 아껴 써야 한다.','ㅋㅋㅋㅋㅋㅋ','<img src=x onerror=alert(1)>은 환경을 바꾼다.','모든 사람은 항상 행복하다. 그리고 좋다. 또 좋다.']
        for g in ('저','중','고'):
            ctx,pg=await boot(b,errs,g=g,w=340,h=640)
            for t in S:
                await trial(pg,t); ok(await finish(pg),f'{g} 판결문: {t}'); await pg.wait_for_timeout(60)
                r=await pg.evaluate("(()=>{const s=document.querySelector('#wReport .sheet');const out=[];for(const p of ['p1','p2','p3']){const b=document.querySelector(`[data-tab=${p}]`);if(!b)continue;b.click();if(s.scrollWidth>s.clientWidth+1)out.push(p+' 넘침')}if(/undefined|NaN|null|\\[object/.test(s.textContent))out.push('이상한 글자');return out})()"); ok(not r,f'{g} {t} {r}')
                await pg.evaluate("document.querySelector('#rHub').click()"); await pg.wait_for_timeout(300)
            await ctx.close()
        # 3 재판 중 고쳐 쓰기: 재심→고침→합격, 기회 소진, 취소
        ctx,pg=await boot(b,errs); await trial(pg,'날씨는 생활에 영향을 준다.')
        for t in (None,'날씨는 생활에 중요하다.','날씨는 생활에 영향을 준다.'):
            ok(await ff(pg,HAS),'고칠 기회'); await pg.click('#dCh [data-v=fix]'); await pg.wait_for_timeout(120)
            if t is None: await pg.click('#wCancel')
            else: await pg.fill('#wText',t); await pg.click('#wGo')
            await pg.wait_for_timeout(120)
        ok(await ff(pg,f"({HAS})||({REP})"),'기회 소진 뒤 판결'); ok(await pg.evaluate(REP),'기회 소진 뒤 바로 판결문'); await pg.click('#rAgain'); await pg.wait_for_timeout(150)
        await pg.fill('#wText','사람들은 [무엇] 바꾼다.'); await pg.click('#wGo'); ok('빈칸' in await pg.inner_text('#wMsg'),'빈칸 막기'); await pg.fill('#wText','사람들은 날씨에 따라 입는 옷을 바꾼다.'); await pg.click('#wGo'); ok(await finish(pg),'다시 재판'); ok(await pg.evaluate("document.querySelectorAll('.gv').length")==4,'자란 길 4줄'); await pg.click('#rHub'); await pg.wait_for_timeout(350)
        # 4 중간에 나가기 → 다른 재판이 섞이지 않는지
        for k in range(3):
            await trial(pg,'물은 중요하다.'); await pg.wait_for_timeout(300+k*700); await pg.click('#vBack'); await pg.wait_for_timeout(200); ok(await pg.evaluate("document.querySelector('#sHub').classList.contains('on')"),'나가기')
        await pg.click('[data-mode=evidence]'); ok(await ff(pg,HAS),'증거 찾기'); c1=await pg.inner_text('#vChip'); ok('흠' in c1,'다른 재판 섞임 '+c1); await pg.wait_for_timeout(900); ok(not await pg.evaluate(REP),'옛 재판 판결문이 뜸'); await pg.click('#vBack'); await pg.wait_for_timeout(300)
        # 5 증거 찾기 정답으로 끝까지 / 판사 체험 끝까지 / 사다리 / 오늘의 사건
        await pg.evaluate("Math.random0=Math.random"); await pg.click('[data-mode=judgeplay]')
        for i in range(12):
            if not await ff(pg,HAS+"||document.querySelector('#sHub').classList.contains('on')"): break
            if await pg.evaluate("document.querySelector('#sHub').classList.contains('on')"): break
            await pg.evaluate("document.querySelectorAll('#dCh button')[Math.floor(Math.random()*4)].click()"); await pg.wait_for_timeout(60)
        ok(await pg.evaluate("!!JSON.parse(localStorage.ciCourt2_profile).best.judgeplay"),'판사 체험 기록'); await pg.click('[data-mode=evidence]')
        for i in range(60):
            if not await ff(pg,HAS+"||document.querySelector('#sHub').classList.contains('on')"): break
            if await pg.evaluate("document.querySelector('#sHub').classList.contains('on')"): break
            await pg.evaluate("(()=>{const b=[...document.querySelectorAll('#dCh button:not([disabled])')];b[Math.floor(Math.random()*b.length)].click()})()"); await pg.wait_for_timeout(60)
        ok(await pg.evaluate("document.querySelector('#sHub').classList.contains('on')"),'증거 찾기 끝'); await pg.click('[data-mode=ladder]'); await pg.wait_for_timeout(100); ok(await pg.evaluate("document.querySelectorAll('#wFrames .fr').length>0"),'사다리 비계'); await trial(pg,'물의 순환은 생명체와 날씨를 이어 주어 생태계의 균형을 유지한다.',None); ok(await finish(pg),'사다리 판결'); await pg.click('#rHub'); await pg.wait_for_timeout(300)
        await pg.click('#hDaily'); await pg.wait_for_timeout(100); rel=await pg.evaluate("document.querySelector('#wBrief [data-ins]').textContent"); await trial(pg,f'사람들은 {rel}에 따라 생활하는 방식을 바꾼다.',None); ok(await finish(pg),'오늘의 사건'); v=await pg.evaluate("document.querySelector('.stamp').className"); d=await pg.evaluate("JSON.parse(localStorage.ciCourt2_profile).todayDone"); print('오늘의 사건',rel,v,d); await ctx.close()
        # 6 저장 막힘
        ctx,pg=await boot(b,errs,"Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}});"); 
        if not await pg.evaluate("document.querySelector('#sHub').classList.contains('on')"): ok(await ff(pg,HAS),'저장 막힘 첫 이야기'); await pg.click('#dCh [data-v=a]'); await ff(pg,"document.querySelector('#sHub').classList.contains('on')")
        await pg.wait_for_timeout(300); await trial(pg,'물은 중요하다.'); ok(await finish(pg),'저장 막힘 판결'); await ctx.close()
        # 7 옛 기록 이어받기(v0.9)
        old=json.dumps({'name':'솔방울','xp':230,'streak':2,'last':'2026-12-21','badges':['first','master'],'st':{'trials':9,'masters':2,'obj':3,'ladders':1,'themes':[]},'best':{'free':'명판결'},'todayDone':'','grade':'고'},ensure_ascii=False); lg=json.dumps([{'text':'물은 중요하다.','verdict':'retrial','level':1,'mode':'free','t':1766000000000}],ensure_ascii=False)
        ctx,pg=await boot(b,errs,f"if(!localStorage.ciCourt2_profile){{localStorage.ciCourt2_profile={json.dumps(old)};localStorage.ciCourt2_log={json.dumps(lg)}}}",g=None); await pg.click('#tStart'); await pg.wait_for_timeout(400); ok('솔방울' in await pg.inner_text('#hName'),'옛 이름'); await pg.click('[data-go=records]'); await pg.wait_for_timeout(200); ok('물은 중요하다.' in await pg.inner_text('#bBody'),'옛 문장'); await ctx.close()
        # 8 의뢰서 코드·앱스 스크립트 흉내
        gas=open('dist/index.html',encoding='utf-8').read()
        for i in range(1,7): gas=gas.replace(f"<?!= include('assets_{i}') ?>",open(f'dist/assets_{i}.html',encoding='utf-8').read())
        code='CI'+base64.urlsafe_b64encode(json.dumps(['<b>물</b>의 길',3,[4],['물','이용','<i>x</i>'],'고','<script>alert(1)</script>'],ensure_ascii=False).encode()).decode().rstrip('=')
        os.makedirs('/tmp/gas',exist_ok=True); open('/tmp/gas/i.html','w',encoding='utf-8').write(gas.replace('<?= caseParam ?>',code).replace('<?= appUrl ?>','https://script.google.com/macros/s/AKfycbTEST0123456789TEST0123456789TEST0123456789TEST/exec')); ok('<?' not in re.sub(r"'<\?'",'',open('/tmp/gas/i.html',encoding='utf-8').read()),'GAS 표시 남음')
        ctx,pg=await boot(b,errs,url='file:///tmp/gas/i.html',g=None); ok('의뢰' in await pg.inner_text('#tStart'),'의뢰서 버튼'); await pg.click('#tGrade [data-g="중"]'); await pg.click('#tStart'); await pg.wait_for_timeout(400); bt=await pg.inner_text('#wBrief'); ok('<b>물</b>의 길' in bt and '<script>' in bt,'의뢰서 글자 그대로'); await pg.click('#wCancel'); await pg.wait_for_timeout(200)
        await pg.click('[data-go=teacher]'); await pg.wait_for_timeout(200); await pg.fill('#qTp','우리 지역의 물길'); await pg.fill('#qRl','물, 이용, 생활'); await pg.click('#qGo'); ok(await pg.evaluate("!!document.querySelector('.qr svg')"),'QR'); u=await pg.inner_text('#qC'); await pg.fill('#kIn',u); await pg.click('#kGo'); await pg.wait_for_timeout(300); ok('우리 지역의 물길' in await pg.inner_text('#wBrief'),'주소 붙여 넣기'); await pg.evaluate("document.querySelector('#wCancel').click()"); await pg.wait_for_timeout(200)
        await pg.click('[data-go=teacher]'); await pg.wait_for_timeout(200)
        for j in ('CIxxxx','CI'+'A'*50,'','hello'): await pg.fill('#kIn',j); await pg.click('#kGo'); await pg.wait_for_timeout(50); ok(bool(await pg.inner_text('#kM')),'엉터리 코드 '+j[:8])
        await pg.evaluate("document.querySelector('.qr')||0"); await ctx.close()
        # 9 키보드·초점·글자 크기·터치 크기
        ctx,pg=await boot(b,errs); 
        for sc in ('hub','cases','codex','records','teacher'):
            if sc!='hub': await pg.click(f'[data-go={sc}]'); await pg.wait_for_timeout(300)
            r=await pg.evaluate("""()=>{const s=document.querySelector('.screen.on'),o=[];for(const e of s.querySelectorAll('button,input,textarea')){const r=e.getBoundingClientRect();if(r.width&&(r.height<43.5||r.width<43.5)&&!e.matches('.lnk'))o.push((e.id||e.className)+' '+Math.round(r.width)+'x'+Math.round(r.height))}for(const e of s.querySelectorAll('*')){if([...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<14)o.push('작은 글자 '+e.textContent.slice(0,12)+getComputedStyle(e).fontSize)}if(document.documentElement.scrollWidth>innerWidth||s.scrollWidth>s.clientWidth+1)o.push('가로 넘침');return [...new Set(o)].slice(0,8)}"""); ok(not r,f'{sc} {r}')
            if sc!='hub': await pg.click('#bBack'); await pg.wait_for_timeout(300)
        await pg.click('#hSet'); await pg.wait_for_timeout(200)
        for i in range(30): await pg.keyboard.press('Tab'); ok(await pg.evaluate("!!document.activeElement.closest('#wSet')"),'초점이 창 밖으로') if i%10==0 else None
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100); ok(await pg.evaluate("document.activeElement.id=='hSet'"),'초점 돌아오기'); await ctx.close()
        print('검사',n,'실패',len(bad),bad); print('오류',len(errs),errs[:6]); await b.close()
asyncio.run(main())
