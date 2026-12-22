const CI=require('../src/judge.js');
const bands=['저','중','고','교사'];
const V=new Set(['reject','retrial','pass','master']);
const inputs=['','   ','.','?','!!!','a','물','Water changes state.','<img src=x onerror=alert(1)>','"따옴표" \'작은\' & <b>태그</b>',
 '😀 이모지만 😀','1234567890','가'.repeat(500),'인간은 '.repeat(60)+'변한다.','사람들은\n줄바꿈으로\n쓴다.','\t탭 문자\t',
 '우리는 왜 배울까요','물은 상태가 변한다','물은 상태가 변한다.','생물은 환경에 적응한다.','모든 것은 항상 변한다.',
 '조선은 1392년에 세워졌다.','쓰레기를 줄여야 한다.','학생은 문화유산을 조사할 수 있다.','A. B. C.','(괄호만)','변화','변화, 관계, 책임',
 '사람들은 서로 다른 관점을 나누며 공동체의 규칙을 만들어 간다.','null','undefined','__proto__','constructor','toString'];
let bad=0,n=0;
for(const t of inputs) for(const b of [...bands,undefined,'xx']){ n++;
 try{ const r=CI.judge(t,b);
  const errs=[];
  if(!V.has(r.verdict)) errs.push('verdict '+r.verdict);
  if(!Array.isArray(r.domains)||r.domains.length!==6) errs.push('domains');
  else for(const d of r.domains) if(!(d.score>=0&&d.score<=3&&Number.isInteger(d.score))) errs.push('score '+d.k+d.score);
  if(!Array.isArray(r.gates)||r.gates.length!==7) errs.push('gates');
  if(typeof r.reasonSummary!=='string'||!r.reasonSummary) errs.push('reason');
  if(!r.nextStep||!r.nextStep.question) errs.push('nextStep');
  if(!r.judgeLine) errs.push('judgeLine');
  if(r.verdict!=='reject'&&!r.fatal&&!(r.level>=1&&r.level<=3)) errs.push('level '+r.level);
  if(r.fatal&&r.verdict!=='reject') errs.push('fatal but '+r.verdict);
  if(!/undefined/.test(t)&&/undefined|NaN|\[object/.test(JSON.stringify([r.reasonSummary,r.nextStep,r.issues,r.judgeLine]))) errs.push('undefined text');
  if(errs.length){bad++;console.log('XX',JSON.stringify(t).slice(0,40),b,errs.join(','))}
 }catch(e){bad++;console.log('THROW',JSON.stringify(t).slice(0,40),b,e.message)}}
// ladder/case/evidence helpers
try{ for(let i=0;i<200;i++){const ev=CI.makeEvidence(); if(!ev||!ev.words||ev.bad==null&&ev.answer==null) {bad++;console.log('ev',JSON.stringify(ev).slice(0,80));break;} } }catch(e){bad++;console.log('makeEvidence THROW',e.message)}
try{ for(const c of CI.BANK){ CI.caseCheck('물은 상태가 변한다.',c); CI.ladderCheck(c,c.l2,'중'); } }catch(e){bad++;console.log('case/ladder THROW',e.message)}
// monotonic sanity: master at 저 should be at least pass at 중? (report only)
console.log('fuzz bad',bad,'/',n);
process.exit(bad?1:0);
