'use strict';
{
const A = window.ASSETS || {}, D = CI_DATA, V = D.VERDICTS, ST = CI_STORY, KOL = KO;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jo = KOL.josa, sleep = ms => new Promise(r => setTimeout(r, ms)), rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const img = n => A[n] || '', dot = t => /[.!?]$/.test(t) ? t : t + '.';

/* ===== 저장 ===== */
const LS = 'ciCourt2_', MEM = {}; let storageOK = true;
try { localStorage.setItem(LS + 'probe', '1'); localStorage.removeItem(LS + 'probe'); } catch (e) { storageOK = false; }
const load = (k, d) => { if (k in MEM) return JSON.parse(MEM[k]); try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { const j = JSON.stringify(v); try { localStorage.setItem(LS + k, j); delete MEM[k]; } catch (e) { storageOK = false; MEM[k] = j; } };
const del = k => { delete MEM[k]; try { localStorage.removeItem(LS + k); } catch (e) {} };
const P0 = () => ({ name: '', xp: 0, streak: 0, last: '', badges: [], st: {}, best: {}, todayDone: '', grade: '', story: {} });
let P = Object.assign(P0(), load('profile', null) || {}); P.st = Object.assign({ trials: 0, masters: 0, obj: 0, ladders: 0, themes: [], fixes: 0 }, P.st || {}); P.story = P.story || {};
let S = Object.assign({ speed: 1, sfx: true, bgm: true, voice: true, read: false, quick: false, openAll: false }, load('settings', null) || {});
const saveP = () => save('profile', P);
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), today = () => dayKey(new Date());
function touchStreak() { const t = today(); if (P.last === t) return; const y = new Date(); y.setDate(y.getDate() - 1); P.streak = P.last === dayKey(y) ? P.streak + 1 : 1; P.last = t; saveP(); if (P.streak >= 3) badge('streak3'); }

const GNAME = { '저': '1·2학년', '중': '3·4학년', '고': '5·6학년', '교사': '교사 연수' };
const grade = () => P.grade || '중', inBand = c => c.grade === (grade() === '교사' ? '고' : grade());
const bandBank = () => { const b = D.BANK.filter(inBand); return b.length ? b : D.BANK; };
const pickCase = () => { const b = bandBank(); return b[rnd(b.length)]; };
const lawyer = () => (P.name || '도토리') + ' 변호사';
const LVN = ['사실·주제', '1수준', '2수준', '3수준'];
const judgeB = t => CI.judge(t, grade());

/* ===== 글꼴 ===== */
if (A.font_bhs && window.FontFace) { try { new FontFace('Black Han Sans', `url(${A.font_bhs})`).load().then(f => document.fonts.add(f)).catch(() => {}); } catch (e) {} }

/* ===== 소리 ===== */
let ac = null;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, d, type = 'square', vol = .06, at = 0, slide) { const c = ctx(); if (!c || !S.sfx) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); }
function noise(d, f, q, vol = .5, at = 0, type = 'bandpass') { const c = ctx(); if (!c || !S.sfx) return; const t = c.currentTime + at, len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2); const s = c.createBufferSource(); s.buffer = b; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = vol; s.connect(fl).connect(g).connect(c.destination); s.start(t); }
const SFX = {
  blip: p => tone(p, .035, 'square', .03), gavel: (at = 0) => { noise(.09, 950, 1.2, .9, at); tone(150, .16, 'sine', .7, at, 55); },
  obj: () => { noise(.35, 1800, .6, .5, 0, 'highpass'); [523, 659, 784].forEach((f, i) => tone(f, .24, 'sawtooth', .08, i * .02)); tone(110, .4, 'square', .12, 0, 60); },
  shock: () => { tone(880, .4, 'sawtooth', .07, 0, 220); noise(.2, 400, 1, .4); }, paper: () => noise(.18, 3000, .5, .3, 0, 'highpass'), whoosh: () => noise(.22, 700, .7, .25),
  ok: () => { tone(660, .1, 'triangle', .14); tone(990, .18, 'triangle', .14, .09); }, bad: () => { tone(200, .25, 'square', .1, 0, 120); noise(.15, 300, 1, .3); },
  bead: n => tone(440 * Math.pow(2, [0, 4, 7, 12][n] / 12), .22, 'triangle', .16), drum: () => { for (let i = 0; i < 10; i++) noise(.05, 200, 1, .35, i * .07, 'lowpass'); },
  crowd: () => { for (let i = 0; i < 6; i++) noise(.5, 500 + Math.random() * 400, 2, .12, i * .25); }, type: () => tone(1500, .012, 'square', .02), lamp: () => tone(1040, .07, 'triangle', .1), star: i => { tone(784 + i * 196, .3, 'triangle', .16, i * .18); }
};
const VOICE = {}; for (const k of Object.keys(A)) if (/^v_/.test(k)) { const a = new Audio(A[k]); a.volume = .9; a.preload = 'auto'; VOICE[k] = a; }
const voice = k => { if (!S.sfx || !VOICE[k]) return; const a = VOICE[k]; try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) {} };
const BGM = {}; for (const k of ['bgm_trial', 'bgm_lobby', 'jingle']) if (A[k]) { const a = new Audio(A[k]); a.loop = k !== 'jingle'; a.volume = k === 'jingle' ? .5 : .28; a.preload = 'auto'; BGM[k] = a; }
let curBgm = null;
function bgm(k, rate = 1) { const a = BGM[k]; if (a) { a.playbackRate = rate; try { a.preservesPitch = a.webkitPreservesPitch = false; } catch (e) {} } if (curBgm === k) return; for (const [n, x] of Object.entries(BGM)) if (n !== 'jingle' && n !== k) x.pause(); curBgm = k; if (!a || !S.bgm) return; a.currentTime = 0; a.play().catch(() => {}); }
const jingle = () => { if (!S.bgm || !BGM.jingle) return; BGM.jingle.currentTime = 0; BGM.jingle.play().catch(() => {}); };
document.addEventListener('visibilitychange', () => { const a = BGM[curBgm]; if (!a || !S.bgm) return; document.hidden ? a.pause() : a.play().catch(() => {}); if (document.hidden) hush(); });
const canSpeak = 'speechSynthesis' in window; let lastSay = '';
function device(t) { if (!canSpeak) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\[\[|\]\]/g, '').replace(/[…~]/g, ' ')); u.lang = 'ko-KR'; u.rate = 1; const v = speechSynthesis.getVoices().find(x => /^ko/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {} }
// 녹음이 있으면 녹음을, 없으면 '기기 목소리로도 읽기'를 켰거나 단추를 눌렀을 때만 기기 목소리를 쓴다
const VO = new Audio(); VO.preload = 'auto'; let voN = 0; const clipOf = t => /네가 판사석에 앉아 보아라/.test(t) ? 'vs01' : CI_VOICE[t.replace(/[^가-힣0-9]/g, '')], duck = on => { const a = BGM[curBgm]; if (a) a.volume = on ? .1 : .28; };
VO.onended = () => duck(false);
function speak(t, force) { hush(); const c = clipOf(t), dev = force || S.read; if (!c || !(S.voice || dev)) return dev && device(t); const n = voN; VO.src = CI_VO + 'ci_' + c + '.mp3'; duck(true); VO.play().catch(e => { if (n !== voN) return; duck(false); if (dev && e.name !== 'AbortError') device(t); }); }
const voicing = () => !VO.paused && !VO.ended;
const hush = () => { voN++; VO.pause(); duck(false); try { canSpeak && speechSynthesis.cancel(); } catch (e) {} };
const vib = n => { if (!RM) try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

/* ===== 화면·종이 ===== */
let cur = 'sTitle';
function syncInert() { const any = !!$('.wrap.on'); $$('.screen').forEach(s => { s.inert = any || s.id !== cur; }); const on = $$('.wrap.on'); $$('.wrap').forEach(w => { w.inert = w !== on[on.length - 1]; }); }
function show(id) { cur = id; $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); syncInert(); hush(); }
const back = {};
function openW(id, focusSel) { const w = $(id); if (!w.classList.contains('on')) back[id] = document.activeElement; w.classList.add('on'); w.querySelector('.sheet').setAttribute('aria-modal', 'true'); w.querySelector('.sheet').scrollTop = 0; syncInert(); const f = w.querySelector(focusSel || 'h2,button'); if (f) { if (f.tagName === 'H2') f.tabIndex = -1; setTimeout(() => f.focus({ preventScroll: true }), 40); } }
function closeW(id) { const w = $(id); if (!w.classList.contains('on')) return; w.classList.remove('on'); w.querySelector('.sheet').removeAttribute('aria-modal'); syncInert(); const f = back[id]; if (f && f.isConnected && !f.closest('[inert]')) f.focus({ preventScroll: true }); }
$$('.wrap').forEach(w => w.addEventListener('click', e => { if (e.target !== w || w.id === 'wReport') return; if (w.id === 'wWrite') $('#wCancel').click(); else closeW('#' + w.id); }));
let sink = null, tq = [], tOn = false;
function toast(t, sub) { if (sink) { sink.push([t, sub || '']); return; } tq.push([t, sub]); if (!tOn) nextToast(); }
function nextToast() { const x = tq.shift(), el = $('#toast'); if (!x) { tOn = false; return; } tOn = true; el.innerHTML = esc(x[0]) + (x[1] ? `<small>${esc(x[1])}</small>` : ''); el.classList.add('on'); setTimeout(() => { el.classList.remove('on'); setTimeout(nextToast, 380); }, 2100); }

for (const el of [document.documentElement, document.body, $('#app')]) if (el) el.addEventListener('scroll', () => { if (el.scrollTop) el.scrollTop = 0; });
const inSheet = el => { const s = el.closest('.sheet'); if (s) s.scrollTop += el.getBoundingClientRect().top - s.getBoundingClientRect().top - 90; };

/* ===== 무대 ===== */
const stage = $('#stage'), cam = $('#cam'), ORDER = { place: 0, defense: 0, judge: 1, wide: 1, prosecution: 2 };
let shotKey = '', skipping = false, abortRun = false, guard = false, runId = 0;
const SPR = { judge: 'judge', sq: 'sq', fox: 'fox' }, SC = { judge: 'judge', sq: 'defense', fox: 'prosecution' }, WHO = { defense: 'sq', judge: 'judge', prosecution: 'fox' };
const sprSrc = (who, pose) => who === 'c' ? img('cl_' + curClient) : img(SPR[who] + (pose && pose !== 'normal' ? '_' + pose : '')) || img(SPR[who]);
let curClient = '', curPlace = '';
function actor(el, who, pose, flip) { const k = who + ':' + (pose || '') + (who === 'c' ? curClient : ''); if (el.dataset.k === k) return; el.dataset.k = k; el.classList.toggle('flip', !!flip); el.innerHTML = `<img alt="" src="${sprSrc(who, pose)}">`; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function shot(scene, o = {}) {
  const key = scene + (scene === 'place' ? curPlace : ''); let el = cam.lastElementChild;
  if (key !== shotKey || !el) {
    const old = el, dir = shotKey ? Math.sign((ORDER[scene] ?? 1) - (ORDER[shotKey.replace(/^place.*/, 'place')] ?? 1)) : 0; el = document.createElement('div'); el.className = 'shot'; el.dataset.s = scene;
    const bg = scene === 'place' ? img('pl_' + curPlace) : img('bg_' + scene), fg = scene === 'place' ? '' : img('fg_' + scene);
    el.innerHTML = `<img class="bg" alt="" src="${bg}">` + (scene === 'place' ? '<div class="act1 a0"></div><div class="act1 a1"></div>' : scene === 'wide' ? '' : '<div class="act1 a0"></div>') + (fg ? `<img class="fg" alt="" src="${fg}">` : '');
    cam.appendChild(el); shotKey = key;
    if (old) { if (dir && !RM && !skipping && el.animate) { SFX.whoosh(); const e = { duration: 260, easing: 'cubic-bezier(.4,0,.2,1)' }; el.animate([{ transform: `translateX(${dir * 100}%)`, filter: 'blur(5px)' }, { transform: 'none', filter: 'none' }], e); const an = old.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 100}%)`, filter: 'blur(5px)' }], e); an.onfinish = () => old.remove(); setTimeout(() => old.remove(), 400); } else { if (!RM && el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], 200); setTimeout(() => old.remove(), RM ? 0 : 210); } }
  }
  if (scene === 'place') { actor(el.querySelector('.a0'), 'sq', o.sq || el.dataset.sq || 'normal'); if (o.sq) el.dataset.sq = o.sq; const r = o.right || el.dataset.r || 'c'; el.dataset.r = r; actor(el.querySelector('.a1'), r, o.rpose || 'normal', r === 'c'); el.querySelector('.a0').classList.toggle('dim', !!o.who && o.who !== 'sq'); el.querySelector('.a1').classList.toggle('dim', o.who === 'sq'); }
  else if (WHO[scene]) actor(el.querySelector('.a0'), WHO[scene], o.pose);
  return el;
}
const talking = (who, on) => { const el = cam.lastElementChild; if (!el) return; const a = el.dataset.s === 'place' && who !== 'sq' ? el.querySelector('.a1') : el.querySelector('.a0'); $$('.act1.talk').forEach(x => x.classList.remove('talk')); if (on && a && !RM && !S.calm) a.classList.add('talk'); };
const re = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const shake = () => { re(stage, 'shake'); vib(60); }, flash = red => { const f = $('#fxFlash'); f.classList.toggle('red', !!red); re(f, 'go'); };
const speed = (on, red) => { $('#fxSpeed').className = 'fx speed' + (on && !RM ? ' on' + (red ? ' red' : '') : ''); };

let typing = false, finishType = null, tapRes = null;
function advance() { if (typing && finishType) { finishType(); return; } if (tapRes) { const r = tapRes; tapRes = null; $('#dNext').classList.remove('on'); SFX.blip(1200); r(); } }
const waitTap = () => { $('#dNext').classList.add('on'); return new Promise(r => { tapRes = r; if (skipping || abortRun) setTimeout(() => { if (tapRes === r) { tapRes = null; r(); } }, 40); }); };
const PITCH = { judge: 260, fox: 420, sq: 720, c: 560, '-': 900 }, fmt = t => esc(t).replace(/\[\[(.+?)\]\]/g, '<span class="hl">$1</span>');
let clientName = '';
function plate(who) { const p = $('#dName'); p.className = 'plate ' + (who === '-' ? '' : who); p.textContent = { judge: '부엉 판사', fox: '여팩트 검사', sq: lawyer(), c: clientName }[who] || ''; $('#dText').classList.toggle('nar', who === '-'); }
async function say(who, text, tap = true) {
  if (abortRun) return; plate(who); clearChoices(); $('#dNext').classList.remove('on'); const el = $('#dText'), plain = text.replace(/\[\[|\]\]/g, ''); lastSay = plain; $('#dTts').classList.toggle('hidden', !canSpeak && !clipOf(plain)); if (skipping) hush(); else speak(plain);
  if (skipping || RM) el.innerHTML = fmt(text);
  else {
    typing = true; talking(who, who !== '-'); let done = false; finishType = () => { done = true; }; const sp = [40, 24, 10][S.speed] ?? 24;
    for (let i = 1; i <= plain.length && !done && !abortRun; i++) { el.textContent = plain.slice(0, i); if (i % 2 === 0 && !voicing() && /\S/.test(plain[i - 1])) SFX.blip(PITCH[who] || 600); await sleep(/[.!?…]/.test(plain[i - 1]) ? sp * 6 : /,/.test(plain[i - 1]) ? sp * 3 : sp); }
    el.innerHTML = fmt(text); typing = false; finishType = null; talking(who, false);
  }
  if (tap) await waitTap();
}
// 법정 대사: 말하는 이에게 카메라가 간다
async function line(who, text, pose, tap = true) { if (abortRun) return; if (who === '-') return say('-', text, tap); shot(SC[who], { pose }); return say(who, text, tap); }
async function pline(who, text, pose) { if (abortRun) return; const right = who === 'fox' ? 'fox' : who === 'c' ? 'c' : undefined; shot('place', { who: who === '-' ? '' : who, sq: who === 'sq' ? pose || 'normal' : undefined, right, rpose: who === 'fox' ? pose : undefined }); return say(who, text); }
async function burst(text, who) { if (abortRun) return; hush(); const b = $('#fxBurst'); plate(who); $('#dText').textContent = ''; clearChoices(); b.querySelector('b').textContent = text; b.classList.toggle('sq', who === 'sq'); speed(true, who === 'fox'); re(b, 'go'); SFX.obj(); flash(); shake(); voice(who === 'fox' ? (text === '잠깐!' ? 'v_fox_hold' : 'v_fox_obj') : text === '받아라!' ? 'v_sq_take' : 'v_sq_obj'); await sleep(skipping ? 200 : 940); b.classList.remove('go'); speed(false); }
function card(html, label, pic) { const c = $('#vCard'); if (!html) { c.classList.add('hidden'); return; } c.innerHTML = `<small>${esc(label || '제출된 중심아이디어')}</small>${pic != null ? `<span class="pic" style="${evBg(pic)}"></span>` : ''}<p class="s">${html}</p>`; c.classList.remove('hidden'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; SFX.paper(); }
const evBg = i => `background-image:url(${img('evidence')});background-position:${(i % 6) * 20}% ${Math.floor(i / 6) * 33.333}%`;
const anatHTML = (r, on = 99) => r.anatomy.map((a, i) => `<span class="w ${i < on ? a.role : ''}">${esc(a.w)}</span>`).join(' ');
async function verdictAnim(v) { if (abortRun) return; hush(); const box = $('#vVerdict'); box.className = 'verdict ' + v; box.innerHTML = [...V[v].label].map(ch => `<span>${ch}</span>`).join(''); SFX.drum(); await sleep(skipping ? 80 : 720); voice('v_j_' + v); for (const s of box.children) { s.classList.add('go'); SFX.gavel(); shake(); await sleep(skipping ? 70 : 340); } if (v === 'master') { confetti(); jingle(); } else if (v === 'pass') jingle(); else if (v === 'reject') flash(true); await sleep(skipping ? 200 : 1150); box.innerHTML = ''; }
function confetti() { if (RM) return; const c = $('#conf'), g = c.getContext('2d'); const W = c.width = c.clientWidth, H = c.height = c.clientHeight; const col = ['#e3a93a', '#b8452a', '#2f6f73', '#2f5b3f', '#f6ecd4']; const p = Array.from({ length: 110 }, () => ({ x: W * Math.random(), y: -20 - H * .5 * Math.random(), vx: -1 + 2 * Math.random(), vy: 2 + 3 * Math.random(), a: 6.28 * Math.random(), va: -.15 + .3 * Math.random(), w: 6 + 8 * Math.random(), h: 8 + 10 * Math.random(), c: col[rnd(5)] })); const t0 = performance.now(); const f = t => { g.clearRect(0, 0, W, H); for (const q of p) { q.x += q.vx; q.y += q.vy; q.a += q.va; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, Math.cos(q.a * 2)); g.fillStyle = q.c; g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); g.restore(); } if (t - t0 < 4200) requestAnimationFrame(f); else g.clearRect(0, 0, W, H); }; requestAnimationFrame(f); }
async function blackText(lines) { if (abortRun) return; const b = $('#vBlack'), t = b.firstElementChild; b.classList.add('on'); t.innerHTML = lines.map(() => '<p></p>').join(''); const ps = t.children; for (let k = 0; k < lines.length && !abortRun; k++) { for (let i = 1; i <= lines[k].length; i++) { ps[k].textContent = lines[k].slice(0, i); if (!skipping) { SFX.type(); await sleep(48); } } await sleep(skipping ? 0 : 300); } await sleep(skipping ? 40 : 900); b.classList.remove('on'); await sleep(skipping ? 0 : 380); }

/* 고르기 */
function clearChoices() { $('#dCh').innerHTML = ''; $('#dCh').onclick = null; $('#dlg').classList.remove('has'); }
function ask(html, sel = 'button') { return new Promise(res => { const ch = $('#dCh'); ch.innerHTML = html; $('#dlg').classList.add('has'); const id = runId; askRes = v => { if (id === runId) res(v); }; ch.onclick = e => { const b = e.target.closest(sel); if (!b || b.disabled) return; SFX.blip(900); clearChoices(); askRes = null; res(b.dataset.v); }; }); }
let askRes = null;
const optHTML = (v, t, sub, cls = '') => `<button class="opt ${cls}" data-v="${esc(v)}"><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;

$('#dlg').addEventListener('click', e => { if (e.target.closest('button')) return; advance(); });
stage.addEventListener('click', e => { if (e.target.closest('.bar,.ask')) return; advance(); });
$('#dTts').onclick = e => { e.stopPropagation(); speak(lastSay, true); };
document.addEventListener('keydown', e => {
  const w = $$('.wrap.on').pop();
  if (e.key === 'Tab' && w) { const f = [...w.querySelectorAll('button,input,textarea,select,summary')].filter(x => !x.disabled && x.offsetParent); if (f.length) { const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } }
  if (e.key === 'Escape') { if (!$('#qAsk').classList.contains('hidden')) return $('#qStay').click(); if (w) { if (w.id === 'wWrite') $('#wCancel').click(); else if (w.id !== 'wReport') closeW('#' + w.id); } return; }
  if (cur !== 'sCourt' || w || !$('#qAsk').classList.contains('hidden')) return; const tag = document.activeElement?.tagName;
  if (/^[1-4]$/.test(e.key) && !['INPUT', 'TEXTAREA'].includes(tag)) { const b = $$('#dCh button:not([disabled])')[+e.key - 1]; if (b) { b.click(); return; } }
  if ((e.key === 'Enter' || e.key === ' ') && !['TEXTAREA', 'INPUT', 'BUTTON', 'SUMMARY'].includes(tag)) { e.preventDefault(); advance(); }
});
$('#vSkip').onclick = e => { e.stopPropagation(); skipping = true; advance(); };
function leave() { $('#qAsk').classList.add('hidden'); abortRun = true; skipping = true; runId++; askRes = null; advance(); hush(); goHub(); }
$('#vBack').onclick = e => { e.stopPropagation(); if (guard) { $('#qAsk').classList.remove('hidden'); $('#qStay').focus(); } else leave(); };
$('#qQuit').onclick = e => { e.stopPropagation(); leave(); }; $('#qStay').onclick = e => { e.stopPropagation(); $('#qAsk').classList.add('hidden'); $('#vBack').focus(); };
function startCourt(title) { tq = []; runId++; abortRun = false; skipping = false; guard = false; $('#qAsk').classList.add('hidden'); $('#vLives').classList.add('hidden'); $('#board').classList.add('hidden'); $('#vVerdict').innerHTML = ''; $('#vChip').textContent = innerWidth < 480 ? (title || '').split(' · ')[0] : title || ''; card(''); clearChoices(); $('#dText').textContent = ''; plate('-'); cam.innerHTML = ''; shotKey = ''; show('sCourt'); return runId; }
const alive = id => id === runId && !abortRun;
function lives(n, max = 5) { const L = $('#vLives'); L.classList.remove('hidden'); L.setAttribute('role', 'img'); L.setAttribute('aria-label', `남은 기회 ${n}번`); L.innerHTML = '기회 ' + Array.from({ length: max }, (_, i) => `<i class="${i < n ? '' : 'off'}"></i>`).join(''); }

/* ===== 첫 이야기 ===== */
async function opening() {
  const id = startCourt('첫 재판'), d = new Date(); bgm('bgm_trial');
  await blackText([`${d.getMonth() + 1}월 ${d.getDate()}일 아침`, '중심아이디어 법정']); if (!alive(id)) return;
  shot('wide'); SFX.crowd(); await say('-', '(웅성웅성… 오늘은 어떤 문장이 재판에 오를까?)');
  await line('judge', '조용! 지금부터 [[중심아이디어]] 재판을 시작하겠다.', 'gavel'); SFX.gavel();
  await line('fox', '검사 여팩트, 준비 끝이오. 세상에 믿을 것은 [[사실]]뿐. 큰 생각이니 뭐니, 다 뜬구름이오.', 'normal');
  await line('sq', '(으으, 첫 재판이라 꼬리가 떨려…!)', 'sweat');
  if (alive(id)) { shot('prosecution', { pose: 'point' }); await burst('잠깐!', 'fox'); }
  await line('fox', '변호인! [[중심아이디어]]가 무엇인지는 알고 그 자리에 섰소?', 'point');
  if (!alive(id)) return; shot('defense', { pose: 'normal' }); await say('sq', '중심아이디어는…', false); if (!alive(id)) return;
  const a = await ask(optHTML('a', '흩어진 사실을 꿰는 큰 생각입니다!', '', 'main') + optHTML('b', '가장 어려운 낱말입니다!') + optHTML('c', '선생님이 시킨 숙제입니다!')); if (!alive(id)) return;
  if (a === 'a') { shot('defense', { pose: 'point' }); await burst('이의 있음!', 'sq'); await line('sq', '사실이 [[구슬]]이라면, 중심아이디어는 구슬을 꿰는 [[실]]입니다!', 'point'); }
  else { await line('judge', '허허, 떨리는 모양이구나. 잘 들어라. 사실이 [[구슬]]이라면, 중심아이디어는 구슬을 꿰는 [[실]]이다.', 'smile'); await line('sq', '아하! 개념과 개념을 이어서, 다른 곳에도 통하는 [[한 문장]]으로 만드는 거군요!', 'win'); }
  await line('fox', '흥, 말은 잘하는구려. 과연 그 실로 진짜 사건을 풀 수 있을지 두고 보겠소.', 'normal');
  await line('judge', '좋다. 의뢰인들이 사무소에서 기다린다. 가서 [[사건]]을 해결하고 오너라!', 'smile'); if (!alive(id)) return; SFX.gavel(); shake();
  save('seenOpening', true); goHub();
}

/* ===== 사무소 ===== */
const MODES = [
  { id: 'case', t: '사건 의뢰', d: '주제와 개념을 받아 문장을 세워요', pic: 'sq', bg: 'bg_defense' }, { id: 'evidence', t: '흠 찾기', d: '검사의 문장에서 잘못된 낱말 찾기', pic: 'fox_point', bg: 'bg_prosecution' },
  { id: 'judgeplay', t: '판사 체험', d: '내가 판사가 되어 판결해요', pic: 'judge_gavel', bg: 'bg_wide' }, { id: 'ladder', t: '사다리 오르기', d: '1수준 문장을 2·3수준으로 키워요', pic: 'sq_win', bg: 'bg_judge' }
];
const MT = { free: '정식 재판', case: '사건 의뢰', ladder: '사다리 오르기', story: '이야기 재판' };
const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z"/></svg>`, stars = n => `<span class="stars" role="img" aria-label="별 ${n}개">${star(n > 0)}${star(n > 1)}${star(n > 2)}</span>`;
const epOpen = i => S.openAll || i === 0 || !!P.story[ST.EP[i - 1].id], nextEp = () => { const i = ST.EP.findIndex(e => !P.story[e.id]); return i < 0 ? null : ST.EP[i]; };
function rankOf(xp) { let r = D.RANKS[0], n = null; D.RANKS.forEach((x, i) => { if (xp >= x[0]) { r = x; n = D.RANKS[i + 1] || null; } }); return { name: r[1], at: r[0], next: n }; }
function dailyCase() { let h = 0; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0; const b = bandBank(); return b[h % b.length]; }
function skills() { const L = load('log', []).filter(x => x.d).slice(0, 12); if (L.length < 3) return null; const a = [0, 1, 2, 3, 4, 5].map(i => L.reduce((s, x) => s + (x.d[i] || 0), 0) / L.length); const i = a.indexOf(Math.min(...a)); return { avg: a, low: i, v: a[i] }; }
function coach() {
  const n = nextEp(), s = skills();
  if (!P.story.e1) return ['첫 의뢰인이 기다리고 있어! 사건을 풀면서 중심아이디어 만드는 법을 익혀 보자.', '첫 사건 시작하기', () => story(ST.EP[0])];
  if (s && s.v < 2) { const m = [['개념 낱말이 하나만 보일 때가 많아. 개념 카드를 받아서 써 보자.', '사건 의뢰로 연습하기', 'case'], ['"어떻게·왜"가 살짝 아쉬워. 1수준 문장을 키우는 연습을 해 볼까?', '사다리 오르기', 'ladder'], ['정해진 이름이나 때가 자주 들어가네. 잘못된 낱말을 찾는 눈을 길러 보자!', '흠 찾기', 'evidence'], ['궁금한 게 생기는 문장으로 키워 보자.', '사다리 오르기', 'ladder'], ['문장이 조금 길거나 짧아. 좋은 판례를 살펴보면 감이 올 거야.', '판례집 보기', 'cases'], ['"모든·항상" 같은 지나친 말을 조심하자. 찾는 연습부터!', '흠 찾기', 'evidence']][s.low]; return [m[0], m[1], () => m[2] === 'cases' ? openBook('cases') : startMode(m[2])]; }
  if (n && epOpen(ST.EP.indexOf(n))) return [`${['첫', '두', '세', '네', '다섯', '여섯'][n.no - 1]} 번째 의뢰인 ${n.name}${jo(n.name, '이', '가')} 찾아왔어. 이야기를 들어 볼래?`, '사건 맡기', () => story(n)];
  return ['이제 우리 반이 배우는 단원의 구슬을 꿸 차례야. 중심아이디어를 써 보자!', '정식 재판 열기', () => startMode('free')];
}
function renderHub() {
  const rk = rankOf(P.xp), pct = rk.next ? (P.xp - rk.at) / (rk.next[0] - rk.at) : 1; $('#hName').textContent = lawyer(); $('#hRank').textContent = `${rk.name} · ${GNAME[grade()]}`;
  $('#hXpt').textContent = (rk.next ? `다음 등급까지 ${rk.next[0] - P.xp}점` : '가장 높은 등급이에요') + (P.streak > 1 ? ` · ${P.streak}일째 출석` : ''); $('#hXpBar').setAttribute('aria-label', `경험치 ${P.xp}점`); requestAnimationFrame(() => { $('#hXp').style.transform = `scaleX(${pct})`; });
  $('.desk-bg').style.backgroundImage = `url(${img('bg_defense')})`; $('#hSq').src = img(P.story.e6 ? 'sq_win' : 'sq'); $('#hFree .hpic').style.backgroundImage = `url(${img('bg_judge')})`;
  const c = coach(); $('#hCoachT').textContent = c[0]; $('#hCoachGo').textContent = c[1]; $('#hCoachGo').onclick = () => { ctx(); c[2](); };
  const n = nextEp(), e = n || ST.EP[5], h = $('#hStory'); h.style.backgroundImage = `linear-gradient(90deg,rgba(29,18,11,.92) 30%,rgba(29,18,11,.3) 72%,rgba(29,18,11,0)),url(${img('pl_' + e.place)})`; h.innerHTML = `<img alt="" src="${img('cl_' + e.client)}"><span class="htx"><em>이야기 재판 ${Object.keys(P.story).length}/6</em><b>${n ? esc(e.title) : '여섯 사건 해결!'}</b><span>${n ? esc(e.blurb) : '다시 풀어 별 세 개를 모아 보세요.'}</span><i class="cta">${n ? '사건 맡기' : '마지막 사건 다시'}</i></span>`; h.onclick = () => { ctx(); story(e); };
  $('#hEps').innerHTML = ST.EP.map((x, i) => { const s = P.story[x.id], o = epOpen(i); return `<button class="ep ${n === x ? 'cur' : ''}" role="listitem" data-ep="${i}" aria-disabled="${!o}" aria-label="사건 ${x.no} ${o ? x.title : '아직 잠겨 있음'}"><span class="f" style="background-image:url(${img('pl_' + x.place)})"><img alt="" src="${img('cl_' + x.client)}"></span>${o ? esc(x.title) : '?'}${s ? stars(s.s) : ''}</button>`; }).join('');
  const dc = dailyCase(), dn = P.todayDone === today(), dl = $('#hDaily'); dl.className = 'daily' + (dn ? ' done' : ''); dl.innerHTML = `<em>오늘의<br>사건</em><span><b>${esc(dc.topic)}</b><small>${dn ? '해결했어요! 내일 새 사건이 와요.' : `핵심개념 ${esc(dc.concepts.join(', '))} · 합격하면 보너스 20점`}</small></span><i>${dn ? '완료' : '풀기'}</i>`;
  $('#hModes').innerHTML = MODES.map(m => `<button class="mode" data-mode="${m.id}"><span class="p" style="background-image:url(${img(m.bg)})"><img alt="" src="${img(m.pic)}"></span><span class="t"><b>${m.t}</b><small>${m.d}</small></span>${P.best[m.id] ? `<span class="best">${esc(P.best[m.id])}</span>` : ''}</button>`).join(''); $('#hBadgeN').textContent = `배지 ${P.badges.length}/${BADGES.length}개`;
}
function goHub() { closeW('#wReport'); closeW('#wWrite'); closeW('#wPic'); renderHub(); show('sHub'); bgm('bgm_lobby'); }
$('#hFree').onclick = () => { ctx(); startMode('free'); }; $('#hModes').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) { ctx(); vib(10); startMode(b.dataset.mode); } }; $('#hDaily').onclick = () => { ctx(); startMode('case', dailyCase(), true); };
$('#hEps').onclick = e => { const b = e.target.closest('[data-ep]'); if (!b) return; ctx(); const i = +b.dataset.ep; if (epOpen(i)) story(ST.EP[i]); else toast('아직 잠겨 있어요', '앞 사건을 먼저 해결해 주세요'); };
$$('[data-go]').forEach(b => { b.onclick = () => { ctx(); openBook(b.dataset.go); }; }); $('#bBack').onclick = () => { if (cls) { cls = null; openBook('teacher'); } else goHub(); };

/* ===== 배지·점수 ===== */
const BADGES = [['first', '첫 재판', '첫 판결을 받았다'], ['story1', '첫 의뢰인', '이야기 재판 첫 사건 해결', 'cl_hedgehog'], ['fixer', '갈고닦기', '재판 중에 문장을 고쳐 판결을 올렸다', 'cl_chameleon'], ['master', '명판결', '명판결을 처음 받았다'], ['obj10', '이의 있음 달인', '흠 찾기 10번 성공'], ['judge5', '명판사', '판사 체험 5번 연속 정답'], ['ladder3', '사다리 등반가', '사다리 오르기 3번 성공'], ['six', '여섯 주제 정복', '6가지 탐구 주제에서 합격'], ['streak3', '성실한 변호인', '3일 연속 출석'], ['comeback', '칠전팔기', '기각 뒤 다시 써서 합격'], ['storyAll', '구슬 꿰는 이', '여섯 사건을 모두 해결', 'cl_bear']];
function badge(id) { if (P.badges.includes(id)) return; P.badges.push(id); saveP(); const b = BADGES.find(x => x[0] === id); toast('새 배지 · ' + b[1], b[2]); }
function gain(n, why) { const a = rankOf(P.xp).name; P.xp += n; saveP(); if (n > 0) toast(`+${n}점`, why); const b = rankOf(P.xp).name; if (a !== b) { toast('승급! ' + b, '축하합니다, 변호인!'); jingle(); } }

const rwHTML = rw => rw.length ? `<p class="rxp">${rw.map(([t]) => `<span>${esc(t)}</span>`).join('')}</p>` : '';

/* ===== 이야기 재판 ===== */
const mix3 = o => shuffle(o.map((x, i) => [i, ...x]));
async function story(ep) {
  const id = startCourt(`사건 ${ep.no} · ${ep.title}`); curClient = ep.client; curPlace = ep.place; clientName = ep.name; let miss = 0, trust = 5; bgm('bgm_lobby'); guard = false;
  await blackText([`사건 ${ep.no}`, ep.title]); if (!alive(id)) return; shot('place', { sq: 'normal' });
  for (const [w, t, p] of ep.intro) { await pline(w, t, p); if (!alive(id)) return; } guard = true;
  const B = $('#board'); B.style.setProperty('--pl', `url(${img('pl_' + ep.place)})`); const face = pose => `<span class="face"><img alt="" src="${img(pose || 'sq')}"></span>`;
  const head = (n, q) => `<div class="steps5"><b>사건 ${ep.no}</b>${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<button class="tb dark" data-quit>나가기</button></div><div class="bh">${face()}<p id="bSay">${fmt(q)}</p></div>`;
  const bsay = (t, c, pose) => { const p = $('#bSay'); p.className = c || ''; p.innerHTML = fmt(t); lastSay = t; speak(t); $('.bh .face img').src = img(pose || (c === 'bad' ? 'sq_sweat' : c === 'good' ? 'sq_win' : 'sq')); };
  const open = h => { B.innerHTML = h; B.classList.remove('hidden'); B.scrollTop = 0; $('#dlg').inert = true; speak(B.querySelector('#bSay')?.textContent || ''); };
  const close = () => { B.classList.add('hidden'); $('#dlg').inert = false; };
  B.onclick = null; const wait = fn => new Promise(res => { B.onclick = e => { if (e.target.closest('[data-quit]')) { $('#qAsk').classList.remove('hidden'); stage.style.zIndex = 30; $('#qStay').focus(); return; } fn(e, res); }; });
  // 1. 구슬 꿰기
  const evs = shuffle(ep.ev.map((x, i) => [i, ...x]));
  open(head(1, ep.pat.q) + `<div class="evg" id="evg">${evs.map(([i, pic, n, t]) => `<button class="ev" data-i="${i}" aria-pressed="false"><span class="pic" style="${evBg(pic)}"></span><b>${esc(n)}</b><small>${esc(t)}</small><span class="no"></span></button>`).join('')}</div><div class="bact"><button class="btn" id="bGo" disabled>세 개를 골라 주세요</button></div>`);
  const strip = sel0 => `<div class="strip" role="img" aria-label="고른 사실: ${sel0.map(i => esc(ep.ev[i][1])).join(', ')}"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0,38 C40,10 70,60 110,40 S190,20 220,44 S280,30 300,40"/></svg>${sel0.map(i => `<span><i style="${evBg(ep.ev[i][0])}"></i>${esc(ep.ev[i][1])}</span>`).join('')}</div>`;
  let sel = [];
  await wait((e, res) => {
    const c = e.target.closest('.ev'); if (c && !c.disabled) { const i = +c.dataset.i; if (sel.includes(i)) sel = sel.filter(x => x !== i); else if (sel.length < 3) { sel.push(i); SFX.bead(sel.length - 1); } $$('.ev').forEach(x => { const k = sel.indexOf(+x.dataset.i); x.setAttribute('aria-pressed', String(k >= 0)); x.querySelector('.no').textContent = k >= 0 ? k + 1 : ''; }); const g = $('#bGo'); g.disabled = sel.length < 3; g.textContent = sel.length < 3 ? `${3 - sel.length}개 더 골라 주세요` : '실에 꿰기'; return; }
    if (e.target.id !== 'bGo') return; if (e.target.dataset.done) return res();
    if (sel.every(i => ep.ev[i][3])) { SFX.ok(); $('#evg').outerHTML = strip(sel) + `<div class="olist one">${sel.map(i => `<p class="fact">${esc(ep.ev[i][2])}</p>`).join('')}</div>`; B.scrollTop = 0; bsay(ep.pat.why, 'good'); e.target.dataset.done = 1; e.target.textContent = '다음'; }
    else { miss++; SFX.bad(); const w = $$('.ev').find(x => sel.includes(+x.dataset.i) && !ep.ev[+x.dataset.i][3]); if (w) re(w, 'wrong'); bsay(ep.pat.miss, 'bad'); }
  }); if (!alive(id)) return;
  // 2. 개념 찾기
  const copts = mix3(ep.con.opts);
  open(head(2, ep.con.q) + strip(sel) + `<div class="olist">${copts.map(([i, t]) => `<button class="opt" data-i="${i}"><span>${esc(t)}</span></button>`).join('')}</div><div class="bact hidden" id="bn"><button class="btn" data-next>다음</button></div>`);
  await wait((e, res) => { if (e.target.closest('[data-next]')) return res(); const b = e.target.closest('.opt'); if (!b || b.disabled) return; const o = ep.con.opts[+b.dataset.i]; b.disabled = true; if (o[1]) { SFX.ok(); b.classList.add('main'); $$('.olist .opt').forEach(x => { x.disabled = true; }); bsay(o[2], 'good'); $('#bn').classList.remove('hidden'); $('#bn button').focus(); } else { miss++; SFX.bad(); b.classList.add('no'); bsay(o[2], 'bad'); } }); if (!alive(id)) return;
  // 3. 문장 세우기
  for (let k = 0; k < 3; k++) {
    const [lab, opts] = ep.build[k], mo = mix3(opts); const good = s => s[1].find(o => o[1])[0];
    open(head(3, k === 0 ? `${ep.con.opts.find(o => o[1])[0]}${jo(ep.con.opts.find(o => o[1])[0], '을', '를')} 이어서 큰 생각을 세우자! 먼저 [[${lab}]]부터.` : `좋아! 이제 [[${lab}]]${jo(lab, '을', '를')} 골라 보자.`) + strip(sel) + `<div class="sent">${ep.build.map((s, i) => `<div class="slot ${i < k ? 'done' : i === k ? 'cur' : ''}"><b>${s[0]}</b><span>${i < k ? esc(good(s)) : i === k ? '?' : ''}</span></div>`).join('')}</div><div class="olist">${mo.map(([i, t]) => `<button class="opt" data-i="${i}"><span>${esc(t)}</span></button>`).join('')}</div>`);
    await wait((e, res) => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const o = opts[+b.dataset.i]; b.disabled = true; if (o[1]) { SFX.bead(k); const s = $('.slot.cur'); s.className = 'slot done'; s.lastElementChild.textContent = o[0]; $$('.olist .opt').forEach(x => { x.disabled = true; }); bsay(k < 2 ? '바로 그거야!' : '한 문장이 되었어! 법정으로 가자!', 'good'); setTimeout(res, k < 2 ? 700 : 1100); } else { miss++; SFX.bad(); b.classList.add('no'); bsay(o[2], 'bad'); } }); if (!alive(id)) return;
  }
  close(); const text = ST.line(ep), R = CI.judge(text, '중');
  // 4. 반대신문
  bgm('bgm_trial'); $('#vChip').textContent = `사건 ${ep.no} · 재판`; lives(trust);
  await line('judge', `사건 ${ep.no}, "${ep.title}" 재판을 시작한다. 변호인, 큰 생각을 말해 보아라.`, 'gavel'); if (!alive(id)) return; card(anatHTML(R), '변호 측의 중심아이디어'); await line('sq', '이것이 사건을 꿰는 큰 생각입니다!', 'point'); card('');
  for (const [claim, q, ans, why] of ep.cross) {
    if (!alive(id)) return; bgm('bgm_trial', 1.07); shot('prosecution', { pose: 'point' }); await burst('이의 있음!', 'fox'); await line('fox', claim, 'point'); let done = false; const used = new Set();
    while (!done && alive(id)) {
      card(esc(claim), '검사의 주장'); shot('defense', { pose: 'normal' }); await say('sq', `(${q})`, false); if (!alive(id)) return;
      const v = +await ask(ep.ev.map((x, i) => `<button class="opt evo" data-v="${i}" ${used.has(i) ? 'disabled' : ''}><span class="pic" style="${evBg(x[0])}"></span><span>${esc(x[1])}<small>${esc(x[2])}</small></span></button>`).join('')); if (!alive(id)) return;
      if (ans.includes(v)) { done = true; bgm('bgm_trial', 1); card(''); shot('defense', { pose: 'point' }); await burst('받아라!', 'sq'); if (!alive(id)) return; card(esc(ep.ev[v][2]), '증거 · ' + ep.ev[v][1], ep.ev[v][0]); await line('sq', why, 'point'); SFX.shock(); shake(); await line('fox', ['크윽…! 그, 그런 증거가…!', '으윽! 말문이 막히오…!'][rnd(2)], 'shock'); card(''); }
      else { used.add(v); miss++; trust = Math.max(1, trust - 1); lives(trust); SFX.bad(); flash(true); card(''); await line('judge', `"${ep.ev[v][1]}"${jo(ep.ev[v][1], '으로는', '로는').replace(/^으로는$/, KOL.josaRo(ep.ev[v][1]) + '는')} 검사의 말을 뒤집을 수 없다. 검사의 말과 [[반대되는 사실]]을 찾아보아라.`, 'normal'); }
    }
  }
  // 5. 다른 곳에도 통하는지
  if (!alive(id)) return; $('#vLives').classList.add('hidden'); await line('judge', '마지막 시험이다. 진짜 큰 생각은 [[다른 때, 다른 곳]]에서도 통해야 한다.', 'normal'); let solved = false; const no = new Set(), tm = mix3(ep.tr.opts);
  while (!solved && alive(id)) { card(anatHTML(R), '큰 생각'); shot('judge', { pose: 'normal' }); await say('judge', ep.tr.q, false); const v = +await ask(tm.map(([i, t]) => optHTML(i, t, '', no.has(i) ? 'no" disabled="' : '')).join('')); if (!alive(id)) return; card(''); const o = ep.tr.opts[v]; if (o[1]) { solved = true; SFX.ok(); await line('judge', o[2], 'smile'); } else { miss++; no.add(v); SFX.bad(); await line('judge', o[2], 'normal'); } }
  if (!alive(id)) return; await line('judge', '판결을 내리겠다!', 'gavel'); await verdictAnim('master'); if (!alive(id)) return;
  bgm('bgm_lobby'); shot('place', { sq: 'win', right: 'c' }); for (const [w, t, p] of ep.outro) { if (w === 'judge') await line('judge', t, p); else await pline(w, t, p); if (!alive(id)) return; }
  // 결과
  const s = miss <= 1 ? 3 : miss <= 4 ? 2 : 1, old = P.story[ep.id], first = !old; P.story[ep.id] = { s: Math.max(s, old ? old.s : 0), t: Date.now() }; saveP(); guard = false;
  sink = []; if (first) gain(30 + s * 10, '사건 해결'); if (ep.no === 1) badge('story1'); if (ST.EP.every(e => P.story[e.id])) badge('storyAll'); const rw = sink; sink = null;
  open(`<div class="res"><h2>사건 ${ep.no} 해결!</h2>${stars(s)}<p class="big">${esc(text)}</p><p>${s === 3 ? '거의 틀리지 않고 풀었어요!' : '다시 풀면 별을 더 모을 수 있어요.'}</p>${rwHTML(rw)}<div class="btns"><button class="btn" data-own>내 말로 바꿔 써 보기</button>${ep.no < 6 ? '<button class="btn ghost" data-nx>다음 사건으로</button>' : ''}<button class="btn ghost" data-hub>사무소로</button></div></div>`); [0, 1, 2].slice(0, s).forEach(i => SFX.star(i));
  B.onclick = e => { if (e.target.closest('[data-hub]')) { close(); goHub(); } else if (e.target.closest('[data-nx]')) { close(); story(ST.EP[ep.no]); } else if (e.target.closest('[data-own]')) { close(); goHub(); openWrite({ title: '내 말로 바꿔 쓰기', sub: `"${ep.title}" 사건의 큰 생각을 내 말로 다시 써 보세요.`, brief: `<div class="full"><b>사건에서 찾은 큰 생각</b><span>${esc(text)}</span></div>`, words: ep.rel, avoid: text, ph: '내가 찾은 큰 생각을 친구에게 말하듯 써 보세요.', onSubmit: t => trial(t, { mode: 'story', ep }) }); } };
}
$('#qStay').addEventListener('click', () => { stage.style.zIndex = ''; }); $('#qQuit').addEventListener('click', () => { stage.style.zIndex = ''; $('#dlg').inert = false; $('#board').classList.add('hidden'); });

/* ===== 진술서 ===== */
const LAMPS = [['A', '중요한 낱말 둘'], ['H', '어떻게·왜'], ['B', '힘 있는 끝말'], ['C', '어디서나 통함']], CHK = '<svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg>';
const TRAY = { '개념': { 저: ['가족', '친구', '마음', '약속', '동물', '식물', '물', '날씨', '놀이', '가게', '이야기', '자연'], 중: ['공동체', '규칙', '환경', '변화', '생활', '감정', '문화', '전통', '자원', '역할', '관계', '선택'], 고: ['공동체', '정체성', '관점', '책임', '균형', '권리', '이주', '기술', '에너지', '체계', '가치', '갈등'] }, '이어 주는 말': ['~을 통해', '~하면서', '~하기 위해', '~에 따라', '~하면', '~하여', '서로'], '힘 있는 끝말': { 저: ['돕는다', '만든다', '나눈다', '지켜 준다', '알려 준다', '바꾼다'], 중: ['바꾼다', '이어 준다', '만들어 간다', '해결한다', '지켜 준다', '~하게 한다'], 고: ['이끈다', '바꾸어 간다', '유지한다', '드러낸다', '넓힌다', '~하게 한다'] } };
let W = null, lampPrev = '', trayTab = '개념', wT = 0;
function openWrite(o) {
  W = o; $('#wTitle').textContent = o.title; $('#wSub').textContent = o.sub || ''; $('#wCancel').textContent = o.cancel || '닫기'; $('#wMsg').textContent = ''; const b = $('#wBrief'); b.classList.toggle('hidden', !o.brief); b.innerHTML = o.brief || '';
  const f = $('#wFrames'), fr = o.frames || []; f.classList.toggle('hidden', !fr.length); f.innerHTML = fr.map((x, i) => `<button class="fr" data-f="${i}"><b>${esc(x.label)}</b><span>${frHTML(x.text)}</span><small>${esc(x.why)} 누르면 아래에 들어가요.</small></button>`).join('');
  const t = $('#wText'); t.value = o.prefill || ''; t.placeholder = o.ph || (grade() === '저' ? '예: 동물은 먹이를 찾기 위해 움직인다.' : '예: 사람들은 기후에 맞추어 집과 옷을 바꾼다.'); lampPrev = ''; renderTray(); openW('#wWrite', '#wTitle'); lamps(true); if (innerWidth > 760) setTimeout(() => t.focus(), 60);
}
const frHTML = t => esc(t).replace(/\[(.+?)\]/g, '<mark>$1</mark>');
function lamps(quiet) { const v = $('#wText').value.trim(), n = v.replace(/\s/g, '').length; $('#wCnt').textContent = n + '자'; let on = { A: 0, H: 0, B: 0, C: 0 }; if (n >= 4 && !/\[/.test(v)) { const r = judgeB(v), d = Object.fromEntries(r.domains.map(x => [x.k, x.score])), junk = r.fatal === '엉터리'; on = { A: !junk && d.A >= 2, H: !junk && r.anatomy.some(a => a.role === 'how'), B: !junk && d.B >= 2 && !r.fatal, C: !junk && d.C >= 2 && !r.anatomy.some(a => a.role === 'bad') }; } const k = JSON.stringify(on); if (k === lampPrev) return; if (!quiet && lampPrev && LAMPS.some(([x]) => on[x] && !JSON.parse(lampPrev)[x])) SFX.lamp(); lampPrev = k; $('#wLamps').innerHTML = LAMPS.map(([x, t]) => `<div class="lamp ${on[x] ? 'on' : ''}"><i>${CHK}</i>${t}<span class="sr">${on[x] ? ' 켜짐' : ' 꺼짐'}</span></div>`).join(''); }
function renderTray() { const g = grade() === '교사' ? '고' : grade(); const pick = k => { const x = TRAY[k]; return Array.isArray(x) ? x : x[g]; }; let ws = pick(trayTab); if (trayTab === '개념' && W && W.words) ws = [...W.words, ...ws.filter(x => !W.words.includes(x))]; $('#wTray').innerHTML = `<div class="tl" role="tablist">${Object.keys(TRAY).map(k => `<button role="tab" aria-selected="${k === trayTab}" data-t="${k}">${k}</button>`).join('')}</div><div class="wd">${ws.map(w => `<button class="chip" data-ins="${esc(w)}">${esc(w)}</button>`).join('')}</div>`; }
function insert(w) { const t = $('#wText'); let a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a; const pre = t.value.slice(0, a); let x = w.replace(/^~(을 |에 )?/, (m, j) => j && pre && /[가-힣]$/.test(pre.trimEnd()) ? (j === '을 ' ? jo(pre.trimEnd(), '을', '를') + ' ' : '에 ') : ''); if (/^~(을|에) /.test(w)) t.value = pre.trimEnd() + t.value.slice(a), z -= pre.length - pre.trimEnd().length, a = pre.trimEnd().length; else if (a && !/\s$/.test(t.value.slice(0, a))) x = ' ' + x; if (t.value.length + x.length > 200) { $('#wMsg').textContent = '200자를 넘어서 더 넣을 수 없어요.'; return; } t.value = t.value.slice(0, a) + x + t.value.slice(z); a += x.length; t.focus(); t.setSelectionRange(a, a); lamps(); }
const selBlank = () => { const t = $('#wText'), m = t.value.match(/\[[^\]]*\]/); if (m) { t.focus({ preventScroll: true }); t.setSelectionRange(m.index, m.index + m[0].length); } };
$('#wText').oninput = () => { $('#wMsg').textContent = ''; clearTimeout(wT); wT = setTimeout(() => lamps(), 180); };
$('#wTray').onclick = e => { const t = e.target.closest('[data-t]'); if (t) { trayTab = t.dataset.t; renderTray(); return; } const c = e.target.closest('[data-ins]'); if (c) insert(c.dataset.ins); }; $('#wBrief').onclick = e => { const c = e.target.closest('[data-ins]'); if (c) insert(c.dataset.ins); };
$('#wFrames').onclick = e => { const f = e.target.closest('[data-f]'); if (!f) return; $('#wText').value = W.frames[+f.dataset.f].text; SFX.paper(); lamps(); inSheet($('#wText')); selBlank(); };
$('#wCancel').onclick = () => { const o = W; closeW('#wWrite'); if (o && o.onCancel) o.onCancel(); };
$('#wGo').onclick = () => { const v = $('#wText').value.trim(), m = $('#wMsg'); if (!v) { m.textContent = '먼저 문장을 써 주세요.'; $('#wText').focus(); return; } if (/\[[^\]]*\]/.test(v)) { m.textContent = '노란 빈칸을 내 말로 채워 주세요.'; selBlank(); return; } if (v.replace(/\s/g, '').length < 5) { m.textContent = '조금 더 길게, "무엇은 무엇을 어떻게 한다."로 써 보세요.'; $('#wText').focus(); return; } if (W.avoid && v.replace(/[\s.]/g, '') === W.avoid.replace(/[\s.]/g, '')) { m.textContent = '똑같이 옮겨 쓰면 내 문장이 아니에요. 낱말을 바꾸어 내 말로 써 보세요.'; return; } const o = W; closeW('#wWrite'); o.onSubmit(v); };
const briefHTML = c => `<div><b>주제</b><span>${esc(c.topic)}</span></div><div><b>탐구 주제</b><span>${esc(c.theme)}</span></div><div><b>핵심개념</b><span>${esc(c.concepts.join(', '))}</span></div><div><b>관련 개념</b><span>${c.related.map(k => `<button class="lnk" data-ins="${esc(k)}">${esc(k)}</button>`).join(' · ')}</span></div>${c.note ? `<div><b>한마디</b><span>${esc(c.note)}</span></div>` : ''}`;

function startMode(m, c, daily) {
  if (m === 'free') openWrite({ title: '정식 재판', sub: '우리 단원에서 알게 된 큰 생각을 한 문장으로 써 보세요.', prefill: load('draft', ''), onSubmit: t => { save('draft', t); trial(t, { mode: 'free' }); } });
  if (m === 'case') { const cs = c || pickCase(); openWrite({ title: daily ? '오늘의 사건' : cs.teacher ? '선생님의 의뢰' : '사건 의뢰', sub: '관련 개념을 하나 이상 넣어 중심아이디어를 세워 보세요.', brief: briefHTML(cs), words: cs.related, onSubmit: t => trial(t, { mode: 'case', c: cs, daily }) }); }
  if (m === 'evidence') evidenceGame(); if (m === 'judgeplay') judgeGame();
  if (m === 'ladder') { const cs = c || pickCase(); openWrite({ title: '사다리 오르기', sub: '같은 주제를 지키면서 "어떻게? 왜?"를 넣어 2수준 이상으로 키워 보세요.', brief: `<div class="full"><b>1수준 문장 · ${esc(cs.topic)}</b><span>${esc(cs.l1)}</span></div>`, words: cs.related, prefill: cs.l1, frames: judgeB(cs.l1).rewrite, onSubmit: t => trial(t, { mode: 'ladder', c: cs }) }); }
}

/* ===== 재판 ===== */
function evaluate(text, o) {
  let r = judgeB(text), cc = null, lad = null; const good = () => r.verdict === 'pass' || r.verdict === 'master', swap = (x, iss) => { r = Object.assign({}, r, x); if (iss) r.issues = [iss, ...r.issues]; };
  if (o.mode === 'case') { cc = CI.caseCheck(text, o.c); if (!cc.ok && good()) swap({ verdict: 'retrial', level: 1, off: true, reasonSummary: '좋은 문장이지만, 의뢰서의 개념과 이어지지 않았어요.', nextStep: { question: '의뢰서의 관련 개념을 넣었나요?', hint: `관련 개념(${o.c.related.join(', ')})을 하나 이상 넣어 보세요.` } }, { kind: 'warn', title: '의뢰서와 다른 사건이에요', detail: `"${o.c.topic}"의 관련 개념(${o.c.related.join(', ')})이 하나도 보이지 않아요.`, fix: '관련 개념을 하나 이상 넣어 다시 써 보세요.' }); }
  if (o.mode === 'ladder') { lad = CI.ladderCheck(o.c, text, grade()); if (lad.passed && !lad.keep) swap({ verdict: 'retrial', off: true, reasonSummary: '좋은 문장이지만, 처음 문장과 주제가 달라졌어요.', nextStep: { question: '처음 문장의 주제를 지켰나요?', hint: `"${o.c.l1}"에서 출발해 "어떻게? 왜?"를 붙여 보세요.` } }, { kind: 'warn', title: '처음 문장과 다른 주제가 되었어요', detail: `사다리는 "${o.c.topic}" 주제를 지키면서 올라가야 해요.`, fix: '처음 문장의 낱말을 살리고 "어떻게? 왜?"를 더해 보세요.' }); }
  if (o.mode === 'story' && r.issues[0] && r.issues[0].code === 'A') { const m = o.ep.rel.filter(w => !text.includes(w)); if (m.length) r = Object.assign({}, r, { issues: r.issues.map((x, i) => i ? x : Object.assign({}, x, { fix: `사건에서 찾은 낱말 ${m.map(w => `"${w}"`).join(', ')} 가운데 하나를 넣어 볼까요?` })) }); }
  if (o.c && o.c.l2) { r = Object.assign({}, r, { similar: o.c, improved: [2, 3].filter(l => l > r.level).map(l => ({ level: l, text: o.c['l' + l] })) }); }
  return { r, cc, lad };
}
const OV = ['reject', 'retrial', 'pass', 'master'];
const PROBE = { odd: r => `"${r.odd[0]}"${jo(r.odd[0], '과', '와')} "${r.odd[1]}"? 그런 일이 [[실제로]] 일어난단 말이오? 예를 들어 보시오!`, A: r => r.concepts[0] ? `"${r.concepts[0]}" 말고는 보이지 않소. [[무엇과 무엇]]의 관계란 말이오?` : '개념이 하나도 보이지 않소! [[무엇에 대한]] 생각이오?', weak: r => `"${(r.weakVerb && r.weakVerb.phrase) || '그렇다'}"? 그래서 [[어떻게]], [[왜]] 그렇다는 거요?`, past: () => '그건 [[지나간 일]] 아니오! 지금도, 다른 곳에서도 그렇소?', spec: r => `그건 [[거기서만]] 맞는 말 아니오? 다른 곳에도 통하겠소?`, num: () => '숫자는 [[그때 그곳]]의 사실일 뿐이오!', me: () => '변호인 [[한 사람]]의 이야기 아니오? 다른 사람도 그렇소?', abs: r => `"${r.anatomy.find(a => a.why === '지나친 말')?.w || '모든'}"이라고 했소? 안 맞는 경우가 [[하나라도]] 있으면 어쩔 거요!`, opinion: () => '그건 변호인의 [[느낌]]일 뿐이오! 증거로 보여 줄 수 있소?', long: () => '너무 길어서 [[무엇이 중요한지]] 모르겠소!', off: () => '좋은 말이오. 하지만 [[맡은 사건]]과 상관없지 않소!' };
const FATALQ = { '질문': '그건 [[질문]]이지 답이 아니오! 변호인의 답은 무엇이오?', '주제': '낱말만 던져 놓고 무엇을 말하려는 거요? 그것이 [[어떻게]] 된다는 거요?', '여러 문장': '말이 여러 개요! [[가장 큰 생각]] 하나만 고르시오!', '활동': '그건 수업에서 [[할 일]]이오! 하고 나서 무엇을 알게 되었소?', '교훈': '이래라저래라 하는 말은 증거가 아니오! [[왜]] 그래야 하는지를 설명하시오!', '사실': '하! 역시 그냥 [[사실]]이구려. 내 수첩에도 삼만 개나 있소!', '엉터리': '…무슨 말인지 도무지 [[알 수가 없소]].' };
async function trial(text, o) {
  o.drafts = o.drafts || []; o.chain = o.chain || Date.now(); let chance = o.chance ?? 2, E = evaluate(text, o), r = E.r, first = null; const note = () => o.drafts.push({ text, verdict: r.verdict, level: r.level }); note(); first = first || r;
  const id = startCourt(MT[o.mode]); bgm('bgm_trial'); let round = 0;
  if (!S.quick) {
    if (o.drafts.length === 1) await line('sq', '변호 측, 중심아이디어를 제출하겠습니다!', 'normal');
    while (alive(id)) {
      const good = r.verdict === 'pass' || r.verdict === 'master', top = r.issues.find(i => i.kind === 'fatal') || r.issues.find(i => i.kind === 'warn') || r.issues[0];
      shot('judge', { pose: 'normal' }); card(anatHTML(r, 0), round ? `고친 문장 · ${round + 1}번째` : '제출된 중심아이디어'); await say('judge', round ? '고친 문장을 읽어 보겠다.' : '흠… 문장을 한 마디씩 읽어 보겠다.', false); if (!alive(id)) return;
      const ws = $$('#vCard .w'); for (let i = 0; i < ws.length; i++) { if (r.anatomy[i]?.role) { ws[i].className = 'w ' + r.anatomy[i].role; if (!skipping) { SFX.type(); await sleep(150); } } } if (!skipping) await sleep(450); if (!alive(id)) return;
      if (r.verdict === 'master') { card(''); await line('fox', '흥, 겉보기만 그럴싸한 문장 아니오?', 'angry'); if (!alive(id)) return; shot('defense', { pose: 'point' }); await burst('받아라!', 'sq'); await line('sq', `${r.strengths[1] || r.strengths[0] || '개념과 개념을 이었습니다!'}\n그리고 [[무엇이 달라지는지]]까지 담았습니다!`, 'point'); SFX.shock(); shake(); await line('fox', '마, 말도 안 돼애애!', 'shock'); await line('judge', '이, 이건…!', 'shock'); break; }
      card(''); bgm('bgm_trial', 1.07); if (!alive(id)) return; shot('prosecution', { pose: good ? 'normal' : 'point' });
      if (good) await line('fox', '문장은 제법이오. 하지만… [[그래서 무엇이 달라진단]] 말이오?', 'normal');
      else { await burst(r.fatal ? '이의 있음!' : '잠깐!', 'fox'); const code = r.off ? 'off' : top && top.code; await line('fox', r.fatal ? FATALQ[r.fatal] || FATALQ['사실'] : PROBE[code] ? PROBE[code](r) : '이 문장만으로는 부족하오! [[어떻게, 왜]] 그런지 더 또렷이 말해 보시오!', 'point'); }
      if (!alive(id)) return; shot('defense', { pose: good ? 'normal' : 'sweat' });
      if (!chance) { await say('sq', good ? '(여기까지 왔으니 판결을 받아 보자!)' : '(으… 맞는 말이야. 판결을 듣고 다시 고쳐 보자.)'); break; }
      await say('sq', good ? '(합격은 할 것 같아. 명판결에 도전해 볼까?)' : '(맞는 말이야. 지금 고치면 판결이 달라질 거야!)', false); if (!alive(id)) return;
      const v = await ask(optHTML('fix', good ? '명판결에 도전하기' : '문장 고쳐서 다시 변론하기', `고칠 기회 ${chance}번`, 'main') + optHTML('go', '이대로 판결 받기')); if (!alive(id)) return; if (v === 'go') break;
      const nt = await new Promise(res => openWrite({ title: '문장 고치기', sub: top ? `${dot(top.title)} ${top.fix || ''}` : r.nextStep.hint, prefill: text, frames: r.off ? [] : r.rewrite, words: o.c ? o.c.related : o.ep ? o.ep.rel : r.concepts.slice(0, 3), cancel: '취소', onSubmit: res, onCancel: () => res(null) })); if (!alive(id)) return;
      if (nt == null || nt === text) continue; const pv = OV.indexOf(r.verdict), pl = r.level; chance--; round++; text = nt; if (o.mode === 'free') save('draft', text); E = evaluate(text, o); r = E.r; note(); const nv = OV.indexOf(r.verdict);
      shot('defense', { pose: 'point' }); await burst('이의 있음!', 'sq'); await line('sq', nv > pv || r.level > pl ? '문장을 고쳤습니다! 이번엔 다를 겁니다!' : '다시 한번 들어 주십시오!', 'point'); if (nv > pv) { SFX.shock(); await line('fox', ['오호, 달라졌소…!', '음?! 제법이오.'][rnd(2)], 'shock'); }
    }
    if (!alive(id)) return; bgm('bgm_trial', 1); await line('judge', '판결을 내리겠다!', 'gavel');
  }
  if (!alive(id)) return; if (S.quick) { shot('judge', { pose: 'gavel' }); plate('judge'); $('#dText').textContent = '판결!'; } await verdictAnim(r.verdict); if (!alive(id)) return;
  if (!S.quick) await line('judge', r.verdict === 'master' ? '어느 단원에 가져가도 빛날 생각이로다!' : r.nextStep.question, r.verdict === 'reject' || r.verdict === 'retrial' ? 'normal' : 'smile'); if (!alive(id)) return;
  // 기록
  sink = []; const good = r.verdict === 'pass' || r.verdict === 'master', L = load('log', []), prev = L[0], fd = o.daily && P.todayDone !== today() && good, up = OV.indexOf(r.verdict) > OV.indexOf(o.drafts[0].verdict); const copy = r.copyOf && !(o.mode === 'story');
  P.st.trials++; badge('first'); if (r.verdict === 'master' && !copy) { P.st.masters++; badge('master'); } if (good && prev && prev.verdict === 'reject') badge('comeback'); if (up) { P.st.fixes = (P.st.fixes || 0) + 1; badge('fixer'); } if (fd) P.todayDone = today();
  const th = o.c ? o.c.theme : o.ep ? o.ep.theme : r.themes[0]; if (th && good && !P.st.themes.includes(th)) { P.st.themes.push(th); if (P.st.themes.length >= 6) badge('six'); } if (E.lad && E.lad.up && E.lad.keep) { P.st.ladders++; if (P.st.ladders >= 3) badge('ladder3'); }
  const pb = P.best[o.mode], pi = OV.findIndex(k => V[k].label === pb); if (OV.indexOf(r.verdict) > pi) P.best[o.mode] = V[r.verdict].label; saveP(); gain(copy ? 2 : V[r.verdict].xp + (fd ? 20 : 0) + (up ? 10 : 0), copy ? '판례를 그대로 옮긴 문장' : V[r.verdict].label + (up ? ' · 고쳐 쓰기 보너스' : '') + (fd ? ' · 오늘의 사건 보너스' : ''));
  L.unshift({ text, verdict: r.verdict, level: r.level, mode: o.mode, t: Date.now(), d: r.domains.map(x => x.score), chain: o.chain, g: grade() }); save('log', L.slice(0, 150)); const rw = sink; sink = null; guard = false; report(r, o, E.cc, rw);
}

/* ===== 판결문 ===== */
const BATU = [['B', '넓은가', '여러 가지 일에 두루 통하나요?', 'Broad'], ['A', '생각 낱말인가', '물건 하나가 아니라 개념으로 말하나요?', 'Abstract'], ['T', '언제나 통하는가', '옛날에도 앞으로도 맞나요?', 'Timeless'], ['U', '누구에게나 통하는가', '다른 곳, 다른 사람에게도 맞나요?', 'Universal']];
const ROLE = [['concept', '중요한 낱말'], ['how', '어떻게·왜'], ['verb', '힘 있는 끝말'], ['weak', '약한 끝말'], ['bad', '고칠 곳']];
const issHTML = i => `<div class="iss ${i.kind}"><b>${esc(i.title)}</b>${i.detail ? `<p>${esc(i.detail)}</p>` : ''}${i.fix ? `<p class="fx">${esc(i.fix)}</p>` : ''}</div>`;
function report(r, o, cc, rw = []) {
  const v = V[r.verdict], c = 'c-' + r.verdict, good = r.verdict === 'pass' || r.verdict === 'master', O = { fatal: 0, warn: 1, tip: 2 }; const iss = r.issues.map((x, k) => [x, k]).sort((x, y) => O[x[0].kind] - O[y[0].kind] || x[1] - y[1]).map(x => x[0]); const top = iss[0], rest = iss.slice(1), used = ROLE.filter(([k]) => r.anatomy.some(a => a.role === k)), low = grade() === '저'; const fr = r.off ? null : r.rewrite[0];
  $('#rBody').innerHTML = `<div class="rtop"><span>${MT[o.mode]} · ${GNAME[grade()]} 기준</span><button class="tb dark" id="rHub">사무소로</button></div>
  <div class="rv"><div class="stamp ${c}"><span>${v.label}<small>${r.fatal ? '다시 쓰기' : LVN[r.level]}</small></span></div><div><h2 class="sr">판결: ${v.label}</h2><p class="rsum">${esc(r.reasonSummary)}</p></div></div>${rwHTML(rw)}
  <div class="anat"><p class="s">${anatHTML(r)}</p><div class="leg">${used.map(([k, n]) => `<span class="w ${k}">${n}</span>`).join('')}</div></div>
  ${r.spell.length ? `<p class="sp">맞춤법 살피기 ${r.spell.map(([a, b]) => `<s>${esc(a)}</s> → <b>${esc(b)}</b>`).join(', ')} <br>판결에는 넣지 않았어요.</p>` : ''}
  ${r.copyOf ? `<p class="sp">판례집의 "${esc(r.copyOf)}" 문장과 똑같아요. 내 말로 바꾸어 써야 진짜 내 생각이 돼요.</p>` : ''}
  ${top || fr ? `<div class="first ${good ? 'ok' : ''}"><em>${good ? '다음 도전' : '가장 먼저 고칠 것'}</em><h3>${esc(good ? (r.verdict === 'master' ? '다른 단원에도 통할까요?' : r.nextStep.question) : top.title)}</h3><p>${esc(good ? r.nextStep.hint : top.detail)}</p>${!good && top.fix ? `<p class="fix">${esc(top.fix)}</p>` : ''}${fr && r.verdict !== 'master' ? `<button class="fr" data-use="0"><b>내 문장으로 고치기</b><span>${frHTML(fr.text)}</span><small>${esc(fr.why)}</small></button>` : ''}</div>` : ''}
  <div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="p1">살펴보기</button><button role="tab" aria-selected="false" data-tab="p2">더 나은 문장</button>${low ? '' : '<button role="tab" aria-selected="false" data-tab="p3">PYP 점검</button>'}</div>
  <div data-pane="p1">${o.drafts && o.drafts.length > 1 ? `<div class="blk"><h3>내 문장이 자란 길</h3><div class="grow2">${o.drafts.map((d, i) => `<div class="gv"><i>${i + 1}</i><span><span class="lv v${OV.indexOf(d.verdict)}">${V[d.verdict].label}</span></span><span>${esc(d.text)}</span></div>`).join('')}</div></div>` : ''}
    ${r.strengths.length ? `<div class="blk"><h3>잘한 점</h3><ul class="good">${r.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${rest.length && !(low && good) ? `<div class="blk"><h3>${good ? '더 다듬는다면' : '함께 고치면 좋은 것'}</h3>${rest.slice(0, low ? 1 : 3).map(issHTML).join('')}</div>` : ''}
    <div class="blk"><h3>큰 생각의 계단</h3><div class="lad">${[0, 1, 2, 3].map(l => `<div class="${(r.fatal ? 0 : r.level) === l ? 'on' : ''}"><b>${LVN[l]}</b>${['아직 사실', '이어 썼지만 약함', '어떻게·왜', '그래서 무엇이'][l]}</div>`).join('')}</div></div>
    ${!r.fatal ? `<div class="blk"><h3>여섯 부분</h3><div class="dms">${r.domains.map(d => `<div class="dm ${d.k === r.lowest && d.score < 3 ? 'low' : ''}"><span>${esc(d.name.replace(/\(.*\)/, ''))}${d.k === r.lowest && d.score < 3 ? `<em>${good ? '다음 목표' : '먼저'}</em>` : ''}</span><span role="img" aria-label="3칸 중 ${d.score}칸">${[0, 1, 2].map(i => `<i class="${i < d.score ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div></div>` : ''}
    ${cc ? `<div class="blk"><h3>의뢰서의 관련 개념</h3><div class="tags">${o.c.related.map(w => `<span class="tg ${cc.usedRel.includes(w) ? 'on' : ''}">${esc(w)}</span>`).join('')}</div></div>` : ''}
    <button class="btn ghost" id="rPic">판결문 그림으로 저장</button></div>
  <div data-pane="p2" class="hidden">${r.rewrite.length && !r.off ? `<div class="blk"><h3>내 문장에서 출발하기</h3><div class="frames">${r.rewrite.map((x, i) => `<button class="fr" data-use="${i}"><b>${esc(x.label)}</b><span>${frHTML(x.text)}</span><small>${esc(x.why)}</small></button>`).join('')}</div></div>` : ''}
    ${r.similar && r.similar.l1 ? `<div class="blk"><h3>비슷한 판례 · ${esc(r.similar.topic)}</h3>${['fact', 'l1', 'l2', 'l3'].map((k, l) => `<div class="rung"><span class="lv v${l}">${LVN[l]}</span><span>${esc(r.similar[k])}</span></div>`).join('')}<p class="note">한 칸씩 무엇이 더해졌는지 견주어 보고, 내 문장에도 더해 보세요.</p></div>` : ''}
    ${r.weakVerb ? `<div class="blk"><h3>약한 끝말 바꾸기</h3><p>"${esc(r.weakVerb.phrase || r.weakVerb.name)}" 대신 <b>${esc(r.weakVerb.swaps.join(', '))}</b></p></div>` : ''}</div>
  ${low ? '' : `<div data-pane="p3" class="hidden"><div class="blk"><h3>꼭 지킬 일곱 가지</h3><div class="ckg">${r.gates.map(g => `<div class="ck ${g.st === 'pass' ? '' : g.st === 'warn' ? 'w' : 'n'}"><i>${g.st === 'pass' ? '✓' : g.st === 'warn' ? '!' : '✕'}</i>${esc(g.name)}</div>`).join('')}</div></div><div class="blk"><h3>BATU 네 가지 조건</h3><div class="ckg">${BATU.map(([k, n, q, en]) => `<div class="ck ${r.batu[k] ? '' : 'n'}"><i>${r.batu[k] ? '✓' : '✕'}</i><span><b>${k} · ${n}</b> <small>${en}</small></span></div>`).join('')}</div></div><div class="blk"><h3>핵심개념</h3><div class="tags">${D.KEY_CONCEPTS.map(k => `<span class="tg ${r.keyConcepts.includes(k.name) ? 'on' : ''}">${k.name}</span>`).join('')}</div></div><div class="blk"><h3>탐구 주제</h3><div class="tags">${D.THEMES.map(t => `<span class="tg ${r.themes.includes(t.name) ? 'on' : ''}">${t.name}</span>`).join('')}</div></div></div>`}
  <div class="act r">${r.verdict === 'master' ? `<button class="btn" id="rNext">${o.mode === 'free' || o.mode === 'story' ? '새 문장 쓰기' : '다음 사건'}</button>` : `${good ? `<button class="btn ghost" id="rNext">${o.mode === 'free' || o.mode === 'story' ? '새 문장' : '다음 사건'}</button>` : ''}<button class="btn" id="rAgain">${good ? '명판결에 도전' : '고쳐서 다시 재판'}</button>`}</div>`;
  openW('#wReport', 'h2'); const again = f => { closeW('#wReport'); const x = r.rewrite[f]; openWrite({ title: '문장 고치기', sub: top && !good ? `${dot(top.title)} ${top.fix || ''}` : r.nextStep.hint, brief: o.mode === 'case' ? briefHTML(o.c) : o.mode === 'ladder' ? `<div class="full"><b>처음 문장</b><span>${esc(o.c.l1)}</span></div>` : '', prefill: x ? x.text : r.text, frames: r.off ? [] : r.rewrite, words: o.c ? o.c.related : r.concepts.slice(0, 3), cancel: '판결문으로', onCancel: () => openW('#wReport', 'h2'), onSubmit: t => { if (o.mode === 'free') save('draft', t); trial(t, Object.assign(o, { chance: 2 })); } }); if (x) setTimeout(selBlank, 120); };
  $('#rHub').onclick = goHub; const ag = $('#rAgain'), nx = $('#rNext'); if (ag) ag.onclick = () => again(-1); if (nx) nx.onclick = () => { goHub(); if (o.mode === 'free' || o.mode === 'story') { save('draft', ''); startMode('free'); } else startMode(o.mode); }; $('#rPic').onclick = () => picture(r, o);
  $('#rBody').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) { $$('#rBody [data-tab]').forEach(b => b.setAttribute('aria-selected', String(b === t))); $$('#rBody [data-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.pane !== t.dataset.tab)); } const u = e.target.closest('[data-use]'); if (u) again(+u.dataset.use); };
}
/* 판결문 그림 */
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
function wrapT(g, t, w) { const out = []; let l = ''; for (const x of t.split(' ')) { const n = l ? l + ' ' + x : x; if (g.measureText(n).width > w && l) { out.push(l); l = x; } else l = n; } if (l) out.push(l); return out; }
async function picture(r, o) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), disp = '"Black Han Sans","Noto Sans KR","Apple SD Gothic Neo",sans-serif', body = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif', ink = '#2a1d14'; try { await document.fonts.load('60px "Black Han Sans"', '판결'); } catch (e) {}
  g.fillStyle = '#2f5b3f'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#f6ecd4'; g.fillRect(44, 44, 992, 1262); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(44, 44, 992, 1262); g.lineWidth = 2; g.strokeRect(62, 62, 956, 1226); g.fillStyle = ink; g.textAlign = 'center'; g.font = `84px ${disp}`; g.fillText('판 결 문', 540, 190); g.fillStyle = '#e3a93a'; g.fillRect(400, 222, 280, 10);
  g.fillStyle = '#6b5a48'; g.font = `500 32px ${body}`; const d = new Date(); g.fillText(`${lawyer()} · ${GNAME[grade()]} · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`, 540, 290); const topic = o.c ? o.c.topic : o.ep ? o.ep.title : ''; if (topic) g.fillText(`주제: ${topic}`, 540, 338);
  let sz = 66; g.font = `${sz}px ${disp}`; let ls = wrapT(g, r.text, 840); while (ls.length > 5 && sz > 40) { sz -= 6; g.font = `${sz}px ${disp}`; ls = wrapT(g, r.text, 840); } g.fillStyle = '#fdf7e8'; const bh = ls.length * sz * 1.42 + 80; g.fillRect(90, 390, 900, bh); g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(90, 390, 900, bh); g.fillStyle = ink; ls.forEach((l, i) => g.fillText(l, 540, 390 + 52 + sz * .8 + i * sz * 1.42));
  let y = 390 + bh + 66; g.font = `600 31px ${body}`; g.textAlign = 'left'; for (const s of r.strengths.slice(0, 2)) { const w = wrapT(g, s, 520); g.fillStyle = '#2f5b3f'; g.fillText('✓', 100, y); g.fillStyle = ink; w.slice(0, 2).forEach(l => { g.fillText(l, 142, y); y += 44; }); y += 12; }
  const j = await loadImg(img(r.verdict === 'reject' || r.verdict === 'retrial' ? 'judge' : 'judge_smile')); if (j) { const h = 460, w = j.width * h / j.height; g.drawImage(j, 1016 - w, 1284 - h, w, h); }
  const col = { reject: '#a32f1c', retrial: '#a45c0b', pass: '#2f5b3f', master: '#a86f00' }[r.verdict]; g.save(); g.translate(300, 1110); g.rotate(-.18); g.strokeStyle = g.fillStyle = col; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 138, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke(); g.textAlign = 'center'; g.font = `${r.verdict === 'master' ? 72 : 88}px ${disp}`; g.fillText(V[r.verdict].label, 0, 22); g.font = `700 30px ${body}`; g.fillText(r.fatal ? '다시 쓰기' : LVN[r.level] + ' 큰 생각', 0, 72); g.restore();
  const url = c.toDataURL('image/png'); $('#picBody').innerHTML = `<div class="shead"><h2>판결문 그림</h2><button class="tb dark" id="pX">닫기</button></div><p class="sub">버튼이 안 되면 그림을 길게 눌러 저장하세요.</p><img alt="판결문: ${esc(r.text)}" src="${url}" style="width:100%;max-height:56vh;object-fit:contain"><a class="btn" style="width:100%;margin-top:14px;text-decoration:none" download="판결문.png" href="${url}">그림 저장</a>`; $('#pX').onclick = () => closeW('#wPic'); openW('#wPic', 'h2');
}

/* ===== 흠 찾기 ===== */
async function evidenceGame() {
  const id = startCourt('흠 찾기'), R = 5; let n = 5, win = 0, combo = 0; lives(n); bgm('bgm_trial');
  await line('fox', '변호인. 오늘은 내가 [[완벽한 문장]]들을 준비했소. 흠을 찾을 수 있겠소?', 'normal'); await line('judge', `문장마다 [[잘못된 낱말]]이 숨어 있다. ${R}개를 모두 찾아보아라.`, 'normal');
  for (let k = 0; k < R && n > 0 && alive(id); k++) {
    const ev = CI.makeEvidence(null, grade()); if (!ev) break; guard = k > 0; $('#vChip').textContent = `흠 찾기 ${k + 1}/${R}`; const tried = new Set(); let ok = false;
    while (!ok && n > 0 && alive(id)) {
      shot('prosecution', { pose: 'normal' }); await say('fox', tried.size ? '다시 찾아보시오. 어느 낱말이 [[문제]]요?' : '어느 낱말이 [[문제]]인지 찾아보시오.', false); if (!alive(id)) return; const v = +await ask(ev.words.map((w, i) => `<button class="chip" data-v="${i}" ${tried.has(i) ? 'disabled' : ''}>${esc(w)}</button>`).join('')); if (!alive(id)) return;
      if (ev.bad.includes(v)) { ok = true; win++; combo++; P.st.obj++; saveP(); shot('defense', { pose: 'point' }); await burst('이의 있음!', 'sq'); card(ev.words.map((w, i) => `<span class="w ${ev.bad.includes(i) ? 'bad' : ''}">${esc(w)}</span>`).join(' '), '검사가 낸 문장'); await line('sq', `"${ev.bad.map(i => ev.words[i]).join(' ')}"! ${ev.why}`, 'point'); SFX.shock(); await line('fox', combo > 2 ? `${combo}번이나 연달아…! 눈이 매섭소!` : '크윽…! 들켰나…!', 'shock'); card(esc(ev.fix), '바르게 고친 문장'); await line('judge', '이의를 받아들인다. 바른 문장은 이렇다.', 'smile'); card(''); }
      else { combo = 0; tried.add(v); n--; lives(n); SFX.bad(); flash(true); shake(); await line('judge', `"${ev.words[v].replace(/[.,]$/, '')}"에는 문제가 없다. ${tried.size > 1 ? { past: '문장의 [[끝]]을 살펴보아라.', should: '문장의 [[끝]]을 살펴보아라.', weak: '문장의 [[끝]]을 살펴보아라.', spec: '[[누구]]의 이야기인지 보아라.', abs: '[[지나친 말]]은 없는지 보아라.', num: '[[언제]]의 이야기인지 보아라.' }[ev.kind] : '다시 살펴보아라.'}`, 'normal'); }
    }
  }
  if (!alive(id)) return; if (n <= 0) await line('judge', '기회를 다 썼구나. 오늘은 여기까지. 다음에 다시 도전하여라.', 'normal'); else await line('sq', `${win}개를 모두 찾아냈다!`, 'win'); if (!alive(id)) return; const sc = `${win}/${R}`; if (!P.best.evidence || win > parseInt(P.best.evidence)) P.best.evidence = sc; saveP(); goHub(); gain(win * 10, `흠 찾기 ${sc}`); if (P.st.obj >= 10) badge('obj10');
}

/* ===== 판사 체험 ===== */
async function judgeGame() {
  const id = startCourt('판사 체험'), N = 6, G = grade(), bank = shuffle(bandBank()); bgm('bgm_trial'); let ok = 0, stk = 0, best = 0; const mk = t => { const r = judgeB(t); return { t, r, v: r.verdict }; };
  const all = bank.slice(0, 10).flatMap(c => ['fact', 'l1', 'l2', 'l3'].map(k => mk(c[k]))).concat(D.TRAPS.map(t => mk(t.text))), pool = []; for (const v of shuffle([...OV, ...shuffle(OV).slice(0, 2)])) { const c = shuffle(all.filter(x => x.v === v && !pool.includes(x)))[0]; if (c) pool.push(c); }
  await line('judge', `${lawyer()}, 오늘은 네가 [[판사석]]에 앉아 보아라. 문장 ${pool.length}개에 판결을 내리는 것이다.`, 'smile'); const VS = { reject: '중심아이디어가 아님', retrial: '관계가 약함', pass: G === '저' ? '이어서 말함' : '어떻게·왜가 있음', master: G === '저' ? '어떻게까지 있음' : '무엇이 달라지는지도' };
  for (let i = 0; i < pool.length && alive(id); i++) {
    const q = pool[i]; guard = i > 0; $('#vChip').textContent = `판사 체험 ${i + 1}/${pool.length}`; shot('wide'); card(esc(q.t), '이 문장의 판결은?'); await say('judge', '어떤 판결을 내리겠느냐?', false); if (!alive(id)) return; const v = await ask(OV.map(k => `<button class="vb ${k}" data-v="${k}">${V[k].label}<small>${VS[k]}</small></button>`).join('')); if (!alive(id)) return; SFX.gavel(); shake(); card(anatHTML(q.r), `정답 · ${V[q.v].label}`); const top = q.r.issues.find(x => x.kind !== 'tip'), why = q.v === 'reject' ? dot(top.title) : q.v === 'retrial' ? (top ? dot(top.title) : q.r.reasonSummary) : q.r.strengths.slice(-2, -1)[0] || q.r.strengths[0];
    if (v === q.v) { ok++; stk++; best = Math.max(best, stk); SFX.ok(); await line('judge', `정확하다! ${why}`, 'smile'); } else { stk = 0; SFX.bad(); await line('judge', `[[${V[q.v].label}]]이 맞다. ${why}`, 'normal'); } card('');
  }
  if (!alive(id)) return; await line('judge', `${pool.length}개 가운데 [[${ok}개]]를 바르게 판결했다. ${ok >= pool.length - 1 ? '훌륭한 판사의 자질이로다!' : '판례집을 살펴보면 금방 늘 것이다.'}`, ok >= 4 ? 'smile' : 'normal'); if (!alive(id)) return; const sc = `${ok}/${pool.length}`; if (!P.best.judgeplay || ok > parseInt(P.best.judgeplay)) P.best.judgeplay = sc; saveP(); goHub(); gain(ok * 5, `판사 체험 ${sc}`); if (best >= 5) badge('judge5');
}

/* ===== 자료실 ===== */
let bf = { th: '전체', gr: '전체', q: '' };
function openBook(k) { show('sBook'); bgm('bgm_lobby'); $('#bTitle').textContent = { cases: '판례집', codex: '법전', records: '내 기록', teacher: '선생님 도구' }[k]; ({ cases: renderCases, codex: renderCodex, records: renderRecords, teacher: renderTeacher })[k](); $('#bBody').scrollTop = 0; }
function renderCases() {
  $('#bBody').innerHTML = `<p class="lead">같은 주제가 사실에서 3수준 큰 생각으로 자라는 모습이에요. 수업에서 바로 견주어 볼 수 있게 새로 쓴 연습 문장이에요.</p><input class="search" id="cQ" aria-label="판례 찾기" placeholder="주제나 낱말로 찾기 (예: 물, 규칙)" value="${esc(bf.q)}"><div class="fil" id="fT">${['전체', ...D.THEMES.map(t => t.name)].map(n => `<button data-th="${esc(n)}">${n === '전체' ? '모든 주제' : esc(n)}</button>`).join('')}</div><div class="fil" id="fG">${['전체', '저', '중', '고'].map(n => `<button data-gr="${n}">${n === '전체' ? '모든 학년' : GNAME[n]}</button>`).join('')}</div><div class="grid" id="cL"></div>`; const list = () => { const L = D.BANK.filter(c => (bf.th === '전체' || c.theme === bf.th) && (bf.gr === '전체' || c.grade === bf.gr) && (!bf.q || [c.topic, c.l1, c.l2, c.l3, ...c.related].join(' ').includes(bf.q))); $$('[data-th]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === bf.th))); $$('[data-gr]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gr === bf.gr))); $('#cL').innerHTML = L.map(c => `<article class="pcard"><span class="k">${esc(c.theme)} · ${GNAME[c.grade]}</span><h3>${esc(c.topic)}</h3>${['fact', 'l1', 'l2', 'l3'].map((k, l) => `<div class="rung"><span class="lv v${l}">${LVN[l].replace('·주제', '')}</span><span>${esc(c[k])}</span></div>`).join('')}<p class="m">핵심개념 ${esc(c.concepts.join(', '))} · 관련 개념 ${esc(c.related.join(', '))}</p><button class="tb dark" data-lad="${c.id}">1수준 문장 키워 보기</button></article>`).join('') || '<p>찾는 판례가 없어요. 다른 낱말로 찾아보세요.</p>'; }; list(); $('#cQ').oninput = e => { bf.q = e.target.value.trim(); list(); };
  $('#bBody').onclick = e => { const a = e.target.closest('[data-th]'), b = e.target.closest('[data-gr]'), l = e.target.closest('[data-lad]'); if (a) { bf.th = a.dataset.th; list(); } if (b) { bf.gr = b.dataset.gr; list(); } if (l) { goHub(); startMode('ladder', D.BANK[+l.dataset.lad]); } };
}
function renderCodex() {
  $('#bBody').onclick = null; const RU = [['끝까지 이어진 한 문장으로', '물의 순환', '물은 열에너지에 따라 모습을 바꾸며 지구를 돈다.'], ['개념 둘 이상을 이어서', '변화는 중요하다.', '환경의 변화는 생물이 살아가는 방식을 바꾼다.'], ['"~한다"처럼 지금 말로', '사람들은 도구를 발명했다.', '사람들은 문제를 해결하기 위해 도구를 만든다.'], ['정해진 이름·숫자·곳은 빼고', '조선 사람들은 한글로 소통했다.', '사람들은 문자를 통해 생각을 다음 세대에 전한다.'], ['지키라는 말이 아니라 설명으로', '물을 아껴 써야 한다.', '사람들이 물을 쓰는 방식은 다른 생물이 쓸 물의 양을 바꾼다.'], ['질문이 아니라 답으로', '동물은 왜 이동할까?', '동물은 먹이와 기후의 변화에 따라 살 곳을 옮긴다.'], ['힘 있는 끝말로', '광고는 사람들에게 영향을 준다.', '광고는 마음을 움직이는 표현으로 사람들의 선택을 이끈다.'], ['지나친 말은 조심해서', '모든 이야기는 교훈을 준다.', '이야기는 공동체가 소중히 여기는 가치를 전할 수 있다.']];
  $('#bBody').innerHTML = `<h2>중심아이디어란?</h2><p class="lead">단원 전체에서 배우는 <b>큰 생각</b>을 한 문장으로 쓴 거예요. 사실이 구슬이라면, 중심아이디어는 구슬을 꿰는 실이에요. 다른 때와 다른 곳에도 통해야 해요.</p>
  <h2>큰 생각의 계단</h2><div class="stairs"><div><em>출발점</em><h3>사실·주제</h3>한 가지 일에만 맞는 이야기<q>오늘 실험에서 물은 100도에서 끓었다.</q></div><div><em>큰 생각을 찾으면</em><h3>1수준</h3>낱말을 이어 썼지만 끝말이 약해요<q>물은 상태가 변한다.</q></div><div><em>어떻게? 왜?</em><h3>2수준</h3>방법과 까닭이 보여요<q>물은 열에너지를 얻거나 잃으면서 상태가 바뀐다.</q></div><div><em>그래서 무엇이 달라질까?</em><h3>3수준</h3>왜 중요한지까지 담겨요<q>물의 순환은 생명체와 날씨를 이어 주어 생태계의 균형을 유지한다.</q></div></div>
  <h2>여덟 가지 규칙</h2><div class="grid">${RU.map(([h, x, o], i) => `<article class="pcard"><span class="k">규칙 ${i + 1}</span><h3>${esc(h)}</h3><div class="exs"><p class="x">${esc(x)}</p><p class="o">${esc(o)}</p></div></article>`).join('')}</div>
  <h2>BATU 네 가지 조건</h2><div class="tw"><table><thead><tr><th>조건</th><th>스스로 묻기</th><th>통과하지 못한 예</th></tr></thead><tbody>${BATU.map(([k, n, q, en], i) => `<tr><td><b>${k} · ${n}</b> (${en})</td><td data-l="묻기">${q}</td><td data-l="예">${['우리 반은 화분 세 개를 키운다.', '연필은 나무로 만든다.', '1592년에 전쟁이 일어났다.', '우리 마을 사람들은 김치를 담근다.'][i]}</td></tr>`).join('')}</tbody></table></div>
  <h2>이 법정의 판결 기준</h2><p class="lead">먼저 중심아이디어가 맞는지 보고, 여섯 부분을 0~3점으로 살핀 뒤, 학년 기준으로 판결해요.</p><div class="tw"><table><thead><tr><th>부분</th><th>1점</th><th>2점</th><th>3점</th></tr></thead><tbody>${[['개념 낱말', '개념 하나', '둘 이상', '셋 이상과 큰 개념(변화·관계·책임…)'], ['관계와 동사', '약한 끝말(중요하다·영향을 준다)', '힘 있는 끝말', '힘 있는 끝말과 어떻게·왜'], ['다른 곳에도 통하는지', '이름·장소·때가 남음', '어디서나 통함', '큰 개념으로 넓게 통함'], ['궁금한 게 생기는지', '너무 뻔함', '질문이 생김', '생각할 거리가 많음'], ['또렷하고 알맞은 길이', '너무 길거나 생각이 여럿', '한 생각', '한 생각, 학년에 맞는 길이'], ['지나치지 않고 딱 맞게', '"모든·항상"이나 느낌', '알맞음', '"~할 수 있다"로 딱 맞게']].map(r => `<tr><td><b>${r[0]}</b></td><td data-l="1점">${r[1]}</td><td data-l="2점">${r[2]}</td><td data-l="3점">${r[3]}</td></tr>`).join('')}</tbody></table></div>
  <div class="tw"><table><thead><tr><th>학년</th><th>합격</th><th>명판결</th></tr></thead><tbody><tr><td><b>1·2학년</b></td><td data-l="합격">0점이 없고 알아듣기 쉬움. 약한 끝말도 괜찮아요.</td><td data-l="명판결">다섯 부분(지나치지 않고 딱 맞게는 뺌)이 2점 이상</td></tr><tr><td><b>3·4학년</b></td><td data-l="합격">개념·관계·길이·알맞음이 2점 이상</td><td data-l="명판결">3수준 큰 생각</td></tr><tr><td><b>5·6학년</b></td><td data-l="합격">3·4학년 기준에 더해 어디서나 통함도 2점 이상</td><td data-l="명판결">3수준 큰 생각</td></tr></tbody></table></div>
  <p class="note" style="margin-top:12px">IB PYP 공식 자료와 개념기반 교육과정 연구(Erickson·Lanning·Stern)를 바탕으로 이 법정이 정한 기준이에요. IB가 정한 공식 점수표는 없어요. 판사는 낱말과 문장 모양을 읽는 기계라서 뜻까지 다 알지는 못해요. 판결이 이상하면 선생님과 함께 따져 보세요.</p>
  <h2>약한 끝말 바꾸기</h2><div class="tw"><table><thead><tr><th>이런 말 대신</th><th>이런 말을</th></tr></thead><tbody>${Object.entries(CI.VERB_SWAP).filter(([w]) => w !== '그냥 한다').map(([w, s]) => `<tr><td><b>${esc(w)}</b></td><td data-l="바꿔 쓰기">${esc(s.join(', '))}</td></tr>`).join('')}</tbody></table></div>
  <h2>핵심개념 일곱 가지</h2><div class="tw"><table><thead><tr><th>핵심개념</th><th>핵심 질문</th><th>문장에 자주 나오는 말</th></tr></thead><tbody>${D.KEY_CONCEPTS.map(k => `<tr><td><b>${k.name}</b></td><td data-l="질문">${esc(k.q)}</td><td data-l="자주 쓰는 말">${esc(k.words.slice(0, 6).join(', '))}</td></tr>`).join('')}</tbody></table></div>
  <h2>탐구 주제 여섯 가지</h2><div class="grid">${D.THEMES.map(t => `<article class="pcard"><h3>${t.name}</h3><p>${esc(t.desc)}</p></article>`).join('')}</div>`;
}
function renderRecords() {
  const L = load('log', []), ch = []; L.forEach(x => { const k = x.chain || x.t, f = ch.find(c => c.k === k); f ? f.a.push(x) : ch.push({ k, a: [x] }); }); const s = skills(), N = ['개념 낱말', '관계와 동사', '다른 곳에도 통하는지', '궁금한 게 생기는지', '알맞은 길이', '딱 맞게 말하기'];
  $('#bBody').onclick = e => { const u = e.target.closest('[data-re]'); if (u) { save('draft', L[+u.dataset.re].text); goHub(); startMode('free'); } };
  $('#bBody').innerHTML = `<dl class="nums"><div><dt>재판</dt><dd>${P.st.trials}</dd></div><div><dt>명판결</dt><dd>${P.st.masters}</dd></div><div><dt>고쳐 올림</dt><dd>${P.st.fixes || 0}</dd></div><div><dt>찾은 흠</dt><dd>${P.st.obj}</dd></div></dl>
  ${s ? `<h2>요즘 내 문장의 힘</h2><p class="lead">최근 문장 ${Math.min(12, L.filter(x => x.d).length)}개의 평균이에요. <b>${N[s.low]}</b>${jo(N[s.low], '을', '를')} 조금 더 연습하면 좋아요.</p><div class="dms" style="margin-top:12px">${N.map((n, i) => `<div class="dm ${i === s.low ? 'low' : ''}"><span>${n}</span><span role="img" aria-label="3점 만점에 ${s.avg[i].toFixed(1)}점">${[0, 1, 2].map(k => `<i class="${s.avg[i] >= k + .75 ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div>` : ''}
  <h2>배지</h2><div class="bdg">${BADGES.map(([id, n, d, im]) => `<div class="${P.badges.includes(id) ? 'got' : ''}"><img alt="" src="${img(im || 'badge_' + id)}" ${im ? 'style="object-fit:cover;object-position:50% 0;border-radius:50%;border:3px solid var(--ink);background:var(--must)"' : ''}><b>${n}</b>${d}</div>`).join('')}</div>
  <h2>내 문장</h2>${ch.length ? ch.slice(0, 40).map(c => `<div class="logc"><small>${new Date(c.a[0].t).getMonth() + 1}월 ${new Date(c.a[0].t).getDate()}일 · ${MT[c.a[0].mode] || ''}</small>${c.a.slice().reverse().map(x => `<div class="rung"><span class="lv v${OV.indexOf(x.verdict)}">${V[x.verdict].label}</span><span>${esc(x.text)}</span></div>`).join('')}<button class="lnk" data-re="${L.indexOf(c.a[0])}">이어서 고치기</button></div>`).join('') : '<p class="lead">아직 재판한 문장이 없어요. 정식 재판에서 첫 문장을 써 보세요.</p>'}`;
}

/* ===== 선생님 도구 ===== */
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const enc = c => 'CI' + b64(JSON.stringify([c.topic, c.ti, c.kc, c.related, c.grade, c.note]));
function dec(code) { try { const m = String(code).trim().match(/(?:[?&]c=)?CI([A-Za-z0-9_-]{8,1600})\s*$/); if (!m) return null; const a = JSON.parse(unb64(m[1])); if (!Array.isArray(a) || typeof a[0] !== 'string') return null; const cut = (s, n) => String(s || '').slice(0, n); const ti = D.THEMES[a[1]] ? a[1] : 0; const c = { id: -1, teacher: true, topic: cut(a[0], 40), ti, theme: D.THEMES[ti].name, concepts: (a[2] || []).map(i => D.KEY_CONCEPTS[i]?.name).filter(Boolean).slice(0, 3), related: (a[3] || []).map(x => cut(x, 12)).filter(Boolean).slice(0, 5), grade: GNAME[a[4]] ? a[4] : '중', note: cut(a[5], 80) }; return c.topic && c.related.length ? c : null; } catch (e) { return null; } }
let cls = null, tk = { ti: 0, kc: [], gr: '' };
function renderTeacher() {
  tk.gr = tk.gr || (grade() === '교사' ? '고' : grade()); const pc = (n, L, on) => `<div class="pickc" data-p="${n}">${L.map(([v, t]) => `<button aria-pressed="${on(v)}" data-v="${v}">${esc(t)}</button>`).join('')}</div>`;
  $('#bBody').innerHTML = `<div class="tgrid"><section class="tbox2"><h2>우리 반 법정</h2><p>학생들이 쓴 문장을 화면에 크게 띄우고, 손을 들어 다 함께 판결해 보세요. 판사의 판결은 투표가 끝난 뒤에 열려요.</p><label class="fld" for="cT"><span>문장을 한 줄에 하나씩 (이름은 쓰지 마세요)</span><textarea id="cT" rows="6" style="font-size:17px;font-weight:500" placeholder="사람들은 날씨에 따라 옷을 바꾼다.&#10;물은 중요하다."></textarea></label><div class="fld"><span>판결 기준</span>${pc('gr', ['저', '중', '고', '교사'].map(g => [g, GNAME[g]]), v => v === tk.gr)}</div><p class="wmsg" id="cM" role="alert"></p><button class="btn" id="cGo">재판 열기</button><p class="note">이 화면의 문장과 투표는 저장되지 않고, 화면을 나가면 사라져요.</p></section>
  <section class="tbox2"><h2>의뢰서 만들기</h2><p>우리 단원의 주제와 개념을 담은 사건을 만들어 학생에게 보내세요.</p><label class="fld" for="qTp"><span>단원 주제</span><input id="qTp" maxlength="40" placeholder="예: 우리 지역의 물길"></label><div class="fld"><span>탐구 주제</span>${pc('ti', D.THEMES.map((t, i) => [i, t.name]), v => v === tk.ti)}</div><div class="fld"><span>핵심개념 (세 개까지)</span>${pc('kc', D.KEY_CONCEPTS.map((k, i) => [i, k.name]), v => tk.kc.includes(v))}</div><label class="fld" for="qRl"><span>관련 개념 (쉼표로 나누기)</span><input id="qRl" maxlength="60" placeholder="예: 물, 이용, 생활"></label><label class="fld" for="qNt"><span>학생에게 한마디 (안 써도 돼요)</span><input id="qNt" maxlength="80" placeholder="예: 견학에서 본 것을 떠올려 보세요."></label><p class="wmsg" id="qM" role="alert"></p><button class="btn" id="qGo">의뢰서 만들기</button><div id="qOut"></div></section>
  <section class="tbox2"><h2>의뢰서 코드 넣기</h2><p>선생님이 알려 준 코드나 주소를 넣으면 사건이 열려요.</p><label class="fld" for="kIn"><span>코드</span><input id="kIn" autocomplete="off"></label><p class="wmsg" id="kM" role="alert"></p><button class="btn ghost" id="kGo">사건 열기</button></section>
  <section class="tbox2"><h2>수업에 쓰는 법</h2><ul class="good"><li><b>도입</b> 이야기 재판 한 사건(5분쯤)으로 사실과 큰 생각의 차이를 느껴요.</li><li><b>전개</b> 단원에서 모은 사실을 칠판에 붙이고, 의뢰서로 각자 문장을 써요.</li><li><b>나눔</b> 우리 반 법정에서 친구 문장을 다 함께 판결하고 까닭을 말해요.</li><li><b>정리</b> 판결문 그림을 저장해 처음 문장과 고친 문장을 견주어요.</li></ul><p class="note">판사는 문장의 모양을 읽는 기계예요. 연습용 도움으로 쓰고, 평가는 선생님이 해 주세요.</p></section></div>`;
  $('#bBody').onclick = e => {
    const b = e.target.closest('[data-p] button'); if (b) { const k = b.parentElement.dataset.p, v = k === 'gr' ? b.dataset.v : +b.dataset.v; if (k === 'kc') { tk.kc = tk.kc.includes(v) ? tk.kc.filter(x => x !== v) : tk.kc.length < 3 ? [...tk.kc, v] : tk.kc; } else tk[k] = v; [...b.parentElement.children].forEach(x => { const y = k === 'gr' ? x.dataset.v : +x.dataset.v; x.setAttribute('aria-pressed', String(k === 'kc' ? tk.kc.includes(y) : tk[k] === y)); }); }
    if (e.target.id === 'cGo') { const L = $('#cT').value.split('\n').map(x => x.trim().slice(0, 200)).filter(x => x.length > 1).slice(0, 40); if (!L.length) { $('#cM').textContent = '문장을 한 줄에 하나씩 넣어 주세요.'; return; } cls = { L, i: 0, votes: L.map(() => [0, 0, 0, 0]), open: false, gr: tk.gr }; renderClass(); }
    if (e.target.id === 'qGo') { const c = { topic: $('#qTp').value.trim(), ti: tk.ti, kc: tk.kc, related: $('#qRl').value.split(/[,，·]/).map(x => x.trim()).filter(Boolean).slice(0, 5), grade: tk.gr, note: $('#qNt').value.trim() }; if (!c.topic || !c.related.length) { $('#qM').textContent = '단원 주제와 관련 개념을 하나 이상 써 주세요.'; return; } $('#qM').textContent = ''; const code = enc(c), url = window.APP_URL ? window.APP_URL + '?c=' + code : ''; let qr = ''; if (url && window.qrcode) try { const q = qrcode(0, 'L'); q.addData(url); q.make(); qr = `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>`; } catch (x) {} $('#qOut').innerHTML = `${qr}<p style="margin:12px 0 4px"><b>${url ? '학생에게 줄 주소' : '학생에게 줄 코드'}</b></p><p class="code" id="qC">${esc(url || code)}</p><div class="row" style="margin-top:12px"><button class="btn ghost" id="qCp">복사</button><button class="btn" id="qTry">풀어 보기</button></div>${url ? '' : '<p class="note" style="margin-top:8px">코드가 길어서 손으로 쓰기 어려워요. 복사해서 학급 게시판에 붙여 주세요. 구글 앱스 스크립트로 배포하면 주소와 QR 코드가 함께 나와요.</p>'}`; $('#qTry').onclick = () => { goHub(); startMode('case', dec(code)); }; $('#qCp').onclick = async () => { try { await navigator.clipboard.writeText(url || code); toast('복사했어요'); } catch (x) { const r = document.createRange(); r.selectNodeContents($('#qC')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('글을 골라 두었어요', '길게 눌러 복사하세요'); } }; }
    if (e.target.id === 'kGo') { const c = dec($('#kIn').value); if (!c) { $('#kM').textContent = '코드를 읽을 수 없어요. 처음부터 끝까지 붙여 넣었는지 살펴보세요.'; return; } goHub(); startMode('case', c); }
  };
}
function renderClass() {
  const C = cls, t = C.L[C.i], r = CI.judge(t, C.gr); $('#bTitle').textContent = `우리 반 법정 ${C.i + 1}/${C.L.length}`; const top = r.issues.find(x => x.kind !== 'tip') || r.issues[0];
  $('#bBody').innerHTML = `<div class="cls"><div class="bigs">${C.open ? anatHTML(r) : esc(t)}</div>${C.open ? `<div class="clsr"><div class="stamp c-${r.verdict}"><span>${V[r.verdict].label}<small>${r.fatal ? '다시 쓰기' : LVN[r.level]}</small></span></div><div>${r.strengths[0] ? `<p><b>잘한 점</b> ${esc(r.strengths[0])}</p>` : ''}${top ? `<p><b>${r.verdict === 'pass' || r.verdict === 'master' ? '더 다듬는다면' : '고칠 점'}</b> ${esc(dot(top.title))} ${esc(top.fix || '')}</p>` : ''}<p><b>함께 이야기하기</b> ${esc(r.nextStep.question)}</p></div></div>` : ''}<div class="votes">${OV.map((k, i) => `<div class="vt ${k} ${C.open && k === r.verdict ? 'ans' : ''}"><b>${V[k].label}</b><div><button data-m="${i}" aria-label="${V[k].label} 한 명 빼기">−</button><output>${C.votes[C.i][i]}</output><button data-a="${i}" aria-label="${V[k].label} 한 명 더하기">+</button></div></div>`).join('')}</div><div class="row" style="max-width:640px;margin:0 auto;width:100%"><button class="btn ghost" id="kP" ${C.i ? '' : 'disabled'}>이전</button>${C.open ? `<button class="btn" id="kN">${C.i < C.L.length - 1 ? '다음 문장' : '마치기'}</button>` : '<button class="btn" id="kO">판결 열기</button>'}</div></div>`;
  $('#bBody').onclick = e => { const a = e.target.closest('[data-a]'), m = e.target.closest('[data-m]'); if (a || m) { const i = +(a || m).dataset[a ? 'a' : 'm']; C.votes[C.i][i] = Math.max(0, C.votes[C.i][i] + (a ? 1 : -1)); $$('.vt output')[i].textContent = C.votes[C.i][i]; SFX.blip(a ? 900 : 500); return; } if (e.target.id === 'kO') { C.open = true; ctx(); [0, .2, .4].forEach(x => SFX.gavel(x)); voice('v_j_' + r.verdict); renderClass(); } if (e.target.id === 'kP') { C.i--; C.open = false; renderClass(); } if (e.target.id === 'kN') { if (C.i < C.L.length - 1) { C.i++; C.open = false; renderClass(); } else { cls = null; openBook('teacher'); } } };
}

/* ===== 설정 ===== */
function renderSet() {
  const sg = (k, L) => `<div class="seg" data-k="${k}">${L.map(([v, n]) => `<button aria-pressed="${String((k === 'grade' ? grade() : S[k])) === String(v)}" data-v="${v}">${n}</button>`).join('')}</div>`, on = [[true, '켜기'], [false, '끄기']];
  $('#setBody').innerHTML = `<div class="shead"><h2>설정</h2><button class="tb dark" id="sDone">닫기</button></div><div class="set" style="margin-top:14px"><label class="fld" for="sName"><span>변호인 별명</span><input type="text" id="sName" maxlength="8" value="${esc(P.name)}" placeholder="예: 도토리"></label><div class="fld"><span>판결 기준 학년</span>${sg('grade', ['저', '중', '고', '교사'].map(g => [g, GNAME[g]]))}</div><div class="fld"><span>재판 연출</span>${sg('quick', [[false, '모두 보기'], [true, '바로 판결']])}</div><div class="fld"><span>대사 속도</span>${sg('speed', [[0, '느리게'], [1, '보통'], [2, '빠르게']])}</div><div class="fld"><span>등장인물 목소리</span>${sg('voice', on)}</div>${canSpeak ? `<div class="fld"><span>녹음이 없는 말은 기기 목소리로 읽기</span>${sg('read', on)}</div>` : ''}<div class="fld"><span>효과음</span>${sg('sfx', on)}</div><div class="fld"><span>배경 음악</span>${sg('bgm', on)}</div><div class="fld"><span>이야기 사건</span>${sg('openAll', [[false, '차례대로 열기'], [true, '모두 열기']])}</div><button class="btn ghost" id="sOpen">첫 이야기 다시 보기</button><div class="dz"><button class="lnk" id="sReset">모든 기록 지우기</button><br>배지, 점수, 이야기 별, 내 문장이 모두 사라져요. ${storageOK ? '기록은 이 기기에만 저장돼요.' : '이 창은 저장이 막혀 있어서, 닫으면 기록이 사라져요.'}</div></div>`;
}
$('#hSet').onclick = () => { renderSet(); openW('#wSet', 'h2'); };
$('#setBody').onclick = e => { const nm = () => { const v = $('#sName').value.trim().slice(0, 8); if (v !== P.name) { P.name = v; saveP(); } }; const b = e.target.closest('.seg button'); if (b) { nm(); const k = b.parentElement.dataset.k, v = b.dataset.v; if (k === 'grade') { P.grade = v; saveP(); } else { S[k] = k === 'speed' ? +v : v === 'true'; save('settings', S); if (k === 'voice' && !S.voice) hush(); } [...b.parentElement.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (k === 'bgm') { const c = curBgm; curBgm = null; S.bgm ? bgm(c || 'bgm_lobby') : Object.values(BGM).forEach(a => a.pause()); } renderHub(); } if (e.target.id === 'sDone') { nm(); closeW('#wSet'); renderHub(); } if (e.target.id === 'sOpen') { nm(); closeW('#wSet'); opening(); } if (e.target.id === 'sReset') { if (e.target.dataset.sure) { ['profile', 'log', 'draft'].forEach(del); const n = P.name, g = P.grade; P = Object.assign(P0(), { name: n, grade: g, streak: 1, last: today() }); P.st = { trials: 0, masters: 0, obj: 0, ladders: 0, themes: [], fixes: 0 }; saveP(); closeW('#wSet'); renderHub(); toast('기록을 지웠어요'); } else { e.target.dataset.sure = 1; e.target.textContent = '정말 지울까요? 한 번 더 누르면 지워져요'; } } };

/* ===== 시작 ===== */
$('.ka-bg').style.backgroundImage = `url(${img('bg_judge')})`; $('.ka-j').src = img('judge_gavel'); $('.ka-s').src = img('sq_point'); $('.ka-f').src = img('fox_point'); $('#fxBurst').style.backgroundImage = `url(${img('burst')})`; $('#nameIn').value = P.name || '';
const paintG = () => $$('#tGrade button').forEach(x => x.setAttribute('aria-pressed', String(!!P.grade && x.dataset.g === P.grade))); paintG();
$('#tGrade').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { P.grade = b.dataset.g; saveP(); paintG(); $('#tNote').classList.remove('warn'); $('#tNote').textContent = '별명은 이 기기에만 저장돼요. 진짜 이름은 쓰지 마세요.'; } };
$('#tForm').onsubmit = e => { e.preventDefault(); if (!P.grade) { const n = $('#tNote'); n.textContent = '먼저 내 학년을 골라 주세요.'; n.classList.add('warn'); re($('#tGrade'), 'need'); $('#tGrade button').focus(); return; } ctx(); P.name = $('#nameIn').value.trim().slice(0, 8); touchStreak(); saveP(); const c = window.CASE_PARAM && dec(window.CASE_PARAM); if (c) { window.CASE_PARAM = ''; save('seenOpening', true); goHub(); startMode('case', c); } else if (!load('seenOpening', false)) opening(); else goHub(); };
if (window.CASE_PARAM && dec(window.CASE_PARAM)) $('#tStart').textContent = '선생님의 의뢰 열기'; syncInert();
}
