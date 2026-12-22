const path=process.argv[2], f=process.argv[3], verbose=process.argv[4]!=='q';
const CI=require(require('path').resolve(path));
const rows=require('fs').readFileSync(f,'utf8').trim().split('\n').map(l=>l.split('\t'));
let ok=0, rej=0, rejn=0, unfair=0; const by={};
for(const [b,e,k,t] of rows){const r=CI.judge(t,b); const good=e.split(',').includes(r.verdict); by[k]=by[k]||[0,0]; by[k][1]++; if(good){ok++;by[k][0]++} else if(verbose) console.log(`${b} 기대 ${e} → ${r.verdict}(${r.fatal||'L'+r.level}) [${k}] ${t} ${r.domains.map(d=>d.k+d.score).join('')}`);}
console.log(f, 'accuracy', ok+'/'+rows.length, (100*ok/rows.length).toFixed(1)+'%', JSON.stringify(by));
