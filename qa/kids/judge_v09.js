/* 중심아이디어 법정 — 규칙 판사 엔진 + 판례집 (브라우저·node 공용) */
const CI = (() => {
  const { KEY_CONCEPTS, THEMES } = (typeof CI_DATA !== 'undefined' ? CI_DATA : require('./data.js'));

  // 문장이 다루는 '개념 낱말' (서로 다른 개념 수를 셉니다)
  const CONCEPTS = ('사람들,사람,인간,개인,구성원,공동체,사회,세계,세상,문화,전통,가치,가치관,신념,정체성,관계,친구,가족,감정,마음,몸,건강,습관,생활,생활 방식,생활 모습,삶,선택,책임,권리,의무,인권,존엄,규칙,법,약속,공정,안전,질서,갈등,평화,협력,소통,의사소통,대화,이해,존중,공감,차이,다양성,관점,생각,의견,이야기,언어,표현,예술,예술가,작품,음악,작곡가,가락,리듬,빠르기,셈여림,몸짓,느낌,창의성,상상,경험,역사,과거,미래,시대,세대,유물,기록,흔적,문화유산,고장,장소,공간,지도,기호,위치,길,환경,자연,자연환경,자원,에너지,물질,힘,빛,소리,열,물,공기,땅,날씨,계절,기후,온실가스,지구,지구촌,천체,주기,달력,생물,생명체,생명,식물,동물,동식물,생태계,서식지,멸종,생물 다양성,먹이,음식,양분,햇빛,씨앗,열매,한살이,생김새,성질,렌즈,기관,영양분,산소,과학,원리,기술,도구,기계,발명,정보,매체,디지털,광고,메시지,디자인,디자이너,건물,재료,경제,세금,회의,생산,생산자,소비,소비자,교환,물건,제품,서비스,공공 서비스,시장,기업,경쟁,혁신,직업,역할,체계,조직,구조,기능,정부,국민,시민,정치,참여,민주주의,의사결정,공공기관,주민,교통,통신,농사,문명,탐험,호기심,발견,지식,변화,적응,이주,성장,발달,개인차,발전,개발,보전,문제,해결,필요,기회,패턴,상태,순환,균형,지속 가능성,행동,실천,놀이,의식,학습,배움,마을,도시,동네,교실,학교,오염,쓰레기,재활용,낭비,보호,돌봄,감각,위험,속도,노력,시간,하루,색,모양,노래,기쁨,기분,모습,어른,공간,청소,지역,현재,맥락,자신,불편,성찰,도전')
    .split(',').filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => b.length - a.length);

  const PROPER = ['대한민국', '우리나라', '이집트', '나일강', '콜럼버스', '대서양', '가나', '추석', '광한루', '반달가슴곰', '4·19', '흥부전', '세계 인권 선언', '헌법', '한국', '서울', '남원', '전주', '부산', '경주', '대구', '광주', '제주', '덕과', '조선', '고려', '신라', '백제', '고구려', '일본', '중국', '미국', '영국', '프랑스', '독일', '러시아', '인도', '아프리카', '유럽', '아시아', '이순신', '세종', '김구', '유관순', '안중근', '장영실', '에디슨', '아인슈타인', '뉴턴', '피카소', '고흐', '베토벤', '모차르트', '흥부', '심청', '춘향', '첨성대', '경복궁', '한글날', '광복절', '삼일절', '지리산', '한라산', '백두산', '한강', '낙동강', '아마존', '임진왜란', '6·25', '코로나', '유튜브', '삼성', '카카오', '네이버', '구글'];
  const SPECIFIC = ['우리 고장', '우리 지역', '우리 교실', '우리 가족', '우리 아빠', '우리 엄마', '우리 도시', '할머니', '할아버지', '이 노래', '이 과자', '이 회사', '이 전구', '이 다리', '이 초콜릿', '우리 반', '우리반', '우리 학교', '우리학교', '우리 마을', '우리 동네', '우리 가족', '우리 집', '우리 선생님', '5학년', '6학년', '4학년', '3학년'];
  const TIMEWORDS = ['어제', '그저께', '어젯밤', '지난주', '지난해', '작년', '올해', '방학 때', '그날', '오늘은', '매일 아침'];

  const WEAK_END = [
    [/(되어|돼)\s?있다$/, '~되어 있다'],
    [/영향을\s*(준|미친|끼친|줄 수 있)다$/, '영향을 준다'],
    [/(중요하|필요하|소중하)다$/, '중요하다'],
    [/(다양하|많|좋|나쁘|재미있|즐겁|멋지|훌륭하|대단하|어렵|쉽)다$/, '좋다·다양하다'],
    [/관련(이|되어)?\s*있다$/, '관련이 있다'],
    [/도움이\s*된다$/, '도움이 된다'],
    [/[^수]\s?있다$/, '있다'],
    [/(이|가 아니)다$|입니다$/, '~이다'],
    [/(변한|바뀐|다르)다$/, '변한다']
  ];
  const JO = (w, a, b) => { const t = String(w || '').replace(/[^가-힣A-Za-z0-9]+$/, ''); const c = t.slice(-1).charCodeAt(0); if (!(c >= 0xAC00 && c <= 0xD7A3)) return a + '(' + b + ')'; return (c - 0xAC00) % 28 ? a : b; };
  const JO_RO = w => { const t = String(w || '').replace(/[^가-힣]+$/, ''); const c = t.slice(-1).charCodeAt(0); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '(으)로'; const f = (c - 0xAC00) % 28; return f && f !== 8 ? '으로' : '로'; };
  const STRONG = ['결정', '형성', '반영', '이끈', '이끌', '만든', '만들', '만들어', '바꾸', '바꾼', '변화시', '의존', '적응', '상호작용', '균형', '드러', '촉진', '제한', '연결', '좌우', '유지', '발전시', '해결', '보호', '회복', '순환', '전한', '전해', '전달', '공유', '협력', '조절', '표현', '지속', '공존', '확장', '넓힌', '넓혀', '일으', '줄인', '높인', '강화', '보여 준', '보여준', '설명', '구성', '조직', '선택', '이용', '키운', '키워', '지킨', '지키', '돕는다', '나눈', '나누', '게 한다', '게 된다', '하게 한', '살아간', '살아가', '나아간', '이어 간', '이어간', '성장', '교환', '정한다', '고쳐', '운영', '제공', '전달', '거친다', '나타낸다', '얻는다', '피한다'];
  const OUTCOME = ['만든', '만들어', '형성', '이어 ', '이어간', '이어 간', '이어지게', '유지', '게 한다', '게 된다', '바꾸', '바꾼', '바뀐다', '넓힌', '넓혀', '지킨', '지켜 간', '지켜 준', '돌아가게', '키운', '키워', '이끈', '가능하게', '살아가게', '나아가게', '결정한', '연결한다', '깨닫게'];
  const SIGNIF = ['삶', '생활 방식', '공동체', '정체성', '문화', '미래', '지속', '균형', '세상', '세계', '사회', '함께', '책임', '평화', '공존', '이해', '생태계', '신뢰', '믿게', '믿는', '행복', '세대', '방향', '안정감', '공감하는', '모두가', '기쁨', '건강하게', '마음 놓고', '끊이지'];
  const CONNECT = ['고 ', '며 ', '며,', '면서', '하여', '해서', '아서', '어서', '되어', '주어', '나누어', '통해', '통하여', '위해', '위하여', '따라', '때문', '으로써', '로써', '수록', '도록', '인해', '의해', '때 ', '면 ', '거나', '덕분', '져 ', '넘어'];
  const SHOULD = /(야\s*(한다|해요|합니다|된다|하는|해\.?$)|해야|하자|합시다|맙시다|말자|말아야|지켜야|좋겠다|바람직하다|옳다|옳지 않다)/;
  const OPINION = /(좋다|나쁘다|최고다|멋지다|재미있다|싫다|훌륭하다|대단하다|짱이다)\.?$/;
  const ABSOLUTE = /(모든|항상|언제나|절대|반드시|무조건|전혀|누구나|100\s?%|늘\s)/;
  const QUESTION = /(\?|까|니|나요|가요|는가|인가|을까|일까|할까|될까)\s*[?.!]*$/;
  const PAST = /(았|었|였|했|웠|렸|겼|쳤|졌|셨|갔|왔|났|봤|줬|섰|켰|뒀|됐|혔|꿨|렀|랐|썼|껐|팠|찼)(다|어요|습니다|지요)\s*[.!]*$/;

  const VERB_SWAP = {
    '영향을 준다': ['결정한다', '바꾼다', '이끈다', '만들어 낸다'],
    '중요하다': ['지켜 준다', '가능하게 한다', '이어 준다', '만들어 간다'],
    '좋다·다양하다': ['드러낸다', '보여 준다', '서로 다르게 나타난다'],
    '관련이 있다': ['서로 기대어 살아간다', '연결되어 있다', '서로 주고받는다'],
    '도움이 된다': ['가능하게 한다', '해결한다', '키워 준다'],
    '있다': ['만들어 낸다', '이루어진다', '나타난다'],
    '~이다': ['~로 이루어진다', '~를 보여 준다', '~를 이끈다'],
    '변한다': ['~에 따라 바뀐다', '~에 적응한다', '~을 거쳐 순환한다'],
    '~되어 있다': ['~을 주고받으며 ~한다', '~에 기대어 ~를 지켜 간다', '서로 이어져 ~를 만든다']
  };

  const DATA = (typeof CI_DATA !== 'undefined' ? CI_DATA : require('./data.js'));
  const { BANK, TRAPS } = DATA;

  const VERDICTS = {
    reject: { label: '기각', color: 'red', bangs: 3,
      lines: ['땅! 땅! 땅! 기각! 아직 중심아이디어가 아니다. 하지만 거의 다 왔다!', '기각! 증거가 조금 모자라는구나. 고쳐서 다시 오너라!', '땅땅땅! 기각이다. 그러나 다시 쓸 기회는 언제나 열려 있다!'] },
    retrial: { label: '재심', color: 'amber', bangs: 1,
      lines: ['음… 방향은 맞다! 조금만 더 다듬어 다시 오너라. 재심!', '땅! 재심! "어떻게? 왜?"를 더 밝혀 오너라!', '흠, 큰 생각은 잡았구나. 힘 있는 동사로 고쳐 다시 오너라. 재심!'] },
    pass: { label: '합격', color: 'blue', bangs: 2,
      lines: ['땅! 땅! 합격~! 개념과 개념이 손을 꼭 잡았구나!', '합격~! "어떻게"가 또렷하게 보인다. 훌륭하다!', '땅땅! 합격이다! 이제 "왜 중요할까?"만 더하면 명판결이다!'] },
    master: { label: '명판결', color: 'gold', bangs: 3,
      lines: ['땅땅땅! 명판결이로다! 이 문장은 판례집에 오래오래 남을 것이다!', '모두 찬성! 명판결! 어느 단원에 가져가도 빛나는 큰 생각이다!', '와… 판사봉이 떨린다. 명판결이다!'] }
  };

  const ns = s => s.replace(/\s+/g, '');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function findConcepts(t) {
    let rest = t.replace(/방법|헌법|문법|일하|일을|일은|(흰|검은|빨간|파란|노란|초록|하얀)색/g, '□'); const found = [];
    for (const c of CONCEPTS) { if (rest.includes(c)) { found.push(c); rest = rest.split(c).join('□'); } }
    return found;
  }
  function tagKeyConcepts(t) {
    return KEY_CONCEPTS.filter(k => k.words.some(w => t.includes(w))).map(k => k.name);
  }
  function tagThemes(t) {
    const sc = THEMES.map(th => ({ name: th.name, n: th.words.filter(w => t.includes(w)).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
    return sc.length ? sc.filter(x => x.n >= sc[0].n - 0 || x === sc[1]).slice(0, 2).map(x => x.name) : [];
  }
  function subjectOf(t) {
    const m = t.match(/^(\S{1,10}?)(은|는|이|가)\s/);
    return m ? m[1] : '';
  }

  const BAND_MAX = { '저': 30, '중': 40, '고': 45, '교사': 50 };
  function judge(raw, band) {
    band = BAND_MAX[band] ? band : '중';
    const text = (raw || '').trim().replace(/\s+/g, ' ');
    const body = text.replace(/[.!。]+$/, '').trim();
    const len = ns(body).length;
    const issues = [], strengths = [];
    const add = (kind, title, detail, fix) => issues.push({ kind, title, detail, fix });

    const isQuestion = QUESTION.test(text);
    const isSentence = /(다|요|니다|죠)$/.test(body) || isQuestion;
    const causative = /(게 한다|게 된다|게 하며|도록 한다|게 해 준다)/.test(body);
    const isPast = PAST.test(body);
    const tail2 = body.split(' ').slice(-2).join(' ');
    const hasShould = SHOULD.test(tail2) || /(하자|합시다|맙시다)$/.test(body);
    const isOpinion = OPINION.test(body);
    const hasAbs = ABSOLUTE.test(body + ' ');
    const proper = PROPER.filter(p => body.includes(p));
    const specific = SPECIFIC.filter(p => body.includes(p));
    const times = TIMEWORDS.filter(p => body.includes(p));
    const hasNum = /\d/.test(body) || /(^|\s)(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s?(바퀴|봉지|개|명|가지|번|마리|시간|그루|컵|권|장|층|쪽)/.test(body);
    const latin = /[A-Z][a-z]+/.test(body);
    const firstPerson = /(^|\s)(나는|내가|나의|저는|제가)\s/.test(' ' + body + ' ');
    const multi = /[.!?。]\s*\S/.test(text.replace(/[.!?。\s]+$/, '')) || /\([^)]*다\.?\)/.test(text);
    const activity = /(알아본다|알아보기|조사한다|조사하기|배운다|배우기|탐구한다|탐구하기|살펴본다)$/.test(body) && /^(학생|우리|나|저)/.test(body) || /^학생(들)?(은|이)/.test(body) && /수\s*있다$/.test(body);
    const concepts = findConcepts(body);
    const weak = WEAK_END.find(([re]) => re.test(body));
    const weakName = weak ? weak[1] : '';
    const qualifiedCan = /수\s*있다$/.test(body);
    // 한자어 명사형 동사 어근: 뒤에 조사가 붙거나 홀로 쓰이면 명사(예: "선택은", "선택 과정")라 동사로 치지 않음
    const NOUN_STEM = /^(결정|형성|반영|의존|적응|상호작용|균형|촉진|제한|연결|좌우|유지|해결|보호|회복|순환|전달|공유|협력|조절|표현|지속|공존|확장|강화|설명|구성|조직|선택|이용|성장|교환|운영|제공)$/;
    const PART = /^(은|는|이|가|을|를|의|에|에서|에게|와|과|도|로|으로|만|까지|부터|처럼|보다|이나|나|이라는|라는|들|들은|들이|들을|들의)?$/;
    const eoj = body.split(/\s+/).map(e => e.replace(/[.!?,…"'”’)]+$/, ''));
    const predOf = w => {
      if (w.includes(' ')) { const i = body.indexOf(w); if (i < 0) return null; const st = body.lastIndexOf(' ', Math.max(0, i - 1)) + 1; const en = body.indexOf(' ', i + w.length); return body.slice(st, en < 0 ? body.length : en).replace(/[.!?,…]+$/, ''); }
      return eoj.find(e => { const k = e.indexOf(w); if (k < 0) return false; if (NOUN_STEM.test(w) && PART.test(e.slice(k + w.length))) return false; return true; }) || null;
    };
    const strong = STRONG.filter(w => predOf(w));
    const connectors = CONNECT.filter(w => (body.replace(/(되어|돼)\s?있다$/, '') + ' ').includes(w));
    const half = body.slice(Math.floor(body.length * 0.4));
    const outcome = OUTCOME.some(w => (half + ' ').includes(w));
    const nominal = /(는|은|ㄴ|한|진|긴)\s(일|것|태도|선택|노력|경험|실천|과정|힘|방식|감정|가치|흔적|규칙|법|표현|소통|마음|습관|노래|교실|공간|한살이|시장)(은|는|이|가)\s/.test(body);
    const sigW = SIGNIF.some(w => half.includes(w));
    const signif = sigW || nominal;
    const specCount = proper.length + specific.length + times.length + (hasNum ? 1 : 0) + (latin ? 1 : 0) + (firstPerson ? 1 : 0) + (isPast ? 1 : 0);

    const checks = {
      sentence: isSentence && !isQuestion && len >= 6,
      notQuestion: !isQuestion,
      present: !isPast,
      noSpecific: proper.length + specific.length + times.length + (hasNum ? 1 : 0) + (latin ? 1 : 0) + (firstPerson ? 1 : 0) === 0,
      noShould: !hasShould,
      noAbsolute: !hasAbs,
      twoConcepts: concepts.length >= 2,
      strongVerb: !!strong.length && !(weak && !qualifiedCan)
    };

    let level = 0, fatal = null;
    if (!text) fatal = '빈 진술';
    else if (isQuestion) {
      fatal = '질문';
      add('fatal', '질문은 중심아이디어가 아니에요', '물음표로 끝나는 문장은 탐구 질문이에요. 중심아이디어는 그 질문들에 대한 큰 답이에요.', '질문의 답을 "~한다." 로 바꿔 써 보세요.');
    } else if (!isSentence || len < 4) {
      fatal = '주제';
      add('fatal', '낱말만 있으면 "주제"예요', `"${text}"${JO(text, '은', '는')} 단원 이름 같아요. 무엇이 어떻게 되는지, 무엇과 이어지는지 한 문장으로 써야 해요.`, `예: "${text}"에서 무엇이 무엇을 바꾸는지 "~은 ~을 ~한다."로 써 보세요.`);
    } else if (multi) {
      fatal = '여러 문장';
      add('fatal', '중심아이디어는 한 문장이에요', '문장이 둘 이상이면 가장 중요한 큰 생각이 흐려져요. 중심아이디어는 딱 한 문장으로 써요.', '가장 큰 생각 하나만 남기고, 나머지는 궁금한 질문으로 따로 적어 보세요.');
    } else if (activity) {
      fatal = '활동';
      add('fatal', '수업 할 일을 적은 문장이에요', '"~을 알아본다·조사한다"는 수업 할 일이에요. 중심아이디어는 공부하고 나서 깨달은 큰 생각이에요.', '"이 공부를 하면 무엇을 알게 될까?" 생각해 보세요. 그 답을 "~은 ~을 ~한다."로 써요.');
    } else if (hasShould) {
      fatal = '교훈';
      add('fatal', "'~해야 한다'는 지키라는 말이에요", '중심아이디어는 지키라는 말이 아니에요. 세상이 어떻게 돌아가는지 설명하는 문장이에요.', '"왜 그렇게 해야 할까?"의 답을 문장으로 써 보세요. 예: "쓰레기를 줄여야 한다" → "사람들이 버리는 쓰레기의 양은 다른 생물이 사는 환경을 바꾼다."');
    } else if (concepts.length === 0 || (specCount >= 2) || (specCount >= 1 && concepts.length < 2) || (hasNum && !CONNECT.some(w => (body + ' ').includes(w)) && len < 20) || (hasNum && /(이다|있다|입니다)$/.test(body))) {
      fatal = '사실';
      add('fatal', '이건 "사실"이에요', '한 사람·곳·때·숫자 이야기는 거기서만 맞는 사실이에요. 중심아이디어는 다른 때와 곳에도 맞아야 해요.', '이 사실에서 배울 수 있는 큰 생각을 찾아보세요. "이런 일은 왜 일어날까? 다른 곳에서도 그럴까?"');
    }

    if (!fatal) {
      if (concepts.length < 2) level = 1;
      else if (weak && weakName === '~되어 있다' && !connectors.length) level = 1;
      else if (len < 15 && !connectors.length) level = 1;
      else if (strong.length && (!weak || qualifiedCan || connectors.length)) level = 2;
      else if (weak && connectors.length && len >= 20) level = 2;
      else if (!weak && connectors.length && len >= 14) level = 2;
      else level = 1;
      if (level === 2 && (outcome || causative) && (signif || causative) && concepts.length >= 3 && (connectors.length >= 1 || causative || len >= 30) && len >= 24) level = 3;
      if (level === 2 && strong.length >= 2 && /(고|며)\s\S+(은|는|이|가)\s/.test(body) && sigW && concepts.length >= 3 && !weak) level = 3;
      if (level === 2 && nominal && sigW && (outcome || causative) && concepts.length >= 2 && len >= 20) level = 3;

      if (concepts.length < 2) add('warn', '개념이 하나뿐이에요', `지금은 "${concepts[0] || '한 가지'}"만 보여요. 중요한 낱말 둘 이상을 이어 써야 큰 생각이 돼요.`, '"무엇이 무엇을 바꿀까? 무엇이 무엇에 따라 달라질까?"를 떠올려 보세요.');
      if (weak && !qualifiedCan) add(level >= 2 ? 'tip' : 'warn', `'${(body.match(weak[0]) || [weakName])[0].replace(/^\s+/, '') || weakName}'${JO((body.match(weak[0]) || [weakName])[0], '은', '는')} 힘이 약한 말이에요`, '"영향을 준다·중요하다·있다" 같은 말은 어떻게, 왜 그런지 안 보여요.', `이런 말로 바꿔 보세요: ${(VERB_SWAP[weakName] || []).join(', ')}`);
      if (isOpinion) add('warn', '내 느낌이 섞였어요', '"좋다·나쁘다·재미있다"는 내 느낌이에요. 중심아이디어는 증거로 보여 줄 수 있는 설명이에요.', '느낌 대신 "무엇이 어떻게 되는지"를 써 보세요.');
      if (isPast) { add('warn', '과거형이에요', '"~했다"는 옛날에 한 번 일어난 일 같아요. 중심아이디어는 언제나 통하도록 "~한다"로 써요.', '"~했다" → "~한다"로 바꿔 보세요.'); level = Math.min(level, 1); }
      if (proper.length || specific.length || times.length || latin) { add('warn', '정해진 이름·곳·때가 들어 있어요', `"${[...proper, ...specific, ...times].join(', ') || '이름'}"${JO([...proper, ...specific, ...times].slice(-1)[0] || '이름', '이', '가')} 있으면 그 한 곳에만 맞는 말이 돼요.`, '이름 대신 "사람들", "공동체", "장소"처럼 넓은 낱말로 바꿔 보세요.'); level = Math.min(level, 1); }
      if (hasNum) { add('warn', '숫자가 들어 있어요', '숫자는 사실을 나타내요. 중심아이디어에는 숫자가 필요 없어요.', '숫자를 빼고 그 숫자가 알려 주는 관계를 써 보세요.'); level = Math.min(level, 1); }
      if (firstPerson) add('warn', "'나는'으로 시작했어요", '나 한 사람의 이야기는 큰 생각이 아니에요.', '"나는" → "사람들은"으로 바꿔 보세요.');
      if (hasAbs) { add('warn', "'모든·항상·절대'는 조심!", '안 맞는 경우가 하나라도 있으면 틀린 문장이 돼요.', '"모든" 대신 "많은", "항상" 대신 "~할 수 있다"나 "자주"를 써 보세요.'); level = Math.min(level, 1); }
      if (len > 70) add('tip', '조금 길어요', '반 친구 모두가 외울 수 있게 짧게 써요. 25~60자 정도가 딱 좋아요.', '꼭 필요한 개념만 남기고 줄여 보세요.');
      if (multi) add('tip', '한 문장으로 모아요', '중심아이디어는 한 문장이에요.', '두 문장을 "~하며", "~하여"로 이어 보세요.');
      if (/요$/.test(body)) add('tip', '"~한다"로 끝내면 더 단단해요', '"~해요"도 괜찮지만, 중심아이디어는 보통 "~한다."로 써요.', '');

      if (concepts.length >= 2) strengths.push(`개념 ${concepts.length}개(${concepts.slice(0, 4).join(', ')}${concepts.length > 4 ? ' 등' : ''})를 이어 썼어요.`);
      if (strong.length && !(weak && !qualifiedCan)) { const w = predOf(strong[0]) || strong[0]; strengths.push(`힘 있는 동사 "${w}"를 썼어요.`); }
      if (connectors.length) strengths.push('"어떻게·왜"를 이어 주는 말을 썼어요.');
      if (level === 3) strengths.push('"그래서 무엇이 중요한지"까지 담았어요.');
      if (!isPast && !hasShould && checks.noSpecific) strengths.push('"~한다"로 써서 다른 때와 곳에도 통해요.');
    }

    const verdict = fatal ? 'reject' : level >= 3 ? 'master' : level === 2 ? 'pass' : 'retrial';
    if (verdict === 'retrial' && level === 1 && !issues.some(i => i.kind === 'warn'))
      add('warn', '아직 1수준 큰 생각이에요', '개념은 이었지만 "어떻게? 왜?"가 보이지 않아요.', '"어떻게?" "왜?"라고 문장에게 물어보고, 그 답을 문장 안에 넣어 보세요.');
    if (verdict === 'pass' && !issues.length)
      add('tip', '명판결까지 한 걸음!', '2수준까지 왔어요! 이제 이게 왜 중요한지, 무엇이 달라지는지 더해 보세요.', '"그래서 왜 중요할까?" 물어보세요. 우리 삶이나 미래가 어떻게 바뀌는지 넣어요.');

    const subj = subjectOf(body);
    const nextStep = verdict === 'reject'
      ? { question: ({ '질문': '이 질문의 답을 한 문장으로 말하면?', '교훈': '왜 그렇게 해야 할까? 그 까닭을 문장으로!', '주제': '이 낱말로 무엇이 어떻게 되는지 한 문장으로 말하면?', '활동': '이 공부를 하면 무엇을 알게 될까?', '여러 문장': '가장 큰 생각 하나만 남긴다면?', '빈 진술': '이 단원에서 깨달은 것을 한 문장으로 말하면?' })[fatal] || '이 사실에서 다른 곳에도 통하는 큰 생각은?', hint: '아래 보기 문장이 1수준 → 2수준으로 바뀌는 걸 보고 따라 써 보세요.' }
      : level <= 1 ? { question: `${subj ? `"${subj}"${JO(subj, '은', '는')} ` : ''}어떻게? 왜 그럴까?`, hint: '그 답을 "~하며", "~하기 위해", "~을 통해"로 문장 안에 넣어 보세요.' }
      : level === 2 ? { question: '그래서 왜 중요할까? 무엇이 달라질까?', hint: '그러면 삶·공동체·미래·지구가 어떻게 달라지는지 더해 보세요.' }
      : { question: '다른 단원에도 통할까?', hint: '주제 낱말을 바꿔 넣어도 말이 되는지 시험해 보세요. 통한다면 진짜 큰 생각이에요.' };

    const keyConcepts = tagKeyConcepts(body);
    const themes = tagThemes(body);
    const similar = nearestCase(body, themes, keyConcepts);
    const score = verdict === 'reject' ? Math.max(5, Math.min(30, concepts.length * 8 + 6))
      : Math.min(99, [0, 42, 70, 90][level] + Math.min(8, concepts.length * 2) + (connectors.length ? 2 : 0) - issues.filter(i => i.kind === 'warn').length * 4);

    const ABSTRACT = ['관계', '변화', '적응', '체계', '책임', '가치', '가치관', '문화', '정체성', '균형', '상호', '의존', '연결', '선택', '공동체', '권리', '갈등', '평화', '협력', '순환', '발전', '성장', '다양성', '지속', '표현', '관점', '소통', '질서', '존중', '공존', '혁신', '생활 방식', '삶'];
    const isAbs = ABSTRACT.some(w => body.includes(w)) || keyConcepts.length > 0;
    const batu = fatal === '주제' || fatal === '질문' ? { B: false, A: false, T: !isPast, U: false } : {
      B: !proper.length && !specific.length && !hasNum && !firstPerson && concepts.length >= 2,
      A: isAbs,
      T: !isPast && !times.length && !/\d{3,4}\s?년/.test(body),
      U: !proper.length && !specific.length && !latin && !firstPerson && !hasShould
    };
    // ---------- 분석 영역 A~F (0~3) ----------
    const MACRO = ['변화', '체계', '관계', '관점', '책임', '문화', '공동체', '정체성', '균형', '상호', '연결', '기능', '구조', '형태', '순환', '질서', '다양성', '지속'];
    const listing = /,[^,]+(이|가)\s?있다$/.test(body) || (/있다$/.test(body) && (body.match(/,/g) || []).length >= 1 && !connectors.length);
    const finalLive = /(살아간다|생활한다|어울린다|살아가고 있다)$/.test(body);
    const MECH = ['통해', '통하여', '함으로써', '으로써', '로써', '수록', '하면', '으면', '면 ', '때문', '따라', '맞추어', '맞춰', '위해', '위하여', '하여', '해서', '이용해', '이용하여', '거치며', '주고받으며'];
    const mech = MECH.some(w => (body + ' ').includes(w));
    const evaluative = /(올바른|좋은|더 나은|더 좋은|바람직한|훌륭한|나쁜)/.test(body);
    const qualifier = /(ㄹ|을|를)?\s?수\s*있다$|흔히|종종|대개|때로|대부분/.test(body);
    const hedgeOver = /수도 있을 수|일 수도 있을/.test(body);
    const weakEnd = ((weak && !qualifiedCan) && !(weakName === '변한다' && (mech || connectors.length))) || finalLive;
    const cNP = findConcepts(body.split(' ').slice(0, -1).join(' '));
    const joins = (body.match(/(고|며|면서)[, ]/g) || []).length, commas = (body.match(/,/g) || []).length;
    const isMacro = MACRO.some(w => body.includes(w)) || keyConcepts.length >= 2;
    const D = {};
    const nC = cNP.length;
    D.A = nC === 0 ? (concepts.length ? 1 : 0) : nC === 1 ? 1 : !(isAbs || nC >= 3) ? 1 : (nC >= 3 && isMacro ? 3 : 2);
    D.B = fatal === '주제' || listing || isOpinion ? 0 : (weakEnd && !(finalLive && connectors.length)) ? 1 : (strong.length || connectors.length) ? (mech ? 3 : 2) : 1;
    if (D.B >= 2 && nC < 2) D.B = 2;
    const specOnly = proper.length || specific.length || times.length || hasNum || latin || firstPerson;
    D.C = fatal === '사실' ? 0 : specOnly || /^우리(는|가)\s/.test(body) ? 1 : (batu.B && batu.A && batu.T && batu.U && isMacro ? 3 : 2);
    D.D = (D.B <= 1 && len <= 12) ? 0 : D.B <= 1 ? 1 : (level >= 3 || /(관점|서로 다른|선택|갈등|해석|균형|다양한 관점)/.test(body) ? 3 : 2);
    D.E = multi ? 0 : ((joins >= 2 && commas >= 2) || len > BAND_MAX[band] + 18 || latin || /\(/.test(body) || (weakName === '~이다' && concepts.length >= 2 && !strong.length)) ? 1 : (len <= BAND_MAX[band] && D.B >= 2 && joins <= 1 ? 3 : 2);
    D.F = (hasAbs || hedgeOver || isOpinion) ? 1 : evaluative ? 2 : (qualifier && !weakEnd) ? 3 : 2;
    if (fatal) { for (const k of 'ABCDEF') D[k] = Math.min(D[k], fatal === '사실' || fatal === '주제' ? 1 : D[k]); }
    // 일반화 수준과 영역의 정합: 관계가 약하면 1수준을 넘지 않음
    if (!fatal && D.B <= 1) level = Math.min(level, 1);
    if (!fatal && level === 0) level = 1;

    // ---------- 자격 심사(게이트) ----------
    const gates = [
      { id: 'G1', name: '완결된 문장', st: fatal === '주제' ? 'error' : 'pass' },
      { id: 'G2', name: '질문이 아님', st: fatal === '질문' ? 'error' : 'pass' },
      { id: 'G3', name: '한 문장', st: fatal === '여러 문장' ? 'error' : 'pass' },
      { id: 'G4', name: '한 가지 사실 아님', st: fatal === '사실' ? 'error' : (specOnly || isPast) ? 'warn' : 'pass' },
      { id: 'G5', name: '"~해야 한다" 지키라는 말 아님', st: fatal === '교훈' ? 'error' : 'pass' },
      { id: 'G6', name: '수업 할 일이 아님', st: fatal === '활동' ? 'error' : 'pass' },
      { id: 'G7', name: '뜻풀이·비유가 아님', st: weakName === '~이다' ? 'warn' : 'pass' }
    ];

    // ---------- 학년군별 판결 ----------
    const ok = (o) => Object.entries(o).every(([k, v]) => D[k] >= v);
    const noZero = Object.values(D).every(v => v >= 1);
    let vb = 'reject';
    if (!fatal) {
      if (band === '저') vb = ok({ A: 1, B: 1, C: 1, E: 2 }) && noZero ? (ok({ A: 2, B: 2, C: 2, D: 2, E: 2 }) ? 'master' : 'pass') : 'retrial';
      else if (band === '중') vb = ok({ A: 2, B: 2, C: 1, E: 2, F: 2 }) && noZero ? (level >= 3 && ok({ D: 2, F: 2 }) ? 'master' : 'pass') : 'retrial';
      else if (band === '고') vb = ok({ A: 2, B: 2, C: 2, E: 2, F: 2 }) && noZero ? (level >= 3 && ok({ C: 2, D: 2, E: 2, F: 2 }) ? 'master' : 'pass') : 'retrial';
      else vb = ok({ A: 2, B: 2, C: 3, D: 2, E: 2, F: 2 }) && level >= 2 ? (level >= 3 && ok({ C: 3, D: 3 }) ? 'master' : 'pass') : 'retrial';
    }
    const DOMN = { A: '개념 낱말', B: '관계와 동사', C: '다른 곳에도 통하는지(BATU)', D: '궁금한 게 생기는지', E: '또렷하고 알맞은 길이', F: '지나치지 않고 딱 맞게' };
    const NEXTQ = {
      A: ['무엇과 무엇의 관계일까?', '개념 낱말을 하나 더 넣어 두 개념의 관계로 써 보세요.'],
      B: [`${subjectOf(body) ? `"${subjectOf(body)}"${JO(subjectOf(body), '은', '는')} ` : ''}어떻게? 왜 그럴까?`, '"~을 통해", "~하면", "~하기 위해"로 어떻게·왜를 넣어요. 끝은 힘 있는 동사로 써요.'],
      C: ['다른 때, 다른 곳에서도 맞을까?', '이름·장소·때·"우리"를 빼고 누구에게나 통하는 낱말로 바꿔 보세요.'],
      D: ['이 문장으로 궁금한 게 세 가지 생기나요?', '너무 뻔한 말이면 "무엇이 무엇을 바꾸는지"를 더해 보세요. 궁금한 게 생겨요.'],
      E: ['한 가지 생각만 남긴다면?', '가장 큰 생각 하나만 남기고, 나머지는 궁금한 질문으로 따로 적어 보세요.'],
      F: ['안 맞는 경우가 떠오르나요?', '"모든·항상"은 "~할 수 있다", "자주"로 바꿔요. "좋은·올바른" 같은 느낌 말 대신 실제로 일어나는 일을 써요.']
    };
    const lowest = fatal ? null : Object.keys(D).sort((a, b) => D[a] - D[b] || 'BCAEDF'.indexOf(a) - 'BCAEDF'.indexOf(b))[0];
    const domains = Object.keys(D).map(k => ({ k, name: DOMN[k], score: D[k] }));
    const verdictB = vb;
    const BN = { '저': '1·2학년', '중': '3·4학년', '고': '5·6학년', '교사': '교사(엄격)' }[band];
    const DOMDESC = {
      A: '한 가지 사실이 아니라 개념 낱말(변화, 관계, 공동체…)을 둘 이상 넣어요.',
      B: '개념끼리 "무엇이 무엇을 어떻게 하는지"가 힘 있는 동사로 드러나야 해요.',
      C: '다른 때, 다른 곳, 다른 사람에게도 맞는 문장이어야 해요(BATU).',
      D: '누구나 아는 뻔한 말이 아니라, 궁금한 게 생겨야 해요.',
      E: '한 가지 큰 생각을 학년에 맞는 길이와 말로 또렷하게 써야 해요.',
      F: '"모든·항상" 같은 지나친 말은 빼요. "좋은·올바른" 같은 느낌 말도 없이 딱 맞게 써요.'
    };
    if (!fatal && (vb === 'pass' || vb === 'master')) issues.forEach(i => { if (i.kind === 'warn') i.kind = 'tip'; });
    if (vb === 'master') issues.forEach(i => { if (i.title === '명판결까지 한 걸음!') i.title = '다음 도전: 3수준 큰 생각'; });
    if (!fatal && vb === 'retrial' && lowest) {
      for (let i = issues.length - 1; i >= 0; i--) if (issues[i].title === '아직 1수준 큰 생각이에요') issues.splice(i, 1);
      issues.unshift({ kind: 'warn', title: `'${DOMN[lowest]}' 부분을 다듬어 봐요 ${'★'.repeat(D[lowest])}${'☆'.repeat(3 - D[lowest])}`, detail: DOMDESC[lowest], fix: NEXTQ[lowest][1] });
    }
    const LVT = ['', '1수준 큰 생각', '2수준 큰 생각', '3수준 큰 생각'];
    const FN = { '빈 진술': '빈 문장', '교훈': '지키라는 말', '활동': '수업 할 일' }[fatal] || fatal;
    const reasonB = fatal ? `"${FN}"${JO_RO(FN)} 보여서 기각이에요.`
      : vb === 'master' ? `${BN} 기준 명판결! ${LVT[level]}${JO_RO(LVT[level])}, 이 학년의 명판결 기준을 다 맞췄어요.`
      : vb === 'pass' ? `${BN} 기준 합격이에요! 지금은 ${LVT[level]}${JO(LVT[level], '이에요', '예요')}.${lowest && D[lowest] < 3 ? ` 다음엔 '${DOMN[lowest]}'${JO(DOMN[lowest].replace(/\(.*\)$/, ''), '을', '를')} 다듬어 보세요.` : ''}`
      : `${BN} 기준 재심이에요. ${LVT[level]}이지만 '${DOMN[lowest]}' 부분을 조금 더 채워야 해요.`;
    const nextStepB = fatal ? nextStep : (vb === 'master' ? nextStep : lowest && D[lowest] < 3 ? { question: NEXTQ[lowest][0], hint: NEXTQ[lowest][1] } : nextStep);
    return {
      band, domains, gates, lowest, lowestName: lowest ? DOMN[lowest] : '',
      source: 'rule', text, verdict: verdictB, level, score, fatal, batu,
      judgeLine: pick(VERDICTS[verdictB].lines),
      reasonSummary: reasonB,
      issues: issues.slice(0, 5), strengths: strengths.slice(0, 3), keyConcepts, themes, checks, concepts,
      weakVerb: weak && !qualifiedCan ? { name: weakName, swaps: VERB_SWAP[weakName] || [] } : null,
      nextStep: nextStepB, similar,
      improved: similar ? [1, 2, 3].filter(l => l > level).map(l => ({ level: l, text: similar['l' + l] })) : []
    };
  }

  function grams(t) { const z = ns(t).replace(/[.,!?'"“”]/g, ''); const g = new Set(); for (let i = 0; i < z.length - 1; i++) g.add(z.slice(i, i + 2)); return g; }
  function sim(a, b) { const A = grams(a), B = grams(b); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / Math.max(1, Math.min(A.size, B.size) + 0.5 * Math.abs(A.size - B.size)); }
  function rankCases(t, themes, kcs) {
    return BANK.map(c => {
      const all = [c.topic, ...c.related, c.l1, c.l2, c.l3].join(' ');
      let s = sim(t, all) * 3 + Math.max(sim(t, c.l1), sim(t, c.l2), sim(t, c.l3)) * 4;
      s += c.related.filter(w => t.includes(w)).length * 0.6;
      if (themes.includes(c.theme)) s += 0.4;
      s += c.concepts.filter(k => kcs.includes(k)).length * 0.15;
      return { c, s };
    }).sort((a, b) => b.s - a.s);
  }
  function nearestCase(t, themes, kcs) { const r = rankCases(t, themes, kcs); return r[0].s > 0.35 ? r[0].c : BANK[Math.floor(Math.random() * BANK.length)]; }

  // 사건 의뢰: 주어진 개념을 썼는지 살핀다
  function caseCheck(text, c) {
    const body = text || '';
    const stem = w => w.length > 2 ? w.slice(0, w.length - 1) : w;
    const usedRel = c.related.filter(w => body.includes(w) || w.split(' ').every(p => body.includes(stem(p))));
    const kcHit = KEY_CONCEPTS.filter(k => c.concepts.includes(k.name) && k.words.some(w => body.includes(w))).map(k => k.name);
    const topicHit = c.topic.split(/\s|과|와/).filter(w => w.length > 1).some(w => body.includes(w));
    return { usedRel, missRel: c.related.filter(w => !usedRel.includes(w)), kcHit, topicHit, ok: usedRel.length >= 1 || topicHit };
  }

  // 증거 찾기: 멀쩡해 보이는 문장 속 잘못된 낱말 하나를 숨긴다
  const PAST_MAP = [[/만든다\.$/, '만들었다.'], [/만들어 간다\.$/, '만들어 갔다.'], [/바꾼다\.$/, '바꾸었다.'], [/이끈다\.$/, '이끌었다.'], [/넓힌다\.$/, '넓혔다.'], [/지킨다\.$/, '지켰다.'], [/키운다\.$/, '키웠다.'], [/전한다\.$/, '전했다.'], [/간다\.$/, '갔다.'], [/한다\.$/, '했다.'], [/된다\.$/, '되었다.'], [/바뀐다\.$/, '바뀌었다.']];
  const SHOULD_MAP = [[/만든다\.$/, '만들어야 한다.'], [/바꾼다\.$/, '바꾸어야 한다.'], [/지킨다\.$/, '지켜야 한다.'], [/전한다\.$/, '전해야 한다.'], [/나눈다\.$/, '나누어야 한다.'], [/한다\.$/, '해야 한다.']];
  const SPEC_SUBJ = ['우리 반 친구들은', '서울 사람들은', '1592년의 사람들은', '우리 학교 학생들은'];
  function lastWordIdx(words) { return words.length - 1; }
  function makeEvidence(rand) {
    const R = rand || Math.random;
    const pool = BANK.flatMap(c => [c.l2, c.l3].map(t => ({ t, c })));
    for (let tries = 0; tries < 40; tries++) {
      const { t, c } = pool[Math.floor(R() * pool.length)];
      const kind = ['past', 'should', 'spec', 'abs', 'num', 'weak'][Math.floor(R() * 6)];
      let out = null, bad = [], why = '', fix = t;
      const words = t.split(' ');
      if (kind === 'past') { const m = PAST_MAP.find(([re]) => re.test(t)); if (!m) continue; out = t.replace(m[0], m[1]); bad = [out.split(' ').length - 1]; why = '"~했다"는 지나간 일이에요. 언제나 통하는 생각이 되려면 "~한다"로 써요.'; }
      else if (kind === 'should') { const m = SHOULD_MAP.find(([re]) => re.test(t)); if (!m) continue; out = t.replace(m[0], m[1]); const w = out.split(' '); bad = [w.length - 2, w.length - 1]; why = "'~해야 한다'는 지키라는 말이에요. 중심아이디어는 세상을 설명하는 문장이에요."; }
      else if (kind === 'spec') { if (!/^사람들(은|이) /.test(t)) continue; const sp = SPEC_SUBJ[Math.floor(R() * SPEC_SUBJ.length)]; out = t.replace(/^사람들(은|이)/, sp.replace(/은$/, t.match(/^사람들(은|이)/)[1])); bad = sp.split(' ').map((_, i) => i); why = '정해진 사람·곳·때가 들어가면 거기서만 맞는 말이 돼요.'; }
      else if (kind === 'abs') { if (!/^사람들(은|이) /.test(t)) continue; out = '모든 ' + t; bad = [0]; why = "'모든'은 안 맞는 경우가 하나만 있어도 틀린 말이 돼요."; }
      else if (kind === 'num') { const yr = ['2024년에', '1950년대에', '작년에', '어제'][Math.floor(R() * 4)]; out = yr + ' ' + t; bad = yr.split(' ').map((_, i) => i); why = '날짜나 때가 들어가면 그때 한 번의 사실이 돼요.'; }
      else if (kind === 'weak') { const w = t.split(' '); if (!/^(바꾼다|결정한다|이끈다)\.$/.test(w[w.length - 1]) || !/[을를]$/.test(w[w.length - 2])) continue; w[w.length - 2] = w[w.length - 2].replace(/[을를]$/, '에'); w[w.length - 1] = '영향을 준다.'; out = w.join(' '); const ww = out.split(' '); bad = [ww.length - 2, ww.length - 1]; why = "'영향을 준다'는 힘이 약한 동사예요. 어떻게 영향을 주는지가 숨어 버려요."; }
      if (!out) continue;
      return { text: out, words: out.split(' '), bad, why, fix, kind, case: c };
    }
    return null;
  }

  // 사다리 오르기: 같은 주제를 지키며 수준이 올랐는지
  function ladderCheck(c, text, band) {
    const r = judge(text, band);
    const own = [c.topic, ...c.related].filter(Boolean);
    const shared = findConcepts(c.l1).filter(w => text.includes(w));
    const keep = own.some(w => text.includes(w)) || sim(text, [c.topic, ...c.related, c.l1, c.l2].join(' ')) > 0.18 || shared.length >= 2;
    const passed = r.verdict === 'pass' || r.verdict === 'master';
    return { r, keep, passed, up: passed && r.level >= 2 };
  }

  const RUBRIC = { DOMAINS: ['A', 'B', 'C', 'D', 'E', 'F'] };
  return { judge, RUBRIC, BANK, TRAPS, KEY_CONCEPTS, THEMES, VERDICTS, VERB_SWAP, caseCheck, makeEvidence, ladderCheck, rankCases, sim };
})();
if (typeof module !== 'undefined') module.exports = CI;
