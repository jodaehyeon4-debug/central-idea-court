/* 중심아이디어 법정 — 우리말 읽기 도구 (어절·조사·어미 분석, 맞춤법 살피기, 문장 바꾸기) */
const KO = (() => {
  const isH = c => c >= '가' && c <= '힣';
  const jong = ch => { const c = (ch || '').charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : -1; };
  const split = ch => { const c = ch.charCodeAt(0) - 0xAC00; return [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28]; };
  const join = (a, b, c) => String.fromCharCode(0xAC00 + a * 588 + b * 28 + c);
  const josa = (w, a, b) => { const t = String(w || '').replace(/[^가-힣A-Za-z0-9]+$/, ''); const j = jong(t.slice(-1)); return j < 0 ? a + '(' + b + ')' : j ? a : b; };
  const josaRo = w => { const t = String(w || '').replace(/[^가-힣]+$/, ''); const j = jong(t.slice(-1)); return j < 0 ? '(으)로' : j && j !== 8 ? '으로' : '로'; };

  /* ---- 맞춤법: 확실한 것만. 판결에는 넣지 않고 따로 알려 준다 ---- */
  const JOIN_N = '해결|발전|변화|보호|존중|이해|협력|소통|표현|성장|적응|연결|유지|조절|결정|생활|행동|실천|공유|전달|교환|생각|노력|기억|사용|이용|활용|관찰|발견|발명|선택|의존|공존|구성|형성|반영|탐험|이동|이주|배려|공감|사랑|행복|건강|중요|필요|소중|다양|기록|조직|참여|투표|토론|대화|운동|공부|경험|시작|도전|극복|개발|보전|보존|파괴|오염|순환|작용';
  const SPELL = [
    [/마추(어|며|고|면|는)/g, '맞추$1'], [/맟(추|춰|게)/g, '맞$1'], [/맏(게|추|춰|는)/g, '맞$1'], [/됬/g, '됐'], [/되요(?=[\s.!?]|$)/g, '돼요'], [/안되(?=[가-힣])/g, '안 되'], [/않 ?(하|한|했|돼|되)/g, '안 $1'],
    [/(할|될|갈|볼|살|알|날|쓸|올|줄|킬|눌|울|릴|을)수 ?(있|없)/g, '$1 수 $2'], [/(할|될|갈|볼|살|알|날|쓸|올|줄|킬|눌|울|릴|을) 수(있|없)/g, '$1 수 $2'], [/나누워/g, '나누어'], [/바껴/g, '바뀌어'], [/바꼈/g, '바뀌었'], [/몇일/g, '며칠'], [/오랫만/g, '오랜만'], [/금새/g, '금세'], [/일일히/g, '일일이'], [/깨끗히/g, '깨끗이'], [/곰곰히/g, '곰곰이'],
    [/들어나(?=[다는며고])/g, '드러나'], [/들어난다/g, '드러난다'], [/들어내(?=[다는며고어])/g, '드러내'], [/들어낸다/g, '드러낸다'], [/부딛/g, '부딪'], [/햇볓/g, '햇볕'], [/쓰래기/g, '쓰레기'], [/꽃가르/g, '꽃가루'], [/어떻해/g, '어떡해'], [/있슴/g, '있음'], [/읍니다/g, '습니다'], [/설겆이/g, '설거지'], [/역활/g, '역할'], [/할려고/g, '하려고'], [/갈려고/g, '가려고'], [/문안하/g, '무난하'], [/체소/g, '채소'], [/찌게/g, '찌개'], [/이뻐/g, '예뻐'], [/얘기을/g, '얘기를'], [/희안/g, '희한'], [/예기를 (하|나누)/g, '얘기를 $1'], [/도와주워/g, '도와주어'], [/친해지개/g, '친해지게'], [/([가-힣])개 (된다|되고|되며|돼요|한다|해 준다)/g, (m, a, b) => /[하지있르]/.test(a) ? a + '게 ' + b : m],
    [new RegExp('(' + JOIN_N + ') (한다|하며|하고|해서|하여|하면|하는|한|했다|된다|되며|되고|되어|돼요|해요)(?=[\\s.,!?]|$)', 'g'), '$1$2'],
    [/([가-힣]*[해져라워려여켜아어겨]) (진다|지며|지고|져서|지는|집니다|져요)(?=[\s.,!?]|$)/g, (m, a, b) => /(친해|달라|좋아|나빠|커|작아|많아|적어|넓어|깊어|강해|약해|행복해|건강해|풍부해|가까워|즐거워|쉬워|어려워|멀어|이어|만들어|이루어|느려|빨라|더러워|깨끗해|편리해|편해|불편해|다양해|튼튼해|높아|낮아|떨어|흩어|알려|밝아|따뜻해|뜨거워|차가워)$/.test(a) ? a + b : m]
  ];
  const EUL_OK = /(가을|마을|노을|고을|개울|겨울|서울|방울|거울|여울)$/;
  function spell(text) {
    const notes = []; let t = text;
    for (const [re, to] of SPELL) t = t.replace(re, (...a) => { const m = a[0]; const r = typeof to === 'function' ? to(...a) : to.replace(/\$(\d)/g, (_, n) => a[+n] ?? ''); if (r !== m) notes.push([m.trim(), r.trim()]); return r; });
    t = t.split(' ').map(w => { const m = w.match(/^([가-힣]+)([을를])([.,!?]*)$/); if (!m || EUL_OK.test(m[1] + m[2])) return w; const j = jong(m[1].slice(-1)); const want = j ? '을' : '를'; if (m[2] === want || (m[2] === '을' && /^(가|마|노|고)$/.test(m[1]))) return w; const f = m[1] + want + m[3]; notes.push([m[1] + m[2], m[1] + want]); return f; }).join(' ');
    return { text: t, notes: notes.filter((n, i, a) => a.findIndex(x => x[0] === n[0]) === i).slice(0, 4) };
  }

  /* ---- 어절 분석 ---- */
  const JOSA = ['으로부터', '에서부터', '에게서', '에서는', '에서도', '에게는', '에게도', '으로써', '으로서', '으로는', '으로도', '이라는', '이라고', '까지도', '에서', '에게', '께서', '한테', '으로', '로써', '로서', '로는', '로도', '까지', '부터', '마다', '처럼', '만큼', '보다', '이나', '이란', '라는', '라고', '에는', '에도', '와는', '과는', '들은', '은', '는', '이', '가', '을', '를', '의', '에', '와', '과', '로', '도', '만', '나', '란'];
  const NOT_NOUN = new Set('서로 바로 새로 별로 때로 스스로 그대로 제대로 실제로 함부로 따로 홀로 주로 많이 같이 깊이 높이 없이 굳이 널리 멀리 빨리 더욱이 일찍이 깨끗이 곳곳이 가까이 나날이 하나하나 이 그 저 것 거 수 때 곳 점 등 나 내 너 네 저희 우리 이것 그것 저것 여기 거기 여러 가지 방법 자기 모두 모든 속 안 밖 뒤 앞 위 아래 중 데 저마다 누구 무엇 어디 언제 다 더 잘 또 꼭 늘 항상 아주 매우 정말 가장 조금 계속 점점 함께 각자 각각 다른 어떤 이런 그런 저런 한 두 세 네 몇 그래서 그리고 하지만 그러나 때문 덕분 위 통 대 관 의 쪽 뿐 채 만큼 적 바 줄 터 김 번 중 간 정도 이상 이하 사이 동안 먼저 나중 처음 마지막 오늘 어제 내일 지금 요즘 옛날'.split(' '));
  const MOD_EUN = /(작은|많은|좋은|같은|맺은|높은|낮은|젊은|얻은|남은|받은|깊은|넓은|좁은|짧은|밝은|입은|먹은|읽은|찾은|늙은|싫은|옳은|적은|굵은|얇은|맑은|않은|괜찮은|잃은|믿은|담은|심은|닮은|참은|볶은|묶은|쌓은|놓은|모은|지은|이은|나은)$/;
  const MOD_EUL = /(먹을|있을|없을|찾을|얻을|받을|읽을|같을|많을|좋을|남을|입을|맺을|믿을|웃을|심을|잡을|담을|닿을|넣을|쌓을|잊을|잃을|지을|이을)$/;
  const V_NEUN = /(하|되|주|보|가|오|사|쓰|크|자라|지|나누|바꾸|만드|배우|키우|지키|모이|보이|움직이|알리|내|들|치|이루|이끄|느끼|즐기|다니|나오|나가|생기|남기|옮기|숨기|여기|꾸미|드러나|일어나|태어나|아끼|버리|기르|부르|고르|흐르|따르|모르|오르|이어지|만나|떠나|돌보|살리|늘리|줄이|높이|넓히|전하|변하|통하|위하|정하|서|퍼지|열리|걸리|풀리|이기|누리|가꾸|다루|미치|사라지|달라지|나뉘|바뀌|비추|갖추|맞추|멈추|춤추|잠그|비우|채우|세우|태우|싸우|외우|피우|도우|거치|마치|고치|펼치|끼치|합치|미루|깨|캐|떼|베|메|세|재|매|배|새|펴|켜)는$/;
  const ADV_GE = /게$/;
  const NOUN_GE = /^(가게|무게|집게|지게|게|베개|날개)$/;
  const NOUN_GO = /^(광고|창고|사고|최고|냉장고|재고|경고|신고|보고|원고|충고|태고|퇴고)$/;
  const NOUN_MYEON = /^(장면|방면|표면|측면|라면|반면|정면|화면|평면|가면|국면|이면|냉면|수면|단면|전면)$/;
  const NOUN_SEO = /^(독서|순서|질서|문서|도서|부서|용서|정서|비서|교과서|보고서)$/;
  const LINK_HOW = [
    [/^(통해|통해서|통하여|통한)$/, 'how'], [/^(위해|위해서|위하여|위한)$/, 'why'], [/^(때문에|덕분에|탓에)$/, 'why'], [/^(따라|따라서|의해|인해|의하여|인하여)$/, 'how'],
    [/(함|음|임|됨|둠|줌|봄|킴|눔|꿈|춤|김|침)으로써$/, 'how'], [/수록$/, 'if'], [/(맞추어|맞춰|맞게|알맞게)$/, 'how']
  ];
  const endsVerbLink = w => {
    if (/(려고|고자|느라)$/.test(w)) return 'why';
    if (/(도록)$/.test(w)) return 'so';
    if (/면$/.test(w) && w.length > 1 && !NOUN_MYEON.test(w)) return 'if';
    if (/(려면|거든)$/.test(w)) return 'if';
    if (/(며|면서|으면서)$/.test(w) && w.length > 1) return 'and';
    if (/(아서|어서|여서|해서|와서|워서|려서|져서|켜서|춰서|혀서|내서|대서|돼서|눠서|꿔서|펴서|러서|라서|겨서|쳐서|써서|봐서|가서|커서)$/.test(w) && !NOUN_SEO.test(w)) return 'how';
    if (/(하여|되어|시켜|지어|이어|누어|꾸어|추어|주어|들어|끌어|루어|기어|리어|니어|셔|롭게|담아|모아|찾아|쌓아|받아|남아|얻어|묶어|섞어|엮어|심어|읽어|먹어|열어|풀어|걸어|벗어|넘어|드러내어|나와|불러|골라|옮겨|숨겨|남겨|느껴|아껴|지켜|키워|배워|채워|세워|나눠|바꿔|맞춰|갖춰|이끌어|만들어|이어져|달라져|어우러져|퍼져|모여|거쳐|펼쳐|합쳐|고쳐|견뎌|이겨|즐겨|버려|돌려|알려|들려|그려|늘려|살려|높여|줄여|보여|움직여|기울여|곁들여|드러내|이겨 내|견뎌 내|찾아내|만들어 내|해내)$/.test(w)) return 'how';
    if (/고$/.test(w) && w.length > 1 && !NOUN_GO.test(w)) return 'and';
    if (/(거나|든지)$/.test(w)) return 'or';
    if (/(지만|는데|은데|으나)$/.test(w)) return 'but';
    return '';
  };
  function tokenize(body) {
    return body.split(/\s+/).filter(Boolean).map((raw, i, arr) => {
      const w = raw.replace(/^[^가-힣A-Za-z0-9ㄱ-ㅎㅏ-ㅣ]+|[^가-힣A-Za-z0-9ㄱ-ㅎㅏ-ㅣ]+$/g, ''); const last = i === arr.length - 1; const tk = { raw, w, i, stem: w, josa: '', noun: false, link: '', comma: /,$/.test(raw) };
      if (!w || last) return tk;
      if (w === '때' && i && /[가-힣]$/.test(arr[i - 1]) && jong(arr[i - 1].slice(-1)) === 8) { tk.link = 'if'; return tk; }
      for (const [re, k] of LINK_HOW) if (re.test(w)) { tk.link = k; return tk; }
      const vl = endsVerbLink(w); if (vl) { tk.link = vl; return tk; }
      if (NOT_NOUN.has(w) || MOD_EUN.test(w) || MOD_EUL.test(w)) return tk;
      if (/는$/.test(w) && (jong(w.slice(-2, -1)) > 0)) return tk;                 // 받침+는 = 꾸미는 말(먹는, 있는)
      if (V_NEUN.test(w) && !/(사회|문화|이주|우주|변화|규칙|도시|나라|소리|이야기|아이|언어|노래|친구|에너지|놀이|먹이|문제|경제|세계|기계|관계|날씨|씨앗|회사|의사|간호사|요리사|판사|검사|기사|역사|농사|교사|이사|인사|봉사|행사|제사|작가|화가|국가|평가|휴가|물가|대가|음악가|예술가|과학가|탐험가|정보|홍보|바보|후보|시내|이미지|먼지|편지|강아지|송아지|아버지|정치|가치|위치|김치|까치|도서|순서|질서|독서|부서|용서|지도자|배|새|매|개|게|소|차|파도|태도|온도|속도|지도|제도|무지개|날개|조개|베개|안내|실내|국내)는$/.test(w)) return tk;
      if (ADV_GE.test(w) && !NOUN_GE.test(w) && !/에게$/.test(w)) { tk.adv = true; return tk; }
      for (const j of JOSA) if (w.length > j.length && w.endsWith(j)) {
        const st = w.slice(0, -j.length); const jo = jong(st.slice(-1));
        if (/^(은|이|을|과|으로|이나|이란)$/.test(j) && jo === 0) continue; if (/^(는|가|를|와|란|나)$/.test(j) && jo > 0) continue; if (j === '로' && jo > 0 && jo !== 8) continue;
        tk.stem = st; tk.josa = j; break;
      }
      const base = tk.stem.replace(/들$/, '') || tk.stem; tk.base = base;
      if (tk.josa && !NOT_NOUN.has(tk.stem)) tk.noun = true;
      return tk;
    });
  }

  /* ---- 문장 바꾸기(학생 문장을 그대로 살려서) ---- */
  const RIEUL = /(만드|이끄|사|아|여|푸|도|드|흔드|머무|베푸|거드|떠드|어우러지드|노|부|기|미|비)$/;
  const RIEUL_V = { '만든다': '만들', '이끈다': '이끌', '산다': '살', '안다': '알', '연다': '열', '푼다': '풀', '돈다': '돌', '흔든다': '흔들', '머문다': '머물', '베푼다': '베풀', '만들다': '만들' };
  const PLAIN = [[/도와요$/, '돕는다'], [/([가-힣])습니다$/, '$1는다'], [/해요$/, '한다'], [/돼요$/, '된다'], [/합니다$/, '한다'], [/됩니다$/, '된다'], [/이에요$|예요$/, '이다'], [/입니다$/, '이다'], [/있어요$|있습니다$/, '있다'], [/없어요$|없습니다$/, '없다'], [/져요$/, '진다'], [/켜요$/, '킨다'], [/줘요$|주어요$/, '준다'], [/워요$/, '운다'], [/춰요$/, '춘다'], [/꿔요$/, '꾼다'], [/눠요$/, '눈다'], [/가요$/, '간다'], [/와요$/, '온다'], [/봐요$/, '본다'], [/써요$/, '쓴다'], [/달라요$/, '다르다'], [/만들어요$/, '만든다'], [/이끌어요$/, '이끈다'], [/살아요$/, '산다'], [/자라요$/, '자란다'], [/(먹|찾|얻|읽|받|믿|심|잡|담|모|쌓|웃|씻|입|넣|놓|맺|묶)[어아]요$/, '$1는다'], [/([가-힣])니다$/, null]];
  function toPlain(body) {
    for (const [re, to] of PLAIN) if (to && re.test(body)) return body.replace(re, to).replace(/모는다$/, '모은다');
    const m = body.match(/([가-힣])니다$/); if (m && jong(m[1]) === 17) { const [a, b] = split(m[1]); return body.slice(0, -3) + join(a, b, 4) + '다'; }
    if (/습니다$/.test(body)) return body.replace(/습니다$/, '는다');
    const y = body.match(/([가-힣])요$/); if (y) { const [a, b, c] = split(y[1]); if (!c) { if (b === 6) return body.slice(0, -2) + join(a, 20, 4) + '다'; if (b === 1 || b === 0 || b === 5) return body.slice(0, -2) + join(a, b, 4) + '다'; } }
    return body;
  }
  const PASTV = [[/만들었다$/, '만든다'], [/지었다$/, '짓는다'], [/이끌었다$/, '이끈다'], [/살았다$/, '산다'], [/알았다$/, '안다'], [/되었다$|됐다$/, '된다'], [/했다$|하였다$/, '한다'], [/갔다$/, '간다'], [/왔다$/, '온다'], [/보았다$|봤다$/, '본다'], [/주었다$|줬다$/, '준다'], [/썼다$/, '쓴다'], [/모았다$/, '모은다'], [/도왔다$/, '돕는다'], [/있었다$/, '있다'], [/없었다$/, '없다'], [/이었다$|였다$/, '이다'], [/자랐다$/, '자란다'], [/나누었다$|나눴다$/, '나눈다'], [/바꾸었다$|바꿨다$/, '바꾼다'], [/맞추었다$|맞췄다$/, '맞춘다']];
  function toPresent(body) {
    for (const [re, to] of PASTV) if (re.test(body)) return body.replace(re, to);
    let m = body.match(/([가-힣])다$/); if (!m) return null; const [a, b, c] = split(m[1]);
    if (c === 20) { if (b === 6) return body.slice(0, -2) + join(a, 20, 4) + '다'; if (b === 14) return body.slice(0, -2) + join(a, 13, 4) + '다'; if (m[1] === '았' || m[1] === '었') { const p = body.slice(-3, -2); if (jong(p) > 0) return body.slice(0, -2) + '는다'; } if (b === 1) return body.slice(0, -2) + join(a, b, 4) + '다'; }
    return null;
  }
  // "~한다" → "~하며"
  function toMyeo(body) {
    const w = body.split(' ').pop(); for (const k in RIEUL_V) if (w.endsWith(k) && (k.length > 2 || w === k)) return body.slice(0, -k.length) + RIEUL_V[k] + '며';
    if (/는다$/.test(body)) { const p = body.slice(-3, -2); return jong(p) > 0 ? body.slice(0, -2) + '으며' : body.slice(0, -2) + '며'; }
    const m = body.match(/([가-힣])다$/); if (!m) return null; const [a, b, c] = split(m[1]); if (c === 4) return body.slice(0, -2) + join(a, b, 0) + '며'; if (m[1] === '있' || m[1] === '없') return body.slice(0, -1) + '으며'; return null;
  }
  // "~한다" → "~하고"
  function toGo(body) {
    const w = body.split(' ').pop(); for (const k in RIEUL_V) if (w.endsWith(k) && (k.length > 2 || w === k)) return body.slice(0, -k.length) + RIEUL_V[k] + '고';
    if (/는다$/.test(body)) return body.slice(0, -2) + '고';
    const m = body.match(/([가-힣])다$/); if (!m) return null; const [a, b, c] = split(m[1]); if (c === 4) return body.slice(0, -2) + join(a, b, 0) + '고'; return body.slice(0, -1) + '고';
  }
  // "~해야 한다" → "~하는 일은"
  function shouldToTopic(body) {
    let b = body.replace(/(합니다|한다|해요|돼요|된다|해|됩니다|하겠다)\.?$/, '').trim(); let m = b.match(/^(.*?)([가-힣]+)야$/); let head, v;
    if (m) { head = m[1]; v = m[2]; } else { if (/말자|맙시다/.test(body)) return null; m = body.match(/^(.*?)([가-힣]+)(자|읍시다|ㅂ시다)$/); if (m) { head = m[1]; const x = m[2]; return tidy(head + x + '는'); } m = body.match(/^(.*?)([가-힣]+)면 안 (된다|돼요|됩니다)$/); if (m) return tidy(m[1] + m[2].replace(/으$/, '') + '는'); return null; }
    const EX = { '도와': '돕', '아껴 써': '아껴 쓰', '써': '쓰', '꺼': '끄', '봐': '보', '보아': '보', '와': '오', '알아': '아', '만들어': '만드', '돼': '되', '되어': '되', '이끌어': '이끄' };
    for (const k in EX) if (v === k || v.endsWith(k) && k.length > 1) return tidy(head + v.slice(0, -k.length) + EX[k] + '는');
    const l = v.slice(-1), r = v.slice(0, -1); if (l === '해') return tidy(head + r + '하는'); if ((l === '어' || l === '아') && jong(r.slice(-1)) > 0) return tidy(head + r + '는'); if (l === '어') return tidy(head + r + '는');
    if (!isH(l)) return null; const [a, bb, c] = split(l); if (c) return null; if (bb === 6) return tidy(head + r + join(a, 20, 0) + '는'); if (bb === 14) return tidy(head + r + join(a, 13, 0) + '는'); if (bb === 9) return tidy(head + r + join(a, 8, 0) + '는'); return tidy(head + v + '는');
    function tidy(t) { t = t.replace(/^(우리는|우리가|사람은|사람들은|모두가|모두|우리 모두|모든 사람은|모든 사람들은|학생은|학생들은|나는|저는)\s+/, '').replace(/(항상|언제나|반드시|꼭|무조건|절대)\s+/g, '').replace(/함부로\s+/, ''); return t.length > 2 ? t + ' 일은' : null; }
  }
  return { jong, josa, josaRo, spell, tokenize, toPlain, toPresent, toMyeo, toGo, shouldToTopic, NOT_NOUN };
})();
if (typeof module !== 'undefined') module.exports = KO;
