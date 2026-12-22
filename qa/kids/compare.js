// 옛 엔진과 새 엔진 비교: node qa/kids/compare.js 파일.tsv
const fs=require('fs');const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>l.split('\t'));const O=['reject','retrial','pass','master'];
for(const p of ['./judge_v09.js','../../src/judge.js']){const CI=require(p);let ok=0,far=0,unfair=0,loose=0;for(const [b,e,k,t] of rows){const v=CI.judge(t,b).verdict,es=e.split(',');if(es.includes(v)){ok++;continue}const d=Math.min(...es.map(x=>Math.abs(O.indexOf(x)-O.indexOf(v))));if(d>=2)far++;const eo=es.some(x=>O.indexOf(x)>=2),vo=O.indexOf(v)>=2;if(eo&&!vo)unfair++;if(!eo&&vo)loose++}
console.log(p.includes('v09')?'v0.9':'v1.0',`맞음 ${ok}/${rows.length} (${(100*ok/rows.length).toFixed(1)}%) · 두 단계 이상 빗나감 ${far} · 억울한 불합격 ${unfair} · 잘못된 합격 ${loose}`)}
