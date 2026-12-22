const CI=require('./src/judge.js');
const exp={fact:'reject',l1:'retrial',l2:'pass',l3:'master'};
let bad=0,n=0;
for(const c of CI.BANK) for(const k of ['fact','l1','l2','l3']){n++;const r=CI.judge(c[k],'중'); if(r.verdict!==exp[k]){bad++; console.log('XX',k,'→',r.verdict,'L'+r.level,JSON.stringify(Object.fromEntries(r.domains.map(d=>[d.k,d.score]))),'|',c[k])}}
for(const t of CI.TRAPS){n++;const r=CI.judge(t.text,'중');if(r.verdict!==t.verdict){bad++;console.log('XX trap',r.verdict,'|',t.text)}}
// 저학년: 저학년 판례의 l1은 BATU 통과면 합격, l2 이상은 명판결
const expLow={fact:['reject'],l1:['retrial','pass'],l2:['master'],l3:['master']};
let badL=0,nL=0;
for(const c of CI.BANK.filter(c=>c.grade==='저')) for(const k of ['fact','l1','l2','l3']){nL++;const r=CI.judge(c[k],'저'); if(!expLow[k].includes(r.verdict)){badL++; console.log('XX저',k,'→',r.verdict,JSON.stringify(Object.fromEntries(r.domains.map(d=>[d.k,d.score]))),'|',c[k])}}
console.log('중 기준 bad',bad,'/',n,' · 저 기준 bad',badL,'/',nL);
