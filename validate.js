const CI=require('./src/judge.js');
const ex=[
 ['천체의 움직임은 시간을 만들고 시간은 인간의 삶을 조절한다.','고',['master']],
 ['조선 사회는 제도개혁을 통해 시장경제를 발달시켰다.','고',['reject']],
 ['인간의 선택은 개인의 삶과 사회에 영향을 미친다.','고',['retrial']],
 ['각 나라에는 특별한 상징, 문화, 전통이 있다.','저',['retrial']],
 ['인간은 자연 속에서 살아간다.','저',['retrial']],
 ['사람 사이의 약속은 더 나은 내일을 만든다.','저',['master','pass']],
 ['우리는 왜 학교에 갈까?','중',['reject']],
 ['쓰레기를 줄여야 한다.','중',['reject']],
 ['학생은 우리 고장의 문화유산을 조사할 수 있다.','중',['reject']],
 ['생물은 환경에 적응하며 살아간다. 환경이 바뀌면 생물도 바뀐다.','중',['reject']],
 ['모든 사람은 항상 규칙을 지킨다.','중',['retrial']],
 ['사람들은 필요한 것을 얻기 위해 자원을 선택하고, 그 선택은 공동체의 삶을 바꿀 수 있다.','고',['master','pass']],
];
let bad=0;
for(const [t,b,e] of ex){const r=CI.judge(t,b);const ok=e.includes(r.verdict);if(!ok)bad++;
 console.log(ok?'OK':'XX',b,r.verdict,'L'+r.level,r.domains.map(d=>d.k+d.score).join(' '),r.lowest||'-','|',t)}
console.log('예시 불일치',bad,'/',ex.length);
if(!require('fs').existsSync('validation/gwangju_poi.tsv'))process.exit(0); // 다른 학교 공개 자료라 저장소에는 넣지 않음
const fs=require('fs');const rows=fs.readFileSync('validation/gwangju_poi.tsv','utf8').trim().split('\n').slice(1).map(l=>l.split('\t'));
const cnt={};for(const r of rows){const g=+r[1]||5;const band=g<=2?'저':g<=4?'중':'고';const j=CI.judge(r[3],band);cnt[band+j.verdict]=(cnt[band+j.verdict]||0)+1}
console.log('광주 72문장 분포',cnt);
