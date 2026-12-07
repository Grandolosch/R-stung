'use strict';
const Probe = (()=>{
 function roll(attrs,taw,mod,dice){
  const ones=dice.filter(x=>x===1).length,twenties=dice.filter(x=>x===20).length;
  if(twenties>=2)return {ok:false,tap:0,critical:twenties===3?'triple20':'double20'};
  if(ones>=2)return {ok:true,tap:Math.max(0,taw),critical:ones===3?'triple1':'double1'};
  const pool=taw-mod;
  const cost=dice.reduce((s,d,i)=>s+Math.max(0,d-attrs[i]),0);
  const ok=pool>=0?cost<=pool:dice.every((d,i)=>d<=attrs[i]+pool);
  return {ok,tap:ok?Math.max(1,Math.min(Math.max(1,taw),pool>=0?pool-cost:1)):0,critical:''};
 }
 function distribution(attrs,taw,mod){let ok=0,sum=0;const outcomes=[];for(let a=1;a<=20;a++)for(let b=1;b<=20;b++)for(let c=1;c<=20;c++){const r=roll(attrs,taw,mod,[a,b,c]);outcomes.push(r);if(r.ok){ok++;sum+=r.tap}}return {outcomes,chance:ok/8000,mean:sum/8000,conditional:ok?sum/ok:0};}
 function simulate(dist,target,repairBE,make,runs=2000,random=Math.random){
  const completed=[],trace=[];let failed=0,capped=0,risky=0;
  for(let run=0;run<runs;run++){let progress=0,misses=0;for(let n=1;n<=500;n++){
   const r=dist.outcomes[Math.floor(random()*8000)];let event=r.critical|| (r.ok?'gelungen':'misslungen');
   if(!r.ok)misses++;
   if(make&&misses>=2){failed++;if(run===0)trace.push({n,tap:0,progress,event:'Unbrauchbar: zweite misslungene Probe'});break;}
   if(r.critical==='triple1')progress=target;
   else if(!repairBE&&r.critical==='triple20')progress=0;
   else if(!repairBE&&r.critical==='double20')progress=Math.max(0,progress-(1+Math.floor(random()*6)+1+Math.floor(random()*6)));
   else if(r.ok)progress+=repairBE?1:r.tap;
   if(run===0&&trace.length<80)trace.push({n,tap:r.ok?r.tap:0,progress:Math.min(target,progress),event});
   if(progress>=target){completed.push(n);if(make&&misses)risky++;break;}
   if(n===500)capped++;
  }}
  completed.sort((a,b)=>a-b);return {completed:completed.length,failed,capped,risky,median:completed.length?completed[Math.floor(completed.length/2)]:null,p90:completed.length?completed[Math.min(completed.length-1,Math.floor(completed.length*.9))]:null,trace,runs};
 }
 return {roll,distribution,simulate};
})();
if(typeof module!=='undefined')module.exports=Probe;
