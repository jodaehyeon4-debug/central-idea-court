/* 중심아이디어 법정 — 판정 엔진 v2 (브라우저·node 공용)
   문장을 어절·조사·어미로 나누어 "누가 / 무엇을 / 어떻게·왜 / 어찌한다"를 읽고 판결한다. 뜻까지 이해하지는 못하므로, 애매하면 합격시키지 않고 "증거를 더 보여 달라"(재심)고 한다. */
const CI = (() => {
  const LANG = (typeof KO !== 'undefined' ? KO : require('./lang.js'));
  const DATA = (typeof CI_DATA !== 'undefined' ? CI_DATA : require('./data.js'));
  const { KEY_CONCEPTS, THEMES, BANK, TRAPS } = DATA;
  const JO = LANG.josa, JO_RO = LANG.josaRo;

  // 문장이 다루는 '개념 낱말' (서로 다른 개념 수를 셉니다)
  const CONCEPTS = ('사람들,사람,인간,개인,구성원,공동체,사회,세계,세상,문화,전통,가치,가치관,신념,정체성,관계,친구,가족,감정,마음,몸,건강,습관,생활,생활 방식,생활 모습,삶,선택,책임,권리,의무,인권,존엄,규칙,법,약속,공정,안전,질서,갈등,평화,협력,소통,의사소통,대화,이해,존중,공감,차이,다양성,관점,생각,의견,이야기,언어,표현,예술,예술가,작품,음악,작곡가,가락,리듬,빠르기,셈여림,몸짓,느낌,창의성,상상,경험,역사,과거,미래,시대,세대,유물,기록,흔적,문화유산,고장,장소,공간,지도,기호,위치,길,환경,자연,자연환경,자원,에너지,물질,힘,빛,소리,열,물,공기,땅,날씨,계절,기후,온실가스,지구,지구촌,천체,주기,달력,생물,생명체,생명,식물,동물,동식물,생태계,서식지,멸종,생물 다양성,먹이,음식,양분,햇빛,씨앗,열매,한살이,생김새,성질,렌즈,기관,영양분,산소,과학,원리,기술,도구,기계,발명,정보,매체,디지털,광고,메시지,디자인,디자이너,건물,재료,경제,세금,회의,생산,생산자,소비,소비자,교환,물건,제품,서비스,공공 서비스,시장,기업,경쟁,혁신,직업,역할,체계,조직,구조,기능,정부,국민,시민,정치,참여,민주주의,의사결정,공공기관,주민,교통,통신,농사,문명,탐험,호기심,발견,지식,변화,적응,이주,성장,발달,개인차,발전,개발,보전,문제,해결,필요,기회,패턴,상태,순환,균형,지속 가능성,행동,실천,놀이,의식,학습,배움,마을,도시,동네,교실,학교,오염,쓰레기,재활용,낭비,보호,돌봄,감각,위험,속도,노력,시간,하루,색,모양,노래,기쁨,기분,모습,어른,공간,청소,지역,현재,맥락,자신,불편,성찰,도전,이웃,시민들,일자리,관습,종교,신화,축제,놀잇감,뉴스,미디어,인공지능,스마트폰,게임,인터넷,댓글,로봇,투표,토론,제도,소비,용돈,저축,돈,가격,희소성,공장,농업,산업,도구,재해,재난,지진,화산,지형,바다,숲,강,산,바람,구름,태양,달빛,자전,공전,낮,밤,그림자,전기,자석,온도,습도,미생물,세균,면역,영양,운동,잠,질병,마음가짐,용기,실패,성공,꿈,재능,취미,우정,사랑,슬픔,화,두려움,칭찬,격려,배려,양보,나눔,봉사,차별,편견,평등,자유,입장,터전,꽃,나무,새,벌레,곤충,생산물,가게,조상,후손,탐험가,여행,국가,나라,세계관,그림책,책,춤,연극,영화,색깔,무늬,상징,신호,글자,문자,그림,말,글,표정')
    .split(',').filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => b.length - a.length);

  const PROPER = ['대한민국', '우리나라', '이집트', '나일강', '콜럼버스', '대서양', '가나', '추석', '광한루', '반달가슴곰', '4·19', '흥부전', '세계 인권 선언', '헌법', '한국', '서울', '남원', '전주', '부산', '경주', '대구', '광주', '제주', '덕과', '조선', '고려', '신라', '백제', '고구려', '일본', '중국', '미국', '영국', '프랑스', '독일', '러시아', '인도', '아프리카', '유럽', '아시아', '이순신', '세종', '김구', '유관순', '안중근', '장영실', '에디슨', '아인슈타인', '뉴턴', '피카소', '고흐', '베토벤', '모차르트', '흥부', '심청', '춘향', '첨성대', '경복궁', '한글날', '광복절', '삼일절', '지리산', '한라산', '백두산', '한강', '낙동강', '아마존', '임진왜란', '6·25', '코로나', '유튜브', '삼성', '카카오', '네이버', '구글'];
  const SPECIFIC = ['우리 고장', '우리 지역', '우리 교실', '우리 가족', '우리 아빠', '우리 엄마', '우리 도시', '할머니', '할아버지', '이 노래', '이 과자', '이 회사', '이 전구', '이 다리', '이 초콜릿', '우리 반', '우리반', '우리 학교', '우리학교', '우리 마을', '우리 동네', '우리 가족', '우리 집', '우리 선생님', '5학년', '6학년', '4학년', '3학년'];

  const TIMEWORDS = ['어제', '그저께', '어젯밤', '지난주', '지난해', '지난달', '작년', '올해', '내년', '방학 때', '그날', '오늘은', '오늘 ', '매일 아침', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일', '어제는', '이번 주', '주말에'];
  // 한 가지 종류·물건만 가리키는 낱말(이것만 있고 관계가 없으면 '사실')
  const KIND = '코끼리|토끼|강아지|개|고양이|개미|꿀벌|벌|나비|배추흰나비|거북이|거북|호랑이|사자|기린|펭귄|독수리|참새|비둘기|오리|닭|소|돼지|말|양|염소|곰|여우|늑대|원숭이|뱀|개구리|올챙이|물고기|상어|고래|문어|달팽이|지렁이|거미|잠자리|매미|귀뚜라미|박쥐|햄스터|다람쥐|공룡|사과|배추|무|당근|포도|수박|딸기|바나나|감자|고구마|벼|쌀|밥|김치|라면|피자|떡볶이|떡|빵|우유|과자|사탕|초콜릿|아이스크림|치킨|연필|지우개|가위|풀|책상|의자|칠판|가방|신발|모자|안경|자동차|자전거|버스|비행기|배|기차|냉장고|텔레비전|컴퓨터|세탁기|휴대폰|축구|농구|야구|피구|줄넘기|달|해|별|화성|금성|목성|소나무|은행나무|장미|해바라기|민들레|무궁화|선인장|태극기|한글|한옥|한복|철|금|돌|유리|플라스틱|종이|고무|나무막대|얼음|눈|비|무지개|번개|심장|위장|폐|뼈|이빨|손|발|눈썹|코|귀'.split('|');
  const FAMILY = /(^|\s)(엄마|아빠|언니|오빠|누나|형|동생|이모|삼촌|고모|할머니|할아버지|사촌|짝꿍|담임)(는|은|가|이|랑|와|과|께서|를|을)(\s|$)/;
  const NOTNAME = /^(아이|종이|고양이|놀이|먹이|어린이|호랑이|원숭이|길이|높이|차이|사이|나이|모이|움직임|거북이|달팽이|지렁이|구덩이|글쓰기|이야기|젊은이|늙은이|옛날이|부엉이|개구리|올챙이|송이|덩이|쌍둥이|구이|풀이|깊이|넓이|무게|맞이|살림살이|한살이|떡볶이|목걸이|귀걸이|곰팡이|멍멍이|아기|친구|어른|노인)$/;

  const ADJ = '다르|많|적|크|작|좋|나쁘|예쁘|귀엽|재미있|재밌|즐겁|멋지|멋있|훌륭하|대단하|어렵|쉽|길|짧|높|낮|빠르|느리|아름답|편리하|불편하|행복하|슬프|기쁘|무섭|맛있|맛없|깨끗하|더럽|건강하|같|비슷하|신기하|유명하|힘들|싫|뜨겁|차갑|따뜻하|시원하|넓|좁|부드럽|단단하|무겁|가볍|위험하|안전하|친절하|착하|똑똑하|유용하|편하|굉장하|강하|약하|밝|어둡|시끄럽|조용하|가깝|멀|푸르|빨갛|노랗|하얗|까맣|복잡하|간단하|특별하|중요하|필요하|소중하|귀중하|다양하|풍부하|부족하|비싸|싸|자유롭|평화롭|해롭|이롭|새롭|외롭|두렵|고맙|당연하|아프'.split('|');
  const OPIN = '좋|나쁘|예쁘|귀엽|재미있|재밌|즐겁|멋지|멋있|훌륭하|대단하|아름답|맛있|맛없|싫|신기하|굉장하|무섭|착하|편리하|편하|유용하|고맙'.split('|');
  const adjRe = L => new RegExp('(^|\\s)([가-힣]*)(' + L.join('|') + ')다$');
  const ADJ_RE = adjRe(ADJ), OPIN_RE = adjRe(OPIN);
  const IS_ADJ = p => { if (/(보인다|만든다|한다|된다|간다|준다|진다)$/.test(p)) return null; const m = p.match(ADJ_RE); return m; };

  const VERB_SWAP = {
    '영향을 준다': ['결정한다', '바꾼다', '이끈다', '만들어 낸다'],
    '중요하다': ['지켜 준다', '도와준다', '이어 준다', '만들어 간다'],
    '필요하다': ['얻는다', '채워 준다', '살아가게 한다', '움직이게 한다'],
    '좋다·다양하다': ['드러낸다', '보여 준다', '서로 다르게 나타난다'],
    '관련이 있다': ['서로 기대어 살아간다', '이어 준다', '서로 주고받는다'],
    '도움이 된다': ['해결한다', '키워 준다', '쉽게 해 준다'],
    '있다': ['만들어 낸다', '이루어진다', '나타난다'],
    '~이다': ['~로 이루어진다', '~를 보여 준다', '~를 이끈다'],
    '변한다': ['~에 따라 바뀐다', '~에 맞추어 산다', '~을 거쳐 순환한다'],
    '~되어 있다': ['~을 주고받으며 ~한다', '~에 기대어 ~를 지켜 간다', '서로 이어져 ~를 만든다'],
    '그냥 한다': ['~하며 ~한다', '~을 통해 ~한다', '~하게 한다'],
    '한다·산다': ['함께 해낸다', '나누어 맡는다', '맞추어 살아간다']
  };
  const VERDICTS = {
    reject: { label: '기각', lines: ['땅! 땅! 땅! 기각! 아직 중심아이디어가 아니다. 하지만 거의 다 왔다!', '기각! 증거가 조금 모자라는구나. 고쳐서 다시 오너라!', '땅땅땅! 기각이다. 그러나 다시 쓸 기회는 언제나 열려 있다!'] },
    retrial: { label: '재심', lines: ['음… 방향은 맞다! 조금만 더 다듬어 다시 오너라. 재심!', '땅! 재심! "어떻게? 왜?"를 더 밝혀 오너라!', '흠, 큰 생각은 잡았구나. 힘 있는 동사로 고쳐 다시 오너라. 재심!'] },
    pass: { label: '합격', lines: ['땅! 땅! 합격~! 개념과 개념이 손을 꼭 잡았구나!', '합격~! "어떻게"가 또렷하게 보인다. 훌륭하다!', '땅땅! 합격이다! 이제 "왜 중요할까?"만 더하면 명판결이다!'] },
    master: { label: '명판결', lines: ['땅땅땅! 명판결이로다! 이 문장은 판례집에 오래오래 남을 것이다!', '이의 없다! 명판결이로다! 어느 단원에 가져가도 빛나는 큰 생각이다!', '허허… 판사봉이 다 떨리는구나. 명판결이다!'] }
  };
  const ns = s => s.replace(/\s+/g, '');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const uniq = a => a.filter((v, i) => a.indexOf(v) === i);

  const CSET = new Set(CONCEPTS);
  function findConcepts(t) {
    let rest = t.replace(/방법|헌법|문법|일하|일을|일은|말해|말한|말로 다|화나|화가 나|책임|(흰|검은|빨간|파란|노란|초록|하얀)색/g, m => m === '책임' ? '책임' : '□'); const found = [];
    for (const c of CONCEPTS) {
      if (c.length === 1) { if (new RegExp('(^|\\s)' + c + '(들)?(은|는|이|가|을|를|의|과|와|에|에서|으로|로|도)?(?=\\s|$)').test(rest)) { found.push(c); rest = rest.replace(new RegExp('(^|\\s)' + c + '(?=[은는이가을를의과와에으로도\\s]|$)', 'g'), '$1□'); } }
      else if (rest.includes(c)) { found.push(c); rest = rest.split(c).join('□'); }
    }
    return found;
  }
  const tagKeyConcepts = t => KEY_CONCEPTS.filter(k => k.words.some(w => t.includes(w))).map(k => k.name);
  function tagThemes(t) {
    const sc = THEMES.map(th => ({ name: th.name, n: th.words.filter(w => t.includes(w)).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
    return sc.length ? sc.filter(x => x.n >= sc[0].n || x === sc[1]).slice(0, 2).map(x => x.name) : [];
  }

  /* ---------- 문장 읽기 ---------- */
  const MACRO = ['변화', '체계', '관계', '관점', '책임', '문화', '공동체', '정체성', '균형', '상호', '연결', '기능', '구조', '형태', '순환', '질서', '다양성', '지속', '평화', '권리', '갈등', '가치', '적응', '선택', '협력', '존중', '전통', '정의', '자유', '평등', '신념', '환경', '사회', '생태계', '역할', '규칙', '감정', '에너지', '자원', '지식', '이해'];
  const ABSTRACT = ['관계', '변화', '적응', '체계', '책임', '가치', '가치관', '문화', '정체성', '균형', '상호', '의존', '연결', '선택', '공동체', '권리', '갈등', '평화', '협력', '순환', '발전', '성장', '다양성', '지속', '표현', '관점', '소통', '질서', '존중', '공존', '혁신', '생활 방식', '삶', '역할', '규칙', '감정', '마음', '생각', '환경', '생활', '문제', '사회', '습관', '이해', '에너지', '자원', '생김새', '방식', '모습', '힘', '지식', '정보', '믿음'];
  const SIGNIF = ['삶', '생활 방식', '공동체', '정체성', '문화', '미래', '지속', '균형', '세상', '세계', '사회', '책임', '평화', '공존', '이해', '생태계', '신뢰', '믿게', '믿는', '믿고', '행복', '세대', '방향', '안정감', '공감하', '모두가', '기쁨', '건강하게', '마음 놓고', '끊이지', '누구인지', '터전', '살아가게', '살아갈', '새 생명', '오래 이어', '지구 전체', '깨끗한 지구', '지구를 만든', '지구의 모습', '하나 되', '우리가 누구', '오늘을', '함께 살아가', '함께 성장', '더 나은', '흔들', '성장하게', '생활을 돌아가게', '기분 좋게', '새롭게 만', '모습을 만들', '모습까지', '다른 느낌', '자유', '신뢰', '공정해', '공평한', '공정한 사회', '어울려', '인간의', '사람의 삶', '자연의 균형', '사람들의 생활', '스스로 판단', '사람들을 연결', '사람들을 이어', '생활을 바꾸', '건강을 지키', '즐거운', '살기 좋', '즐겁게', '힘을 키우', '모두가', '삶을 조절', '이어지게'];
  const OUTCOME = /(게 한다|게 된다|게 하며|게 하여|게 만든다|게 해 준다|게 돕는다|만들어 간다|만들어 낸다|만들어 준다|바꾸어 간다|바꾸어 놓는다|이어 간다|이어 준다|이어지게|이끈다|이끌고|넓힌다|넓혀 준다|키운다|키워 준다|지켜 간다|지켜 준다|지킨다|결정한다|연결한다|깨닫게|유지한다|유지하게|형성한다|만든다|바꾼다|바꾸고|달라진다|바뀐다|흔든다|흔들린다|무너뜨린다|되살린다|풍요롭게|가능하게|돌아가게|살아가게|변화를 가져온다|알게 한다|나누게 한다|(살아갈|이어질|지킬|바꿀|만들|누릴|이룰|나아갈|해결할) 수 있(다|게))/;

  function read(raw) {
    const text = (raw || '').trim().replace(/\s+/g, ' ');
    const sp = LANG.spell(text); const fixed = sp.text;
    const body = fixed.replace(/[.!。~…\s]+$/, '').trim();
    const plain = LANG.toPlain(body);
    const tk = LANG.tokenize(plain); const words = tk.map(t => t.w).filter(Boolean);
    const last = words[words.length - 1] || '';
    const tail = n => words.slice(-n).join(' ');
    const concepts = findConcepts(plain).filter(c => c !== '가게' || /(^|\s)가게/.test(plain));
    // 명사 자리의 낱말(개념 목록에 없어도 센다)
    const verbish = /(하|되|있|없|않|받|주|지|시키)$/;
    const nouns = uniq(tk.filter(t => t.noun && t.stem.length >= 1 && !verbish.test(t.stem)).map(t => t.base || t.stem).filter(b => !LANG.NOT_NOUN.has(b) && !/^(우리|나|저|너|내|것|수|일|점|데|때)$/.test(b)));
    const unknown = nouns.filter(b => !concepts.some(c => b.includes(c) || c.includes(b)));
    const topic = tk.find(t => t.josa && /^(은|는|이|가|들은)$/.test(t.josa) && t.noun);
    let subj = topic ? (topic.base || topic.stem) : '';
    const subjPhrase = topic ? tk.slice(0, topic.i + 1).map(t => t.w).join(' ') : '';
    const objs = tk.filter(t => /^(을|를)$/.test(t.josa)).map(t => t.base || t.stem);
    const links = tk.filter(t => t.link);
    const howLinks0 = links.filter(t => ['how', 'why', 'if', 'so'].includes(t.link));
    const andLinks0 = links.filter(t => ['and', 'or', 'but'].includes(t.link));
    const means = tk.filter((t, i, a) => /^(으로|로|으로써|로써)$/.test(t.josa) && t.noun && !/^(된|만든|만들어진|이루어진|가득|인한|인해|의한|옮겨|가는|간다|나아간다|이동한다)/.test((a[i + 1] || {}).w || '') && !/^(실제|앞|뒤|위|아래|옆|밖|안|주|새|때|서|바|별|곳|쪽)$/.test(t.stem)); // "그림과 몸짓으로"
    const from = tk.filter(t => /^(에서|에게서|으로부터)$/.test(t.josa) && t.noun);
    // "시간이 지나면서"처럼 까닭이 없는 이음말은 세지 않는다
    if (/(시간이|세월이|시대가|날이) (지나|흐르|갈|가)/.test(plain)) links.forEach(t => { if (/^(지나|흐르|갈|가)/.test(t.w)) t.link = ''; });
    if (/(시대|시간|세월)에 따라/.test(plain)) links.forEach(t => { if (/^따라/.test(t.w)) t.link = ''; });
    links.forEach(t => { if (/^(타고|데리고)$/.test(t.w)) t.link = ''; });
    const comma = (plain.match(/,/g) || []).length;
    const L2 = links.filter(t => t.link), howLinks = howLinks0.filter(t => t.link), andLinks = andLinks0.filter(t => t.link);
    return { text, fixed, spell: sp.notes, body, plain, tk, words, last, tail, concepts, nouns, unknown, subj, subjPhrase, topic, objs, links: L2, howLinks, andLinks, means, from, comma };
  }

  function predicate(R) {
    const p = R.plain, last = R.last; const t2 = R.tail(2), t3 = R.tail(3); const out = { kind: 'act', name: '', phrase: last };
    const set = (k, n, ph) => { out.kind = k; out.name = n; if (ph) out.phrase = ph; return out; };
    if (/영향(력)?(을|이|도)?\s?(\S+\s)?(준다|주고 있다|미친다|끼친다|받는다|있다|크다|된다|줄 수 있다)$/.test(p)) return set('weak', '영향을 준다', p.match(/영향\S*\s.*$/)?.[0] || p.match(/영향.*$/)[0]);
    if (/(중요하다|소중하다|귀중하다|중요한 (것|일)이다|소중한 것이다)$/.test(p)) return set('weak', '중요하다', t2.match(/(중요|소중|귀중)\S*( \S+)?$/)?.[0] || last);
    if (/필요하다$|필요로 한다$/.test(p)) return set('weak', '필요하다');
    if (/관련(이|되어|돼|성이)?\s?(있다|깊다|많다|크다)$|관계가 (있다|깊다|많다)$/.test(p)) return set('weak', '관련이 있다', t2);
    if (/도움(이|을)?\s?(된다|준다|되다)$/.test(p)) return set('weak', '도움이 된다', t2);
    if (/(되어|돼|이어져|이어지고|이루어져|만들어져|연결되어|얽혀|나뉘어|나누어져)\s?있다$/.test(p)) return set('weak', '~되어 있다', t2);
    if (/(고|며|어|아|여|워|려|라) 있다$/.test(p) && /고 있다$/.test(p)) { out.phrase = t2; const v = p.replace(/고 있다$/, ''); return /(변하|변화하|발전하|달라지)$/.test(v) ? set('change', '변한다', t2) : out; }
    if (/수(가|도)? 있다$/.test(p)) { out.can = true; out.phrase = t3; if (/(볼|될|할|있을) 수 있다$/.test(p) && !R.objs.length && !R.howLinks.length) return set('weak', '있다', t3); return out; }
    if (/(^|\s)(있다|없다|존재한다|이루어진다)$/.test(p) && !/으로 이루어진다|로 이루어진다/.test(p)) return set('weak', '있다', last);
    if (/(으로|로) (이루어진다|구성된다|되어 있다|만들어진다|나뉜다)$/.test(p)) return set('compose', '~이다', t2);
    if (IS_ADJ(p)) { out.adj = true; return set('weak', '좋다·다양하다'); }
    if (/[가-힣](이다|이 아니다|가 아니다)$/.test(p) && !/(보이|쓰이|움직이|줄이|높이|모이|들이|먹이|죽이|속이|붙이|끓이|녹이|섞이|쌓이|놓이)다$/.test(p)) return set('copula', '~이다', last);
    if (/(최고|곤충|동물|식물|나라|도시|친구|음식|색|모양|물건|수도)다$/.test(p)) return set('copula', '~이다', last);
    if (/(변한다|변화한다|바뀐다|달라진다|발전한다|자란다|성장한다|커진다|늘어난다|줄어든다|움직인다|나타난다|생긴다|사라진다|순환한다|끝난다|다양해진다|많아진다|진화한다|[가-힣](해|어|아|워|려|나빠|커|깨|무너|지켜|끊어|흩어)진다|위협받는다|흔들린다)$/.test(p) && !R.objs.some((o, i) => /(움직인다|순환한다)$/.test(p))) return set('change', '변한다');
    if (/(살아간다|생활한다|산다|지낸다|어울린다|존재한다)$/.test(p)) return set('live', '한다·산다');
    if (/(생겼다|닮았다|생긴다)$/.test(p) && /(게|처럼) \S+$/.test(p)) return set('weak', '좋다·다양하다', t2);
    if (/(일|것|활동|행동|직업|놀이|공부)(을|를) (한다|가진다|갖는다|쓴다)$/.test(p) && /(여러|다양한|많은|서로 다른|각자|많이|가지)/.test(p)) return set('weak', '한다·산다', t2);
    if (/(역할|노력|활동|작용|행동)(을|를) (한다|해 준다|하고 있다)$/.test(p) && !R.links.length) return set('weak', '한다·산다', t2);
    if (/(가진다|갖는다|지닌다|가지고 있다|갖고 있다|좋아한다|싫어한다|알고 있다|생각한다|원한다|느낀다)$/.test(p) && !R.links.length && !/(마다|에 따라) .*다르게 \S+$/.test(p)) return set('weak', '있다', last);
    return out;
  }

  /* ---------- 뜻이 통하는지(아주 분명한 어긋남만) ---------- */
  const TYPE = {
    feel: /(감정|우정|사랑|슬픔|기쁨|마음|두려움|행복|용기|신념|배려|존중|정직)/, matter: /(에너지|온실가스|산소|이산화탄소|온도|습도|수증기|햇빛|양분|물질|원자|공기|구름|바람|열$|빛$|소리|자석|전기|화산|지진)/,
    law: /(법|규칙|정부|세금|시장|은행|회사|기업|투표|선거|제도|국회|경제)/, plant: /(씨앗|나무|꽃|식물|열매|잎|뿌리|풀)/, animal: /(동물|곤충|새|벌레|물고기|미생물)/, art: /(음악|그림|노래|춤|미술|예술|시$|연극)/
  };
  const ty = w => Object.keys(TYPE).filter(k => TYPE[k].test(w));
  const ODD = [['feel', 'matter'], ['feel', 'law'], ['plant', 'law'], ['plant', 'art'], ['matter', 'law'], ['animal', 'law'], ['matter', 'feel'], ['law', 'matter'], ['law', 'plant']];
  const COLOR_ODD = /(파란|빨간|노란|초록|검은|하얀|보라|분홍|주황)(색)? (시간|바람|마음|생각|책임|관점|문화|규칙|약속|정의|자유|평화|감정|기억|역사|경제|사회|변화|관계|권리|숫자|소리)/;
  const BODY_V = /(먹는다|먹고|먹으며|먹어|마신다|마시고|마시며|접는다|접어서|접어|씹는다|굽는다|구워|자른다|잘라|던진다|던지며|굴린다|칠한다|입는다|신는다|삼킨다|튀긴다|끓인다)/;
  const NO_BODY = /^(책임|관점|시간|숫자|규칙|약속|정의|자유|평화|권리|문화|역사|경제|사회|변화|관계|공동체|정체성|생각|기억|평등|민주주의|정부|가치|균형|감정|슬픔|기쁨|행복|우정|온실가스|정책|세금|법)$/;
  function oddPair(R) {
    const cm = R.plain.match(COLOR_ODD); if (cm) return [cm[1] + (cm[2] || ''), cm[3]];
    if (/(정의|관점|책임|가치|의미|자유|평등|다양성|정체성|규칙|약속|권리)(을|를) (순환시킨다|이동한다|이동시킨다|흐른다|녹인다|가열한다|증발시킨다|굴린다|연결시킨다)$/.test(R.plain)) return [R.objs[0], R.last];
    const EMPTY = new Set(['구조', '형태', '모양', '시간', '정의', '기능', '체계', '순환', '패턴', '상태', '공간', '색', '과정', '원리', '성질', '속도', '에너지', '문화', '세계', '사회', '역사']); const ab = R.concepts.filter(c => ABSTRACT.includes(c) || EMPTY.has(c)); if (ab.length >= 3 && ab.length === R.concepts.length && !R.unknown.length && !/(사람|공동체|우리|서로|삶|생활|마음|감정|생각|행동|이해|환경|습관|문제|갈등|평화|협력|선택|역할)/.test(R.concepts.join(' ') + ' ' + (R.plain.match(/서로|우리|사람/) || ['']).join(''))) return [ab[0], ab[ab.length - 1]];
    const bv = R.plain.match(BODY_V); if (bv) { const bi = R.tk.findIndex(t => t.w === bv[1]); const ob = bi > 0 && /^(을|를)$/.test(R.tk[bi - 1].josa) ? R.tk[bi - 1].stem : ''; if (NO_BODY.test(ob)) return [ob, bv[1]]; if (NO_BODY.test(R.subj) && R.last === bv[1]) return [R.subj, bv[1]]; }
    if (NO_BODY.test(R.subj) && /(달린다|잔다|춤춘다|헤엄친다|날아간다|노래한다|뛰어간다|운다|웃는다)$/.test(R.plain)) return [R.subj, R.last];
    if (!R.subj) return null; const st = ty(R.subj); if (!st.length && !/^(사람|가족|친구|이웃)/.test(R.subj)) return null;
    const act = R.objs.concat(R.means.map(t => t.base || t.stem)); const nHead = R.tk.filter(t => t.noun && t.i > (R.topic ? R.topic.i : -1)).map(t => t.base || t.stem);
    const verbEat = /(먹으며|먹고|먹는다|마시며|마신다)/.test(R.plain);
    if (/^(가족|친구|이웃)/.test(R.subj) && /(에너지|온도|산소|날씨|계절|기후|지진|화산)(를|을) (만든다|만들며)/.test(R.plain) && !/(기계|발전|바람|햇빛|전기|자전거|아끼|아껴)/.test(R.plain)) return [R.subj, '에너지'];
    if (!st.length) return null;
    if (st.includes('feel') && verbEat) return [R.subj, act[0] || '먹는다'];
    const bad = nHead.filter(o => ty(o).some(b => ODD.some(([x, y]) => st.includes(x) && b === y)));
    if (bad.length >= 2 || (bad.length === 1 && nHead.length <= 2 && act.includes(bad[0]))) return [R.subj, bad[0]];
    return null;
  }

  const CHAT = /(몰라|모르겠|시켜서|배고프|배고파|졸려|졸리|심심|집에 가|귀찮|하기 싫|선생님이|숙제|안녕|ㅋ|ㅎㅎ|ㅠ|ㅜ|메롱|바보|똥|방구|헐|대박|아무거나|아무 말|테스트|중심아이디어는|합격시켜|합격 시켜|명판결 주|판사님)/;
  function junk(R) {
    const { text, body, tk, words, plain } = R; const compact = ns(body);
    if (/[ㄱ-ㅎㅏ-ㅣ]{2,}/.test(text) || /^[ㄱ-ㅎㅏ-ㅣ]/.test(text)) return '글자';
    if (/([가-힣])\1{3,}/.test(compact)) return '글자';
    if (CHAT.test(text)) return '딴말';
    if (/[a-z]{3,}/i.test(text) && (text.match(/[a-z]/gi) || []).length > compact.length * .3) return '글자';
    const cnt = {}; words.forEach(w => { const b = w.replace(/(들)?(은|는|이|가|을|를|의|와|과)$/, ''); if (b.length > 1) cnt[b] = (cnt[b] || 0) + 1; }); if (Object.values(cnt).some(n => n >= 3)) return '반복';
    // 조사 없이 낱말만 늘어놓음
    let run = 0, best = 0; tk.slice(0, -1).forEach(t => { const bare = !t.josa && !t.link && !t.adv && !t.comma && (CSET.has(t.w) || CSET.has(t.w.replace(/들$/, ''))); run = bare ? run + 1 : 0; best = Math.max(best, run); }); if (best >= 3 || (best >= 2 && words.length <= 4 && !tk.some(t => /^(은|는|이|가)$/.test(t.josa)) && !/(생활|자연|사회|환경|문화) \S+$/.test(plain))) return '나열';
    if (!R.concepts.length && !tk.some(t => t.josa || t.link) && words.length >= 2 && !/(다|요)$/.test(body)) return '';
    if (words.length === 1 && compact.length > 8 && !R.concepts.length) return '글자';
    if (words.length >= 2 && !R.concepts.length && !tk.some(t => t.noun || t.link) && !IS_ADJ(plain) && !/(이다|한다|된다|는다|있다|없다|간다|온다)$/.test(plain)) return '글자';
    return '';
  }

  const SHOULD = /(야\s?(한다|된다|하겠다|함|지)$|야 (한다|된다)$|야만 한다$|(어|아|여|해|지켜|아껴)야(해|하죠|지)$|자$|합시다$|읍시다$|맙시다$|됩시다$|시다$|말자$|안 (된다|돼|되)$|좋겠다$|겠다$|겠습니다$|겠어요$|(는|은) (게|것이|편이) (좋|옳|바람직)(다|하다)$|바람직하다$|옳다$|옳지 않다$|(하세요|주세요|마세요|십시오|해라|하라|지 마)$)/;
  const QUESTION = /(\?|까|까요|니|나요|가요|는가|인가|은가|을까|일까|할까|될까|는지|걸까|까닭은|이유는|나|어요\?)\s*[?.!]*$/;
  const PAST = /(았|었|였|했|웠|렸|겼|쳤|졌|셨|갔|왔|났|봤|줬|섰|켰|뒀|됐|혔|꿨|렀|랐|썼|껐|팠|찼|췄|눴|샀|잤|탔|컸|폈|뗐|냈|뺐|깼|녔|꼈|쨌)(다|어요|습니다|지요|죠|음)$/;
  const ABSOLUTE = /(^|\s)(모든|항상|언제나|절대|절대로|반드시|무조건|전혀|누구나|100\s?%|늘|무엇이든|평생|영원히)(\s|$)/;
  const LEARN = /(알아본다|알아보기|알아보자|알아봅시다|조사한다|조사하기|조사해서|배운다|배우기|탐구한다|탐구하기|살펴본다|관찰한다|발표한다|비교한다|정리한다|실험한다|체험한다|토의한다|토론한다|만들어 본다|써 본다|그려 본다|견학한다|공부한다)$/;
  const LEARN_CAN = /(설명|비교|조사|분석|탐구|이해|구분|분류|발표|표현|찾아볼|말|관찰|실천|정리|평가|제시|계획|소개)(할|해 볼|해볼|)\s?수 있다$/;

  const BAND_MAX = { '저': 30, '중': 40, '고': 45, '교사': 50 };
  function judge(raw, band) {
    band = BAND_MAX[band] ? band : '중';
    const R = read(raw); const { text, body, plain, tk, concepts, nouns, unknown, subj } = R;
    const len = ns(body).length; const P = predicate(R); const pi = R.words.length - (P.phrase || '').split(' ').length;
    for (const k of ['links', 'howLinks', 'andLinks']) R[k] = R[k].filter(t => t.i < pi || (P.kind === 'act' && t.i < R.words.length - 1));
    // "보여 준다"처럼 붙어 다니는 끝말은 한 덩어리로 읽는다
    const nw = R.words.length; if (nw > 2 && P.phrase === R.last && /^(한다|된다)$/.test(R.last) && /게$/.test(R.words[nw - 2])) P.phrase = R.tail(2);
    if (P.kind === 'act' && P.phrase === R.last && nw > 2 && /^(준다|낸다|간다|온다|둔다|놓는다)\.?$/.test(R.last) && /[아어여려겨와워해쳐켜혀려내]$/.test(R.words[nw - 2])) { P.phrase = R.tail(2); for (const k of ['links', 'howLinks', 'andLinks']) R[k] = R[k].filter(t => t.i !== nw - 2); }
    const issues = [], strengths = [];
    const add = (kind, title, detail, fix, code) => issues.push({ kind, title, detail, fix, code });

    const isQuestion = /\?\s*$/.test(text) || /(까|까요|니|는가|은가|인가|는가요|은가요|인가요|걸까요|는지|은지|건지|까닭은|이유는)$/.test(body) || /(하|되|있|없|좋|오|가|사|살|보|쓰|자라|생기|변하|드|나|들)나요$/.test(body) || (/나요$/.test(body) && /(왜|어떻게|무엇|뭐|누가|어디|언제)/.test(body)) || /(궁금하다|궁금해요|궁금합니다|알고 싶다|알고 싶어요|모르겠다)$/.test(body);
    const isSentence = /(다|요|죠|니다)$/.test(body) || SHOULD.test(plain) || isQuestion;
    const isPast = PAST.test(body) && !/(해|아|어|여|져|워|려|켜|며) 왔(다|어요|습니다)$/.test(body) && !/(게|처럼|같이) 생겼(다|어요)$|닮았(다|어요)$/.test(body);
    const yi = R.words.findIndex(w => /(어|아|해|여|려|켜|워|와|겨|러)야$/.test(w)); const lone = yi > 0 && yi >= R.words.length - 6 && (!R.topic || R.topic.i > yi);
    const hasShould = SHOULD.test(plain) || SHOULD.test(body) || /(필요하다|중요하다|한다|옳다)고 (생각|본다|믿)/.test(plain) || lone;
    const isOpinion = (OPIN_RE.test(plain) && !(R.howLinks.length && /(즐겁|편리하|편하|행복하|건강하)다$/.test(plain))) || /(좋|나쁘|재밌|재미있|멋지|멋있|예쁘|훌륭하|최고라|최고이|즐겁)다?고 (생각한다|느낀다|본다)$/.test(plain) || (/(제일|가장) (좋은|멋진|재미있는|훌륭한|공정한|예쁜|아름다운|신나는|멋있는)/.test(plain) && /이다$/.test(plain)) || /(최고다|최고이다|짱이다|같다)$/.test(plain) || /(나쁜|좋은|위험한|재미있는|최고의|멋진|무서운|훌륭한) (것|일|거)이다$/.test(plain);
    let absM = (body + ' ').match(ABSOLUTE); if (absM && absM[2] === '모든' && body.split(' ').indexOf('모든') > 1) absM = null; const hasAbs = !!absM;
    const proper = PROPER.filter(p => p.length > 2 || !['가나', '인도'].includes(p) ? body.includes(p) : new RegExp('(^|\\s)' + p + '(는|의|에|에서|가|\\s)').test(body)).filter(p => !(p === '한국' && body.includes('대한민국')));
    const specific = uniq([...SPECIFIC.filter(p => body.includes(p)), ...(FAMILY.test(' ' + body + ' ') ? [body.match(FAMILY)?.[2]].filter(Boolean) : []), ...((body.match(/(^|\s)우리 (반|학교|동네|집|마을|고장|지역|모둠|엄마|아빠|가족|선생님|교실|나라)/) || []).slice(0, 1).map(x => x.trim()))]);
    const nm = tk.map(t => t.w.match(/^([가-힣]{2}이)(는|가|도|랑|네)$/)).find(m => m && !NOTNAME.test(m[1]) && !CONCEPTS.some(c => m[1].includes(c)) && !KIND.includes(m[1]) && /^(민|지|서|예|하|현|준|도|시|수|윤|은|채|유|태|동|재|영|성|승|정|주|진|혜|소|다|나|가|건|규|우|연|아|세|호|경|상)/.test(m[1])); if (nm) specific.push(nm[1]);
    const times = TIMEWORDS.filter(p => (body + ' ').includes(p)).map(x => x.trim());
    const hasNum = /\d/.test(body) || /(^|\s)(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무) ?(바퀴|봉지|개|명|마리|시간|그루|컵|권|장|층|살(?!이)|번째|학년)/.test(body) || /(두|세|네|다섯|여섯|열) 개(가|를|다)/.test(body);
    const latin = /[A-Z][a-z]+/.test(body);
    const firstPerson = /^(\S+ )?(나는|내가|저는|제가|나도|저도)\s/.test(body) || /^(나의|내|저의|제) \S+(은|는|이|가)\s/.test(body);
    const multi = /[.!?。]\s*\S/.test(text.replace(/[.!?。~\s]+$/, '')) || /\([^)]*다\.?\)/.test(text) || /다 (그래서|그리고|하지만|왜냐하면) /.test(text);
    const activity = !R.howLinks.some(t => t.link !== 'how') && ((LEARN.test(plain) && (/^(학생|우리|나|저|모둠|이 단원|이번)/.test(body) || !R.topic)) || (LEARN_CAN.test(plain) && (/^(학생|우리|나|저)/.test(body) || !R.topic)) || (!R.topic && (/(어|아|해|여|려|겨|와) 본다$/.test(plain) || (/[을를] (쓴다|그린다|심는다|읽는다|부른다|만든다|꾸민다|적는다|접는다)$/.test(plain) && !R.howLinks.length) || /(알|읽을|찾을|쓸|그릴|만들|셀|구할|풀) 수 있다$/.test(plain))) || (!R.topic && /(이해하고|이해하며|알고|익히고|기르고|배우고)? ?\S*(실천한다|기른다|익힌다|이해한다|깨닫는다|길러 본다|기를 수 있다|실천할 수 있다)$/.test(plain)) || (/^학생(들)?(은|이)/.test(body) && /수 있다$/.test(plain)) || /(에 대해|에 대하여) (알아|배|조사|공부|탐구)/.test(plain));
    const jk = text ? junk(R) : '';
    const isKind = KIND.includes(subj) || KIND.includes(subj.replace(/이$/, ''));
    const weakPred = ['weak', 'copula', 'compose'].includes(P.kind);
    const macroN = MACRO.filter(w => plain.includes(w)).length;
    const relLinks = R.howLinks.length + R.andLinks.length;
    const specN = proper.length + specific.length + times.length + (hasNum ? 1 : 0) + (latin ? 1 : 0) + (firstPerson ? 1 : 0);
    const genN = concepts.length + unknown.filter(u => !KIND.includes(u)).length;

    const odd0 = text && !jk ? oddPair(R) : null;
    let fatal = null, factWhy = '';
    if (!text) fatal = '빈 진술';
    else if (jk) fatal = '엉터리';
    else if (isQuestion) fatal = '질문';
    else if (!isSentence || len < 4) fatal = '주제';
    else if (multi) fatal = '여러 문장';
    else if (activity) fatal = '활동';
    else if (hasShould) fatal = '교훈';
    else {
      const vague = P.name === '있다' && /(여러|다양한|많은|갖가지)/.test(plain) && !specific.length && !proper.length && !isKind;
      const abstractIn = ABSTRACT.some(w => plain.includes(w));
      const outcomeV = OUTCOME.test(plain), nC0 = concepts.length, causative0 = /게 (한다|된다|해 준다|돕는다)$/.test(plain);
      if (proper.length && (isPast || weakPred || genN < 3 || P.kind === 'act' && !relLinks)) factWhy = '이름';
      else if (specN >= 2) factWhy = '이름';
      else if (odd0 || vague) factWhy = '';
      else if (specN >= 1 && isPast) factWhy = '이름';
      else if (specN >= 1 && genN < 2) factWhy = '이름';
      else if (specific.length && !relLinks && !outcomeV && !macroN) factWhy = '이름';
      else if (hasNum && (weakPred || !relLinks)) factWhy = '숫자';
      else if (isPast && genN < 2 && !/(사람들|인간|조상)(은|는|이) /.test(plain)) factWhy = '지난 일';
      else if (P.kind === 'copula' && !hasAbs && !isOpinion && (isKind || !abstractIn || /(수도|곤충|동물|식물|음식|색|나라|이름)이?다$/.test(plain))) factWhy = '이름표';
      else if ((P.kind === 'compose' || /(으로|로) (이루어져|만들어져|구성되어) 있다$/.test(plain)) && !macroN && !R.howLinks.length && !/(마음|사회|공동체|문화|경험|생각)/.test(plain)) factWhy = '이름표';
      else if (/(만든|이루어진|생긴) \S+(이다|다)$/.test(plain) && !abstractIn) factWhy = '이름표';
      else if (isKind && nC0 === 0 && !causative0) factWhy = '한 종류';
      else if (isKind && !relLinks && (!abstractIn || isOpinion)) factWhy = '한 종류';
      else if (isKind && !relLinks && !outcomeV && concepts.length < 2) factWhy = '한 종류';
      else if (P.name === '있다' && /에는?\s/.test(plain) && !abstractIn && !relLinks && concepts.length < 2 && unknown.length && !/(감각|기관|느낌|규칙)/.test(plain)) factWhy = '한 종류';
      else if (isPast && !relLinks && ((!abstractIn && !/(사람들|인간|생물|공동체|조상)/.test(subj)) || /^(우리|친구)/.test(body))) factWhy = '지난 일';
      else if (concepts.length === 0 && !hasAbs && !isOpinion && !outcomeV && nouns.length <= 3 && !/^우리(는|가) /.test(plain) && !/들(은|이) /.test(plain) && !(R.howLinks.length && /(서로|함께|같이|모두)/.test(plain))) factWhy = '한 종류';
      else if (concepts.length === 0 && !hasAbs && !isOpinion && nouns.length < 2 && !/^우리(는|가) /.test(plain) && !/들(은|이) /.test(plain) && !(R.howLinks.length && /(서로|함께|같이|모두)/.test(plain))) factWhy = '한 종류';
      else if (P.kind === 'act' && !relLinks && R.objs[0] && R.subjPhrase.split(' ').length <= 2 && /만든다|판다|한다/.test(R.last) && R.subjPhrase.split(' ').some(w => w === R.objs[0] || w.replace(/(은|는|이|가)$/, '') === R.objs[0])) factWhy = '같은 말';
      if (factWhy) fatal = '사실';
    }
    const odd = fatal ? null : odd0;

    const T0 = text.length > 24 ? text.slice(0, 22) + '…' : text;
    if (fatal === '질문') add('fatal', '질문은 중심아이디어가 아니에요', '물음표로 끝나는 문장은 탐구 질문이에요. 중심아이디어는 그 질문들에 대한 큰 답이에요.', '질문의 답을 "~한다."로 바꿔 써 보세요.');
    if (fatal === '주제') add('fatal', '낱말만 있으면 "주제"예요', `"${T0}"${JO(T0, '은', '는')} 단원 이름 같아요. 무엇이 어떻게 되는지, 무엇과 이어지는지 한 문장으로 써야 해요.`, `"${T0}"에서 무엇이 무엇을 바꾸는지 "~은 ~을 ~한다."로 써 보세요.`);
    if (fatal === '여러 문장') add('fatal', '중심아이디어는 한 문장이에요', '문장이 둘 이상이면 가장 중요한 큰 생각이 흐려져요. 중심아이디어는 딱 한 문장으로 써요.', '가장 큰 생각 하나만 남기고, 나머지는 궁금한 질문으로 따로 적어 보세요.');
    if (fatal === '활동') add('fatal', '수업 할 일을 적은 문장이에요', '"~을 알아본다·조사한다"는 수업 할 일이에요. 중심아이디어는 공부하고 나서 깨달은 큰 생각이에요.', '"이 공부를 하면 무엇을 알게 될까?" 생각해 보세요. 그 답을 "~은 ~을 ~한다."로 써요.');
    if (fatal === '교훈') add('fatal', "'~해야 한다'는 지키라는 말이에요", '중심아이디어는 지키라는 말이 아니에요. 세상이 어떻게 돌아가는지 설명하는 문장이에요.', '"왜 그렇게 해야 할까?"의 답을 문장으로 써 보세요.');
    if (fatal === '엉터리') add('fatal', { '글자': '무슨 말인지 읽을 수 없어요', '딴말': '재판과 상관없는 말이에요', '반복': '같은 말만 되풀이했어요', '나열': '낱말만 늘어놓았어요' }[jk], { '글자': '판사가 읽을 수 있는 우리말 문장으로 써 주세요.', '딴말': '단원에서 배운 큰 생각을 한 문장으로 써 주세요.', '반복': '한 낱말은 한 번이면 충분해요. 그 낱말이 무엇과 이어지는지 써 보세요.', '나열': '개념 낱말을 많이 넣는다고 중심아이디어가 되지 않아요. "은/는, 을/를"로 낱말 사이를 이어야 뜻이 생겨요.' }[jk], '"무엇은 무엇을 어떻게 한다."로 써 보세요.');
    if (fatal === '사실') add('fatal', '이건 "사실"이에요', { '이름': `${specific[0] || proper[0] || times[0] ? `"${specific[0] || proper[0] || times[0]}"처럼 ` : ''}정해진 사람·곳·때의 이야기는 거기서만 맞는 사실이에요.`, '숫자': '숫자가 들어간 문장은 보통 하나하나의 사실이에요.', '지난 일': '한 번 일어난 지난 일은 사실이에요.', '이름표': '"A는 B이다"처럼 이름이나 종류를 알려 주는 문장은 사실이에요.', '한 종류': `${subj ? `"${subj}" ` : ''}한 가지에만 맞는 이야기는 사실이에요.`, '같은 말': '주어와 뒷말이 같은 말이라 새로 알게 되는 것이 없어요.' }[factWhy] + ' 중심아이디어는 다른 때와 곳에도 맞아야 해요.', '이 사실에서 배울 수 있는 큰 생각을 찾아보세요. "이런 일은 왜 일어날까? 다른 곳에서도 그럴까?"');

    /* ---------- 여섯 부분 A~F (0~3) ---------- */
    const isAbs = ABSTRACT.some(w => plain.includes(w)); const keyConcepts = tagKeyConcepts(plain); const themes = tagThemes(plain);
    const isMacro = macroN >= 1;
    const nC = concepts.length, nU = unknown.length;
    const D = {};
    const reach = nC + Math.min(2, nU * .5);
    D.A = nC === 0 ? (nU >= 2 ? 1 : 0) : ((reach >= 2 || (reach >= 1.5 && R.howLinks.length)) && (isAbs || nC >= 2 || nU >= 1)) ? ((nC >= 3 && isMacro) ? 3 : 2) : 1;
    if (nC === 0 && nU >= 3 && OUTCOME.test(plain)) D.A = 2;
    // 아이들은 개념을 풀어서 쓴다: "이어진"은 연결, "뜨거워지면"은 열
    if (D.A === 1 && nC === 1 && R.howLinks.length && /(이어진|이어져|연결된|연결되어|뜨거|차가|따뜻|추워|더워)/.test(plain)) D.A = 2;
    if (D.A === 0 && /(서로|함께|같이) /.test(plain) && R.howLinks.length) D.A = 1;
    const mech = R.howLinks.length > 0 || R.means.length > 0 && /[을를]\s|게 /.test(plain);
    const linked = mech || R.andLinks.length > 0;
    const listing = P.kind === 'weak' && P.name === '있다' && (R.comma || /(와|과|나|이나)\s/.test(plain)) && !linked;
    const hasObj = R.objs.length > 0 || /(마다|에 따라) (\S+ )*다르게 /.test(plain) || /\S(는지|은지|았는지|었는지|한지|인지)(를)? /.test(plain) || tk.some(t => /^(에게|에|으로|로|과|와)$/.test(t.josa) && t.noun);
    if (fatal === '주제' || fatal === '엉터리') D.B = 0;
    else if (listing || isOpinion) D.B = 0;
    else if (P.name === '~되어 있다') D.B = R.howLinks.filter(t => !/져$/.test(t.w)).length ? 2 : 1;
    else if (P.kind === 'weak') D.B = (R.howLinks.length && !['중요하다', '필요하다', '좋다·다양하다', '영향을 준다', '관련이 있다'].includes(P.name) && !P.adj) || (P.adj && R.howLinks.some(t => /^(따라|수록)$|수록$|면$/.test(t.w)) && /다르다$/.test(plain)) ? 2 : 1;
    else if (P.kind === 'copula' || P.kind === 'compose') D.B = 1;
    else if (P.kind === 'change') D.B = R.howLinks.length ? 3 : (R.andLinks.length || R.means.length) ? 2 : 1;
    else if (P.kind === 'live') D.B = R.howLinks.length ? 3 : R.andLinks.length ? 2 : 1;
    else D.B = mech ? 3 : (hasObj || R.andLinks.length || OUTCOME.test(plain)) ? 2 : 1;
    const bare = P.kind === 'act' && !linked && !P.can && R.words.length <= 3 && !/게 |준다$/.test(plain); if (bare && D.B > 1) { D.B = 1; P.name = '그냥 한다'; }
    if (D.B === 3 && genN < 2) D.B = 2;
    const own = specific.length || proper.length || times.length || hasNum || latin || firstPerson;
    D.C = fatal === '사실' ? 0 : own || /^우리(는|가|의)?\s/.test(body) ? 1 : isPast ? 1 : (isMacro && D.A >= 2 ? 3 : 2);
    if (D.C === 1 && /^우리(는|가|의)?\s/.test(body) && !own) D.C = band === '고' || band === '교사' ? 1 : 2;

    // 수준
    const half = plain.slice(Math.floor(plain.length * .38));
    const outcome = OUTCOME.test(half); const causative = /(게 한다|게 된다|게 하며|게 하여|게 만든다|게 해 준다|게 돕는다)/.test(plain);
    const sigW = SIGNIF.some(w => half.includes(w));
    const nominal = /(는|은|한|진|긴|된|준|운|낸|간)\s(일|것|태도|선택|노력|경험|실천|과정|힘|방식|감정|가치|흔적|규칙|법|표현|소통|마음|습관|노래|교실|공간|한살이|시장|대화|작품|물건|기록|이야기|연결|역할|생물|탐험|자원|의사결정|결정|참여|이주|관점|전통|갈등|책임)(은|는|이|가)\s/.test(plain) || /\S+의 (\S+한 )?(선택|참여|노력|실천|결정|전통|이주|발전|변화|협력|한살이|역할)(은|는|이|가)\s/.test(plain);
    const depend = /에 따라 .*(달라진다|바뀐다|다르다)$|(느냐|는지)에 따라/.test(plain);
    // "그래서 세상이 달라진다"처럼 무엇이 어떻게 되는지 빠진 결론은 3수준으로 치지 않는다
    const hollow = /그래서( \S+){0,2} (달라진다|바뀐다|변한다|변화한다|좋아진다|나빠진다|발전한다)$/.test(plain) && !/그래서.*(따라|면서|통해|어 |아 |게 )/.test(plain);
    let level = 0;
    if (!fatal) {
      level = D.B >= 2 && D.A >= 2 ? 2 : 1;
      const caus = /(게 한다|게 하여|게 된다)/.test(half);
      if (level === 2 && !hollow && (genN >= 3 || (genN >= 2 && nominal)) && len >= 22 && P.kind !== 'weak') {
        const chain = /(고|며),? (\S+ )?\S+(은|는|이|가) \S/.test(plain);
        const deep = ((outcome || causative || depend || chain || (P.kind === 'change' && !/순환한다$/.test(plain))) && sigW) || (caus && genN >= 3 && (nominal || linked));
        const twoStep = R.links.length >= 1 || (nominal && (len >= 30 || caus || /(만들어|이어|지켜|키워|넓혀) (간다|낸다|준다)$|만든다$|이끈다$|형성한다$/.test(plain))) || /(고|며),? \S+ ?\S*(은|는|이|가)\s/.test(plain);
        if (deep && twoStep) level = 3;
      }
    }

    D.D = fatal ? (fatal === '질문' ? 1 : 0) : (D.B <= 1 && len <= (band === '저' ? 7 : 12)) ? 0 : D.B <= 1 ? (band === '저' && P.kind === 'live' ? 0 : 1) : (level >= 3 || /(관점|서로 다른|선택|갈등|해석|균형|저마다|사람마다|느냐에 따라)/.test(plain) ? 3 : 2);
    const joins = R.andLinks.filter(t => t.link === 'and').length, max = BAND_MAX[band];
    D.E = multi || fatal === '엉터리' ? 0 : ((joins >= 3) || (joins >= 2 && R.comma >= 2) || len > max + 18 || latin || /\(/.test(body) || (P.kind === 'copula' && genN >= 2)) ? 1 : (len <= max && D.B >= 2 && joins <= 1 ? 3 : 2);
    const evaluative = /(올바른|좋은|바람직한|훌륭한|나쁜)\s/.test(plain) && !/(살기|기분) 좋은/.test(plain);
    const qualifier = P.can || /(흔히|종종|대개|때로|대부분|자주|많은 경우)/.test(plain);
    D.F = (hasAbs || isOpinion) ? 1 : evaluative ? 2 : (qualifier && D.B >= 2) ? 3 : 2;
    if (fatal) for (const k of 'ABCDEF') D[k] = Math.min(D[k], fatal === '사실' || fatal === '주제' || fatal === '엉터리' ? 1 : D[k]);
    if (!fatal && level === 0) level = 1;

    const batu = fatal === '주제' || fatal === '질문' || fatal === '엉터리' ? { B: false, A: false, T: fatal !== '엉터리' && !isPast, U: false } : { B: !own && genN >= 2 && fatal !== '사실', A: isAbs || keyConcepts.length > 0, T: !isPast && !times.length && !/\d{3,4}\s?년/.test(body), U: !proper.length && !specific.length && !latin && !firstPerson && !hasShould && fatal !== '사실' };

    /* ---------- 고칠 점 ---------- */
    if (!fatal) {
      if (odd) add('warn', `"${odd[0]}"${JO(odd[0], '과', '와')} "${odd[1]}"${JO(odd[1], '이', '가')} 어떻게 이어지는지 모르겠어요`, '문장은 이어져 있지만 판사가 뜻을 떠올릴 수 없어요. 실제로 있는 일인가요?', '이 문장에 맞는 진짜 예를 하나 떠올려 보고, 그 예에 맞게 낱말을 바꿔 보세요.', 'odd');
      if (D.A < 2) add('warn', nC ? '중요한 낱말이 하나뿐이에요' : '중요한 낱말이 보이지 않아요', nC ? `지금은 "${concepts[0]}"만 보여요. 중요한 낱말 둘 이상을 이어 써야 큰 생각이 돼요.` : '"관계, 변화, 환경, 마음, 규칙"처럼 여러 곳에 쓰이는 낱말이 필요해요.', '"무엇이 무엇을 바꿀까? 무엇이 무엇에 따라 달라질까?"를 떠올려 보세요.', 'A');
      if (D.B < 2 && P.name) { const ph = P.phrase || P.name; add('warn', `'${ph}'${JO(ph, '은', '는')} 힘이 약한 말이에요`, P.kind === 'change' ? '무엇 때문에, 어떻게 바뀌는지가 안 보여요.' : P.kind === 'live' ? '어떻게 살아가는지가 안 보여요.' : P.name === '그냥 한다' ? '누가 무엇을 하는지만 있고, 어떻게·왜 하는지가 없어요.' : `이 말만으로는 어떻게, 왜 그런지 안 보여요.`, `이런 말로 바꿔 보세요: ${(VERB_SWAP[P.name] || VERB_SWAP['있다']).slice(0, 3).join(', ')}`, 'weak'); }
      else if (D.B >= 2 && P.kind === 'weak') { const ph = P.phrase || P.name; add('tip', `끝말 '${ph}'${JO(ph, '을', '를')} 더 힘 있게`, '앞부분에 "어떻게"가 잘 보여요. 끝말만 바꾸면 훨씬 단단해져요.', `이런 말은 어때요: ${(VERB_SWAP[P.name] || VERB_SWAP['있다']).slice(0, 3).join(', ')}`, 'weak'); }
      if (isOpinion) add('warn', '내 느낌이 섞였어요', '"좋다·나쁘다·재미있다"는 내 느낌이에요. 중심아이디어는 증거로 보여 줄 수 있는 설명이에요.', '느낌 대신 "무엇이 어떻게 되는지"를 써 보세요.', 'opinion');
      if (isPast) add('warn', '지나간 일처럼 들려요', '"~했다"는 옛날에 한 번 일어난 일 같아요. 중심아이디어는 언제나 통하도록 "~한다"로 써요.', '"~했다"를 "~한다"로 바꿔 보세요.', 'past');
      const sp0 = [...proper, ...specific, ...times][0]; if (sp0 || latin) add('warn', '정해진 이름·곳·때가 들어 있어요', `"${sp0 || '이름'}"${JO(sp0 || '이름', '이', '가')} 있으면 그 한 곳에만 맞는 말이 돼요.`, '이름 대신 "사람들", "공동체", "장소"처럼 넓은 낱말로 바꿔 보세요.', 'spec');
      if (hasNum) add('warn', '숫자가 들어 있어요', '숫자는 흔히 사실 하나를 나타내요.', '숫자를 빼고 그 숫자가 알려 주는 관계를 써 보세요.', 'num');
      if (firstPerson) add('warn', "'나'의 이야기로 썼어요", '나 한 사람의 이야기는 큰 생각이 아니에요.', '"나는"을 "사람들은"으로 바꿔 보세요.', 'me');
      if (hasAbs) add('warn', `'${absM[2]}'${JO(absM[2], '은', '는')} 조심!`, '안 맞는 경우가 하나라도 있으면 틀린 문장이 돼요.', `'${absM[2]}'${JO(absM[2], '을', '를')} 빼거나 "많은", "자주", "~할 수 있다"로 바꿔 보세요.`, 'abs');
      if (len > max + 18) add('warn', '너무 길어요', `지금 ${len}글자예요. 반 친구 모두가 외울 수 있게 짧게 써요.`, `꼭 필요한 개념만 남기고 ${max}글자 안팎으로 줄여 보세요.`, 'long'); else if (len > max + 8) add('tip', '조금 길어요', '반 친구 모두가 외울 수 있게 짧게 써요.', '없어도 뜻이 통하는 말을 하나 빼 보세요.', 'long');
      if (/요$/.test(body)) add('tip', '"~한다"로 끝내면 더 단단해요', '"~해요"도 괜찮지만, 중심아이디어는 보통 "~한다."로 써요.', `"${LANG.toPlain(R.words.slice(-1)[0] === R.last ? body.split(' ').pop() : body)}."로 바꿔 보세요.`, 'polite');

      if (D.A >= 2) strengths.push(`${concepts.length >= 2 ? `개념 ${Math.max(concepts.length, 2)}개(${concepts.slice(0, 4).join(', ')}${concepts.length > 4 ? ' 등' : ''})` : `"${nouns.slice(0, 3).join(', ')}"`}${concepts.length >= 2 ? '를' : JO(nouns[2] || nouns[1] || nouns[0] || '낱말', '을', '를')} 이어 썼어요.`);
      if (D.B >= 2 && P.kind !== 'weak') strengths.push(`힘 있는 말 "${P.phrase}"${JO_RO(P.phrase)} 끝맺었어요.`);
      const hl = [...R.howLinks, ...R.andLinks].find(t => !/^(때|후|뒤|다음)$/.test(t.w)); if (hl && D.B >= 2) strengths.push(`"${hl.w}"${JO(hl.w, '으로', '로').replace('으로', JO_RO(hl.w))} "어떻게·왜"를 이어 주었어요.`);
      if (level === 3) strengths.push('"그래서 무엇이 달라지는지"까지 담았어요.');
      if (D.C >= 2 && !isPast) strengths.push('다른 때와 다른 곳에도 통하는 문장이에요.');
    }

    /* ---------- 학년별 판결 ---------- */
    const ok = o => Object.entries(o).every(([k, v]) => D[k] >= v); const noZero = Object.values(D).every(v => v >= 1);
    const cap = !fatal && (isPast || hasAbs || firstPerson || isOpinion || !!odd || latin || (specific.length + proper.length + times.length) > 0 || hasNum);
    let vb = 'reject';
    if (!fatal) {
      if (band === '저') vb = ok({ A: 1, B: 1, C: 1, E: 2 }) && noZero ? (ok({ A: 2, B: 2, C: 2, D: 2, E: 2 }) && !P.adj ? 'master' : 'pass') : 'retrial';
      else if (band === '중') vb = ok({ A: 2, B: 2, C: 1, E: 2, F: 2 }) && noZero ? (level >= 3 && ok({ D: 2, F: 2 }) ? 'master' : 'pass') : 'retrial';
      else if (band === '고') vb = ok({ A: 2, B: 2, C: 2, E: 2, F: 2 }) && noZero ? (level >= 3 ? 'master' : 'pass') : 'retrial';
      else vb = ok({ A: 2, B: 2, C: 3, D: 2, E: 2, F: 2 }) && level >= 2 ? (level >= 3 && ok({ C: 3, D: 3 }) ? 'master' : 'pass') : 'retrial';
      if (cap && (vb === 'pass' || vb === 'master')) vb = 'retrial';
      if (vb === 'retrial') level = Math.min(level, cap ? 1 : 2);
      if (vb === 'retrial' && D.B <= 1) level = 1;
    }
    const DOMN = { A: '개념 낱말', B: '관계와 동사', C: '다른 곳에도 통하는지(BATU)', D: '궁금한 게 생기는지', E: '또렷하고 알맞은 길이', F: '지나치지 않고 딱 맞게' };
    const DOMDESC = { A: '한 가지 사실이 아니라 개념 낱말(변화, 관계, 공동체…)을 둘 이상 넣어요.', B: '개념끼리 "무엇이 무엇을 어떻게 하는지"가 힘 있는 동사로 드러나야 해요.', C: '다른 때, 다른 곳, 다른 사람에게도 맞는 문장이어야 해요.', D: '누구나 아는 뻔한 말이 아니라, 궁금한 게 생겨야 해요.', E: '한 가지 큰 생각을 학년에 맞는 길이와 말로 또렷하게 써야 해요.', F: '"모든·항상" 같은 지나친 말은 빼요. "좋은·올바른" 같은 느낌 말도 없이 딱 맞게 써요.' };
    const S = subj ? `"${subj}"${JO(subj, '은', '는')} ` : '';
    const NEXTQ = {
      A: ['무엇과 무엇의 관계일까?', '개념 낱말을 하나 더 넣어 두 개념의 관계로 써 보세요.'],
      B: [`${S}어떻게? 왜 그럴까?`, '"~을 통해", "~하면", "~하기 위해"로 어떻게·왜를 넣어요. 끝은 힘 있는 동사로 써요.'],
      C: ['다른 때, 다른 곳에서도 맞을까?', '이름·장소·때·"우리"를 빼고 누구에게나 통하는 낱말로 바꿔 보세요.'],
      D: ['이 문장으로 궁금한 게 세 가지 생기나요?', '너무 뻔한 말이면 "무엇이 무엇을 바꾸는지"를 더해 보세요. 궁금한 게 생겨요.'],
      E: ['한 가지 생각만 남긴다면?', '가장 큰 생각 하나만 남기고, 나머지는 궁금한 질문으로 따로 적어 보세요.'],
      F: ['안 맞는 경우가 떠오르나요?', '"모든·항상"은 "~할 수 있다", "자주"로 바꿔요. "좋은·올바른" 같은 느낌 말 대신 실제로 일어나는 일을 써요.']
    };
    let lowest = fatal ? null : Object.keys(D).sort((a, b) => D[a] - D[b] || 'BCAEDF'.indexOf(a) - 'BCAEDF'.indexOf(b))[0];
    if (!fatal && D.B <= 1) lowest = 'B'; else if (!fatal && D.A <= 1) lowest = 'A';
    if (!fatal && cap) lowest = hasAbs || isOpinion ? 'F' : odd ? 'B' : 'C';
    if (!fatal && (vb === 'pass' || vb === 'master')) issues.forEach(i => { if (i.kind === 'warn') i.kind = 'tip'; });
    if (!fatal && vb === 'retrial' && !issues.some(i => i.kind === 'warn')) add('warn', `'${DOMN[lowest]}' 부분을 다듬어 봐요`, DOMDESC[lowest], NEXTQ[lowest][1], lowest);
    if (vb === 'pass' && !issues.length) add('tip', '명판결까지 한 걸음!', '2수준까지 왔어요! 이제 이게 왜 중요한지, 무엇이 달라지는지 더해 보세요.', '"그래서 왜 중요할까?" 물어보세요. 우리 삶이나 미래가 어떻게 바뀌는지 넣어요.', 'next');

    const nextReject = { '질문': '이 질문의 답을 한 문장으로 말하면?', '교훈': '왜 그렇게 해야 할까? 그 까닭을 문장으로!', '주제': '이 낱말로 무엇이 어떻게 되는지 한 문장으로 말하면?', '활동': '이 공부를 하면 무엇을 알게 될까?', '여러 문장': '가장 큰 생각 하나만 남긴다면?', '빈 진술': '이 단원에서 깨달은 것을 한 문장으로 말하면?', '엉터리': '이 단원에서 깨달은 것을 한 문장으로 말하면?' };
    const top3 = { question: '다른 단원에도 통할까?', hint: '주제 낱말을 바꿔 넣어도 말이 되는지 시험해 보세요. 통한다면 진짜 큰 생각이에요.' };
    const up2 = { question: `그래서 무엇이 달라질까요?`, hint: '그러면 삶·공동체·미래·지구가 어떻게 달라지는지 더해 보세요.' };
    const nextStep = fatal ? { question: nextReject[fatal] || '이 사실에서 다른 곳에도 통하는 큰 생각은?', hint: '아래 보기 문장이 1수준 → 2수준으로 바뀌는 걸 보고 따라 써 보세요.' } : odd && vb === 'retrial' ? { question: '이 문장에 맞는 진짜 예를 하나 들 수 있나요?', hint: '예를 떠올릴 수 없으면 낱말을 바꿔 보세요. 예가 떠오르면 그 예에서 다시 출발해요.' } : vb === 'master' ? top3 : vb === 'pass' ? (D.B >= 2 && level < 3 ? up2 : { question: NEXTQ[lowest][0], hint: NEXTQ[lowest][1] }) : { question: NEXTQ[lowest][0], hint: NEXTQ[lowest][1] };

    const similar = nearestCase(plain, themes, keyConcepts);
    const gates = [
      { id: 'G1', name: '완결된 문장', st: fatal === '주제' || fatal === '엉터리' ? 'error' : 'pass' }, { id: 'G2', name: '질문이 아님', st: fatal === '질문' ? 'error' : 'pass' }, { id: 'G3', name: '한 문장', st: fatal === '여러 문장' ? 'error' : 'pass' },
      { id: 'G4', name: '한 가지 사실 아님', st: fatal === '사실' ? 'error' : (own || isPast) ? 'warn' : 'pass' }, { id: 'G5', name: '"~해야 한다" 지키라는 말 아님', st: fatal === '교훈' ? 'error' : 'pass' }, { id: 'G6', name: '수업 할 일이 아님', st: fatal === '활동' ? 'error' : 'pass' }, { id: 'G7', name: '뜻풀이·비유가 아님', st: P.kind === 'copula' ? 'warn' : 'pass' }
    ];
    const BN = { '저': '1·2학년', '중': '3·4학년', '고': '5·6학년', '교사': '교사(엄격)' }[band];
    const LVT = ['', '1수준 큰 생각', '2수준 큰 생각', '3수준 큰 생각'];
    const FN = { '빈 진술': '빈 문장', '교훈': '지키라는 말', '활동': '수업 할 일', '엉터리': '뜻을 알 수 없는 말' }[fatal] || fatal;
    const lowN = lowest ? DOMN[lowest].replace(/\(.*\)$/, '') : '';
    const reasonSummary = fatal ? `"${FN}"${JO_RO(FN)} 보여서 기각이에요.` : vb === 'master' ? `${BN} 기준 명판결! ${LVT[level]}${JO_RO(LVT[level])}, 이 학년의 명판결 기준을 다 맞췄어요.` : vb === 'pass' ? `${BN} 기준 합격이에요! 지금은 ${LVT[level]}이에요.` : odd ? `${BN} 기준 재심이에요. 판사가 뜻을 떠올릴 수 있는 예가 필요해요.` : `${BN} 기준 재심이에요. '${lowN}' 부분을 조금 더 채워야 해요.`;
    const checks = { sentence: isSentence && !isQuestion && !jk && len >= 6, notQuestion: !isQuestion, present: !isPast, noSpecific: !own, noShould: !hasShould, noAbsolute: !hasAbs, twoConcepts: D.A >= 2 && !jk, strongVerb: D.B >= 2 };
    const score = fatal ? Math.max(5, Math.min(30, concepts.length * 8 + 6)) : Math.min(99, { retrial: 38, pass: 68, master: 88 }[vb] + Object.values(D).reduce((a, b) => a + b, 0));

    const J = {
      band, domains: Object.keys(D).map(k => ({ k, name: DOMN[k], score: D[k] })), gates, lowest: vb === 'retrial' || (lowest && D[lowest] < 3) ? lowest : null, lowestName: lowest ? DOMN[lowest] : '', source: 'rule', text, verdict: vb, level, score, fatal, batu,
      judgeLine: pick(VERDICTS[vb].lines), reasonSummary, issues: issues.slice(0, 5), strengths: strengths.slice(0, 3), keyConcepts, themes, checks, concepts, subj,
      weakVerb: !fatal && D.B < 2 && P.name ? { name: P.name, phrase: P.phrase, swaps: VERB_SWAP[P.name] || [] } : null, nextStep, similar, spell: R.spell, fixedText: R.fixed, odd,
      improved: similar ? [1, 2, 3].filter(l => l > level).map(l => ({ level: l, text: similar['l' + l] })) : []
    };
    J.copyOf = copyOf(text); J.anatomy = anatomy(R, P, { absM, proper, specific, times, isPast, firstPerson, hasShould, fatal, D }); { const k = J.strengths.findIndex(x => /^개념 /.test(x)); if (k >= 0) { const ws = [...new Set(J.anatomy.map((a, i) => a.role === 'concept' ? (R.tk[i] && R.tk[i].base || a.w).replace(/[.,!?]/g, '') : '').filter(Boolean))]; if (ws.length > 1) J.strengths[k] = `중요한 낱말 ${ws.length}개(${ws.slice(0, 4).join(', ')}${ws.length > 4 ? ' 등' : ''})를 이어 썼어요.`; else J.strengths[k] = J.strengths[k].replace(/^개념/, '중요한 낱말'); } } J.rewrite = rewrites(R, P, J, { isPast, firstPerson, absM, specific, proper, D });
    return J;
  }

  /* ---------- 문장 해부: 학생 문장의 어절마다 하는 일 ---------- */
  function anatomy(R, P, F) {
    const orig = R.text.split(/\s+/); const fixedW = R.fixed.split(/\s+/); const same = orig.length === fixedW.length; const src = same ? orig : fixedW;
    const n = src.length; const pw = (P.phrase || '').split(' ').length;
    return src.map((w, i) => {
      const c = w.replace(/[^가-힣A-Za-z0-9ㄱ-ㅎㅏ-ㅣ]/g, ''); const t = R.tk[i] || {}; let role = '', why = '';
      if (F.absM && c === F.absM[2]) { role = 'bad'; why = '지나친 말'; }
      else if ([...F.proper, ...F.times].some(p => c.includes(p.trim())) || F.specific.some(s => s.split(' ').includes(c.replace(/(은|는|이|가|의|에|에서|을|를|들은|랑)$/, '')) || c === s) || /\d/.test(c) || (F.firstPerson && /^(나는|내가|나의|저는|제가|내|나도)$/.test(c))) { role = 'bad'; why = '정해진 것'; }
      else if (i >= n - pw || i === n - 1) { role = F.fatal === '교훈' || F.isPast || F.fatal === '질문' || F.fatal === '활동' ? 'bad' : F.D.B < 2 || P.kind === 'weak' ? 'weak' : 'verb'; why = role === 'bad' ? (F.isPast ? '지난 일' : F.fatal === '질문' ? '질문' : F.fatal === '활동' ? '할 일' : '지키라는 말') : role === 'weak' ? (P.name === '그냥 한다' ? '더 자세히' : '약한 말') : '힘 있는 말'; }
      else if (t.link) { role = 'how'; why = '어떻게·왜'; }
      else if (t.noun && (/^(으로|로|으로써|로써)$/.test(t.josa)) && R.means.includes(t)) { role = 'how'; why = '어떻게·왜'; }
      else if (t.noun && !LANG.NOT_NOUN.has(t.base) || R.concepts.includes(c)) { role = 'concept'; why = '개념'; }
      return { w, role, why };
    });
  }

  /* ---------- 내 문장으로 고치기: 학생 문장을 살려 빈칸이 있는 틀로 ---------- */
  function rewrites(R, P, J, F) {
    const out = []; const push = (label, text, why) => { if (text && text !== R.text && !out.some(o => o.text === text)) out.push({ label, text, why }); }; const dot = t => t.replace(/[.\s]*$/, '') + '.';
    let b = R.plain;
    if (J.fatal === '교훈') { const tp = LANG.shouldToTopic(R.plain) || LANG.shouldToTopic(R.body); if (tp) push('지키라는 말 → 설명하는 말', `${tp} [무엇]을 [어떻게] 만든다.`, '"왜 그래야 할까?"의 답을 빈칸에 넣어요.'); return out; }
    if (J.fatal === '질문') { const c = J.concepts.filter(x => x.length > 1); if (c.length) push('질문 → 큰 답', `${c[0]}${JO(c[0], '은', '는')} [무엇]을 통해 [무엇]을 [어떻게] 한다.`, '내 질문의 답을 빈칸에 넣어요.'); return out; }
    if (J.fatal === '주제') { const c = J.concepts.filter(x => x.length > 1); const a = c[0] || R.body.replace(/의?\s?(중요성|소중함|모습|원인과 결과|역할)$/, ''); if (a && a.length < 16) push('낱말 → 문장', `${a}${JO(a, '은', '는')} [무엇]을 [어떻게] 바꾼다.`, '"무엇이 무엇을 바꾸는지"를 넣어요.'); return out; }
    if (J.fatal === '활동') { const c = J.concepts.filter(x => x.length > 1 && x !== '학생'); if (c.length) push('할 일 → 깨달은 것', `${c[0]}${JO(c[0], '은', '는')} [어떻게] 하면서 [무엇]을 만든다.`, '공부하고 나서 알게 된 것을 넣어요.'); return out; }
    if (J.fatal === '사실') { const o = R.objs[0]; push('사실 → 큰 생각', `${/사람|아이|친구|나는|내가|우리|엄마|아빠/.test(b) || F.specific.length || F.proper.length ? '사람들은' : '생물은'} [왜·어떻게] ${o && J.concepts.some(c => o.includes(c)) ? o + JO(o, '을', '를') : '[무엇]을'} [어찌한다].`, '이 사실 말고 다른 곳에도 맞는 말로 바꿔요.'); return out; }
    if (J.fatal) return out;
    // 확실히 고칠 수 있는 것은 고쳐서 보여 준다
    let t = b, did = [];
    if (F.isPast) { const p = LANG.toPresent(R.body) || LANG.toPresent(t); if (p) { t = p; did.push('지금 말'); } t = t.replace(/^옛날(에)? /, ''); t = t.replace(/^옛사람/, '사람'); }
    if (F.absM) { t = (t + ' ').replace(/(^|\s)(모든|항상|언제나|절대|절대로|반드시|무조건|누구나|늘|영원히|평생)\s/g, '$1').trim(); t = t.replace(/^사람은/, '사람들은').replace(/^사람이/, '사람들이'); did.push('지나친 말 빼기'); }
    if (F.firstPerson) { t = t.replace(/^(나는|저는|나도)\s/, '사람들은 ').replace(/^(내가|제가)\s/, '사람들이 '); did.push('모두의 이야기'); }
    if (F.specific.length) { t = t.replace(/우리 (고장|지역|마을|동네|나라) (사람|친구|주민)들/, '$2들').replace(/우리 (반|학교) (친구|학생|아이)들/, '친구들').replace(/우리 (고장|지역|마을|동네)/, '마을').replace(/우리 (반|학교|교실)/, '학교').replace(/우리 (가족|집)/, '가족'); did.push('넓은 낱말'); }
    if (did.length && t !== b) push(did.join(' + '), dot(t), '이렇게만 바꿔도 다른 때와 곳에 통해요.');
    const base = t;
    if (F.D.B < 2) {
      const w = P.phrase || ''; const bw = base.split(' '), ti = bw.findIndex(x => /[가-힣](은|는|이|가)$/.test(x) && x.length > 1); const stemS = R.topic && ti >= 0 ? bw.slice(0, ti + 1).join(' ') : '사람들은'; const pre = base.endsWith(w) ? base.slice(0, base.length - w.length).trim() : '';
      if (P.name === '영향을 준다') { const m = base.match(/(\S+)에게? (\S+ )?영향/) || base.match(/(\S+)에 (\S+ )?(큰 |많은 )?영향/); const o = m && m[1]; push('약한 끝말 바꾸기', o ? dot(base.slice(0, base.indexOf(o)) + `${o}${JO(o, '을', '를')} [어떻게] 바꾼다`) : null, '"어떻게" 바꾸는지를 빈칸에 넣어요.'); }
      else if (P.kind === 'change') push('"어떻게·왜" 넣기', dot(`${pre || stemS} [무엇]에 따라 ${w}`), '무엇 때문에 바뀌는지 넣어요.');
      else if (P.kind === 'live') push('"어떻게·왜" 넣기', dot(`${pre || stemS} [무엇]을 [어떻게] 하며 ${w}`), '어떻게 살아가는지 넣어요.');
      else push('약한 끝말 바꾸기', dot(`${stemS} [무엇]을 [어떻게] ${['중요하다', '필요하다'].includes(P.name) ? '해 준다' : '한다'}`), `"${w}" 대신 무엇을 어떻게 하는지 넣어요.`);
    } else if (F.D.A < 2) push('개념 하나 더', dot(`${LANG.toGo(base) || base.replace(/다$/, '고')}, 그래서 [다른 개념]이 [어떻게] 달라진다`), '이어지는 개념을 하나 더 넣어요.');
    else if (J.level < 3) { const m = LANG.toGo(base); if (m && ns(m).length < 46) push('"그래서" 더하기', dot(`${m}, 그래서 [누구]의 [무엇]을 [어떻게] 만든다`), '"달라진다"로 끝내지 말고, 무엇이 어떻게 되는지 넣어요.'); }
    return out.slice(0, 2);
  }
  // 판례를 그대로 베꼈는지
  const BANKN = BANK.flatMap(c => ['l1', 'l2', 'l3'].map(k => [ns(c[k]).replace(/[.,]/g, ''), c]));
  function copyOf(t) { const z = ns(t || '').replace(/[.,!]/g, ''); if (z.length < 10) return null; const h = BANKN.find(([x]) => x === z || (Math.abs(x.length - z.length) <= 2 && (x.includes(z) || z.includes(x)))); return h ? h[1].topic : null; }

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
  function makeEvidence(rand, band) {
    const R = rand || Math.random;
    const own = BANK.filter(c => !band || c.grade === (band === '교사' ? '고' : band)); const pool = (own.length ? own : BANK).flatMap(c => [c.l2, c.l3].map(t => ({ t, c })));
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
      else if (kind === 'weak') { const w = t.split(' '); if (!/^(바꾼다|결정한다|이끈다)\.$/.test(w[w.length - 1]) || !/[을를]$/.test(w[w.length - 2])) continue; w[w.length - 2] = w[w.length - 2].replace(/[을를]$/, '에'); w[w.length - 1] = '영향을 준다.'; out = w.join(' '); const ww = out.split(' '); bad = [ww.length - 2, ww.length - 1]; why = "'영향을 준다'는 힘이 약한 말이에요. 어떻게 영향을 주는지가 안 보여요."; }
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
  return { judge, read, RUBRIC, BANK, TRAPS, KEY_CONCEPTS, THEMES, VERDICTS, VERB_SWAP, caseCheck, makeEvidence, ladderCheck, rankCases, sim };
})();
if (typeof module !== 'undefined') module.exports = CI;
