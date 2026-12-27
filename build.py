import base64, json, pathlib, re
src = pathlib.Path('src'); out = pathlib.Path('dist'); out.mkdir(exist_ok=True); prev = pathlib.Path('preview'); prev.mkdir(exist_ok=True)
MIME = {'webp': 'image/webp', 'mp3': 'audio/mpeg', 'woff': 'font/woff'}
SKIP = {'hub', 'title'}   # 예전 화면에서만 쓰던 그림
assets = {f.stem: f'data:{MIME[f.suffix[1:]]};base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted(pathlib.Path('assets').iterdir()) if f.stem not in SKIP}
rd = lambda n: (src / n).read_text(encoding='utf-8')
html = rd('index.html')
for tag, name in (('STYLE', 'style.css'), ('DATA', 'data.js'), ('STORY', 'story.js'), ('LANG', 'lang.js'), ('JUDGE', 'judge.js'), ('QR', 'qrcode.min.js'), ('VOICE', 'voice.js'), ('APP', 'app.js')):
    k = f'/*@@{tag}@@*/'; assert html.count(k) == 1, tag; body = rd(name); assert '</script' not in body.lower(), name; html = html.replace(k, body)
# GitHub Pages에서는 페이지 주소로 의뢰서 링크를 만들고, ?c= 의뢰서를 읽는다
PAGES = "<script>if(/\\.github\\.io$/.test(location.hostname)){window.APP_URL=location.origin+location.pathname;window.CASE_PARAM=(new URLSearchParams(location.search).get('c')||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,1700)}</script>"
(prev / 'index.html').write_text(html.replace('/*@@ASSETS@@*/', 'window.ASSETS=' + json.dumps(assets) + ';').replace('<!--@@GAS@@-->', PAGES), encoding='utf-8')
import shutil
if pathlib.Path('.nojekyll').exists(): shutil.copy(prev / 'index.html', 'index.html')   # 저장소 첫 화면(GitHub Pages)
N = 6; groups = [[] for _ in range(N)]; sizes = [0] * N
for k, v in sorted(assets.items(), key=lambda kv: -len(kv[1])):
    i = sizes.index(min(sizes)); groups[i].append(k); sizes[i] += len(v)
inc = []
for i, g in enumerate(groups, 1):
    (out / f'assets_{i}.html').write_text('<script>Object.assign(window.ASSETS=window.ASSETS||{},' + json.dumps({k: assets[k] for k in g}) + ');</script>\n', encoding='utf-8'); inc.append(f"<?!= include('assets_{i}') ?>")
gas = html.replace('<script>\n/*@@ASSETS@@*/\n</script>', '\n'.join(inc)).replace('<!--@@GAS@@-->', '<script>window.CASE_PARAM="<?= caseParam ?>";window.APP_URL="<?= appUrl ?>";</script>')
assert '@@' not in re.sub(r'<\?.*?\?>', '', gas)
(out / 'index.html').write_text(gas, encoding='utf-8'); (out / 'Code.gs').write_text(rd('Code.gs'), encoding='utf-8')
print('preview', len((prev / 'index.html').read_bytes()) // 1024, 'KB; gas index', len(gas.encode()) // 1024, 'KB; assets', [s // 1024 for s in sizes])
