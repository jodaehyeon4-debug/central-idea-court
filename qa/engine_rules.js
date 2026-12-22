// 검수에서 나온 판정 규칙 회귀 시험
const CI=require('../src/judge.js'); let bad=0; const ok=(c,m)=>{console.log(c?'OK':'FAIL',m); if(!c) bad++;};
const st=t=>CI.judge(t,'중').strengths.join(' ');
ok(!/동사 "선택은"/.test(st('선택은 사람들의 생활 모습에 차이를 낳는다.')),'조사 붙은 명사를 동사로 칭찬하지 않음');
ok(/힘 있는 말 "선택한다"/.test(st('사람들은 필요에 따라 자원을 선택한다.')),'활용된 서술어는 인정');
ok(/"보여 준다"/.test(st('옛사람들이 남긴 유물과 기록은 그 시대 사람들의 생활 모습을 보여 준다.')),'띄어 쓴 동사는 두 어절로 인용');
const c=CI.BANK.find(b=>b.grade==='저');
const lowPass=CI.ladderCheck(c,c.l1,'저'); ok(!lowPass.up,'사다리: 1수준은 성공 아님 (저학년 합격이어도)');
const up=CI.ladderCheck(c,c.l2,'저'); ok(up.up&&up.keep,'사다리: 같은 주제 2수준은 성공');
const off=CI.ladderCheck(c,'사람들은 기후에 맞추어 집과 옷을 바꾸며 환경에 적응한다.','저'); ok(!off.keep||c.related.some(w=>'사람들은 기후에 맞추어 집과 옷을 바꾸며 환경에 적응한다.'.includes(w)),'사다리: 무관한 주제는 주제 유지 아님');
const m=CI.judge('사람들 사이의 약속은 더 나은 내일을 만든다.','저'); ok(!m.issues.some(i=>i.title==='명판결까지 한 걸음!')||m.verdict!=='master','명판결에 "한 걸음" 문구 없음');
ok(!/여섯 영역이 모두/.test(m.reasonSummary),'명판결 요약 문구 정확');
const r=CI.judge('인간의 선택은 개인의 삶과 사회에 영향을 미친다.','고'); ok(r.issues.some(i=>i.title&&!/undefined|[★☆]/.test(i.title)),'고칠 점 제목에 별·빈 값 없음');
process.exit(bad?1:0);
