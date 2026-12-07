/* DSA 4.1 Zonenmodell. Keine Abhängigkeiten, identisch in Browser und Test. */
function classify(a){
 const n=a.name;
 a.kind=/kpl|Gestechrüstung/.test(n)?'complete':/Wattierte Kappe/.test(n)?'cap':/Kettenhaube|Gesichtsschutz/.test(n)?'hood':/Kettenkragen|Löwenmähne|Bart/.test(n)?'neck':/helm|Morion|Schaller|Sturmhaube|Baburiner/.test(n)?'helmet':/Wattiertes Unterzeug|Unterzeug mit/.test(n)?'under':/Gambeson/.test(n)?'gambeson':/Kleidung|Anaurak|Lederhose|Lederweste|Pelzweste|Stiefel|Fellumh/.test(n)?'clothes':/Brustplatte|Brustschalen|Gladiatorenschulter/.test(n)?'partial':/Armschienen|Plattenarme/.test(n)?'arms':/Beinschienen|Kettenbeinlinge|Panzerbein/.test(n)?'legs':/handschuhe/.test(n)?'hands':/Panzerschuh/.test(n)?'feet':/Plattenschultern/.test(n)?'shoulders':/Streifenschurz|Beintaschen/.test(n)?'skirt':'torso';
 a.chain=/Ketten|Ringel|Ringmantel|Spiegel|Löwenmähne/.test(n);
 a.metal=['helmet','hood','neck','hands','feet','shoulders'].includes(a.kind)&&!/Lederhelm/.test(n)||/Stahl|Bronze|Platten|Panzerbein|Platte|Kürass|Lamellar|harnisch|Brigantina|Eisenmantel|Schuppen/.test(n)&&!/Lederharnisch|Hartholz/.test(n)||a.chain;
 a.needUnder=a.kind==='torso'&&(a.chain||/Schuppen|Platte/.test(n));
 a.needCap=a.kind==='helmet'&&/Morion|Schaller|Sturmhaube|Tellerhelm|Topfhelm|Stechhelm/.test(n)||a.kind==='hood';
 return a;
}
function compatibility(a,b){
 const no=reason=>({ok:false,reason:'Ausgeschlossen: '+reason}),yes=reason=>({ok:true,reason:'Passend: '+reason});
 if((a.baseId??a.id)===(b.baseId??b.id))return no('dasselbe Teil bzw. zwei Ausführungen desselben Teils.');
 if(a.kind==='complete'||b.kind==='complete')return no('Komplettrüstungen werden nicht ergänzt (WdS 134).');
 if(a.kind===b.kind){
  if(a.kind==='partial'&&((/Brustplatte/.test(a.name)&&/Gladiator/.test(b.name))||(/Brustplatte/.test(b.name)&&/Gladiator/.test(a.name))))return yes('Brustplatte mit Gladiatorenschulter; männliche Ausführung (Arsenal 106).');
  return no('gleicher Ausrüstungsplatz; keine zweite Lage dieser Art.');
 }
 if(a.chain&&b.chain&&!['under','hood','neck'].includes(a.kind)&&!['under','hood','neck'].includes(b.kind)){
  // Different disjoint chain pieces remain possible; overlaps checked below.
 }
 if(a.kind==='under'&&/Kettenteilen/.test(a.name)&&b.chain||b.kind==='under'&&/Kettenteilen/.test(b.name)&&a.chain)return no('zwei überlappende Kettenlagen werden vorsichtshalber ausgeschlossen (Arsenal 9).');
 let x=a,y=b;
 const pair=(k,l)=>{if(a.kind===k&&b.kind===l){x=a;y=b;return true}if(b.kind===k&&a.kind===l){x=b;y=a;return true}return false};
 if(pair('cap','helmet'))return /Lederhelm|Drachenhelm|Baburiner/.test(y.name)?no('dieser Helm wird als bereits gefüttert behandelt (Arsenal 102/106).'):yes('Kappe polstert den ungefütterten Helm.');
 if(pair('hood','helmet'))return /Topfhelm|Tellerhelm|Lederhelm, verstärkt/.test(y.name)?yes('zulässige Helm-Kettenhauben-Kombination; verstärkter Lederhelm muss größer gefertigt sein (WdS 134).'):no('Kettenhaube nur mit Topfhelm, Tellerhelm oder größerem verstärktem Lederhelm (WdS 134).');
 if(pair('neck','hood'))return no('überlappender Halsschutz (WdS 134).');
 if(pair('gambeson','torso'))return /Bronzeharnisch|Kürass|Kettenhemd|Kettenmantel|Kettenweste|Schuppenpanzer|Leichte Platte/.test(y.name)?yes('Torso entsprechend größer gefertigt; Gambeson-Kombination (WdS 134).'):no('diese Gambeson-Kombination ist im vorsichtigen Modell nicht freigegeben.');
 if(pair('under','gambeson'))return no('doppelte Polsterlage im vorsichtigen Modell.');
 if(pair('clothes','under')||pair('clothes','gambeson'))return no('nur eine schützende textile Grundlage im vorsichtigen Modell. Dünne Kleidung ohne RS bleibt möglich.');
 if(pair('clothes','torso'))return no('zusätzlicher Schutz aus dicker Kleidung neben Torsoharnisch wird im vorsichtigen Modell nicht angerechnet.');
 if(pair('partial','torso')){
  if(/Gladiator/.test(x.name)&&/Garether/.test(y.name))return no('Gladiatorenschulter mit Garether Platte (WdS 134).');
  if(/Brustschalen/.test(x.name))return no('Brustschalen mit weiterem Torsoschutz (Arsenal 105).');
  return yes('zugelassene Torso-Teilrüstung; Brustplatte bzw. Gladiatorenschulter (WdS 134).');
 }
 if(pair('partial','arms')||pair('partial','hands')||pair('partial','shoulders')){if(/Gladiator/.test(x.name))return no('Gladiatorenschulter schützt bereits den linken Arm bis zur Hand (Arsenal 106).');}
 if(pair('torso','arms')||pair('torso','shoulders')){if(x.z[4]>0||x.z[5]>0)return no('Arm-/Schulterschutz überlappt mit dem Torsoharnisch; vorsichtige Auslegung von WdS 134.');}
 if(pair('torso','legs')||pair('torso','skirt')){if(x.z[6]>0||x.z[7]>0)return no('Bein-/Schurzschutz überlappt mit dem Torsoharnisch; vorsichtige Auslegung von WdS 134.');}
 if(pair('torso','hands')&&/Kettenhemd, lang|Kettenmantel/.test(x.name))return yes('Ausführung ohne integrierte Handschuhe vorausgesetzt (Arsenal 103).');
 if(pair('arms','shoulders'))return /Plattenarme/.test(x.name)?yes('Aufeinander abgestimmtes Plattenzeug aus Plattenarmen und Plattenschultern (Arsenal 108).'):no('Armschienen und Schultern werden ohne belegte passende Bauform vorsichtig ausgeschlossen.');
 if(pair('legs','skirt'))return no('zusätzlicher Beinschutz überlappt mit Schurz/Beintaschen im vorsichtigen Modell.');
 return yes('getrennte Schutzteile bzw. vorgesehene Polsterung; keine erfasste Überdeckung.');
}
function upgradeArmor(original,c){
 const a=classify({...original,z:[...original.z]}),mods=[];
 const excellentEligible=(a.chain&&!/Ringmantel|Kettenteilen/.test(a.name));
 const steelEligible=(a.metal||/Gestechrüstung/.test(a.name))&&!/Bronze|Amazonen|Gladiator|Brustplatte \(Leder\)|Lederhelm|Kettenteilen|Drachenhelm/.test(a.name);
 let factor=1;
 if(c.excellent&&excellentEligible){
  // Additional star: torso -1; supplementary pieces use half gRS.
  // A supplementary piece already marked with a star is already at half gRS.
  a.be=['torso','complete'].includes(a.kind)?Math.max(0,a.be-1):Math.min(a.be,a.rs/2);
  factor=5;mods.push('Hervorragende Kette');
 }
 if(c.toschkril&&steelEligible){
  const weights=[2,4,4,4,1,1,2,2];
  a.z=a.z.map(v=>v>0?v+1:0);
  a.rs=a.z.reduce((sum,v,i)=>sum+v*weights[i],0)/20;
  // WdS 188: extra protection without additional BE; preserve current gBE.
  factor=c.excellent&&excellentEligible?13:8;
  mods.push('Toschkril');
 }
 a.price=a.price===null?null:a.price*factor;
 a.modifications=mods;a.priceFactor=factor;
 return a;
}
function isMetalFree(a){
 // Explicit exceptions from WdZ 32 / WdS 135. Reinforced leather helmets
 // may contain metal; mixed pieces are excluded conservatively.
 return /^(Anaurak|Dicke Kleidung|Fellumh|Lederhose|Lederweste|Pelzweste|Hohe Stiefel|Gambeson|Mattenrücken|Tuchrüstung|Wattierte Kappe|Wattiertes Unterzeug|Armschienen, Leder|Beinschienen, Leder|Brustplatte \(Leder\)|Iryanrüstung|Lederharnisch|Mammutonpanzer|Marask\.)/.test(a.name)||/^Lederhelm \(Z\)/.test(a.name);
}
function evaluate(chosen,c){
 const z=Array(8).fill(0);let rs=0,be=0,weight=0,price=0,unknown=false;
 for(const a of chosen){a.z.forEach((v,i)=>z[i]+=v);rs+=a.rs;be+=a.be;weight+=a.weight;price+=a.price||0;unknown ||= a.price===null;}
 const reduction=c.rg===3?2:c.rg===2?1:c.rg===1&&chosen.some(a=>(a.baseId??a.id)===c.rgmain)?1:0;
 const armorbe=Math.max(0,Math.floor(be+0.50000001)-reduction),load=c.load+weight/2;
 const loadbe=Math.max(0,Math.ceil((load-c.capacity)/(c.capacity*(c.harshLoad ? 0.25 : 0.5))-1e-9));
 const totalbe=armorbe+loadbe;
 let valid=totalbe<=c.maxbe&&z.every((v,i)=>v>=c.min[i])&&(!c.budget||(!unknown&&price<=c.budget));
 if(c.padding){const under=chosen.some(a=>a.kind==='under'||a.kind==='gambeson'),cap=chosen.some(a=>a.kind==='cap');if(chosen.some(a=>a.needUnder)&&!under)valid=false;if(chosen.some(a=>a.needCap)&&!cap)valid=false;}
 if(c.required.some(id=>!chosen.some(a=>(a.baseId??a.id)===id)))valid=false;
 if(c.metalFree&&chosen.some(a=>!isMetalFree(a)))valid=false;
 return {valid,ids:chosen.map(a=>a.baseId??a.id),parts:chosen.map(a=>({...a,z:[...a.z]})),z,sumRS:z.reduce((s,v)=>s+v,0),rs,be,weight,price,unknown,reduction,armorbe,load,loadbe,totalbe};
}
function solve(data,c,emit){
 const variantMode=!!c.availabilityMode;
 if(variantMode){
  data=data.flatMap(original=>{
   const e=c.availabilityMode==='all'||(c.excellentIds||[]).includes(original.id),t=c.availabilityMode==='all'||(c.toschkrilIds||[]).includes(original.id),variants=[],seen=new Set();
   for(const excellent of [false,...(e?[true]:[])])for(const toschkril of [false,...(t?[true]:[])]){
    const a=upgradeArmor(original,{excellent,toschkril}),key=JSON.stringify([a.z,a.be,a.price]);if(seen.has(key))continue;seen.add(key);a.baseId=original.id;a.id=original.id*4+(excellent?1:0)+(toschkril?2:0);variants.push(a);
   }return variants;
  });
 }else data=data.map(a=>upgradeArmor(a,c));
 const start=Date.now();let nodes=0,best=null,timed=false,nextReport=start+300;
 const candidates=data.filter(a=>c.allow.includes(a.baseId??a.id)&&(c.unknown||a.price!==null)&&(!c.budget||a.price!==null)&&(!c.metalFree||isMetalFree(a)));
 const required=variantMode?[]:c.required.map(id=>data.find(a=>a.id===id));
 if(variantMode&&c.required.some(id=>!candidates.some(a=>a.baseId===id))){emit({done:true,error:'Ein Pflichtteil ist nicht verfügbar.',best:null,config:c});return;}
 for(let i=0;i<required.length;i++)for(let j=i+1;j<required.length;j++)if(!compatibility(required[i],required[j]).ok){emit({done:true,error:'Pflichtteile sind unvereinbar: '+required[i].name+' / '+required[j].name,best:null,config:c});return;}
 if(required.some(a=>!candidates.includes(a))){emit({done:true,error:'Ein Pflichtteil ist wegen unbekanntem Preis oder Budget nicht verfügbar.',best:null,config:c});return;}
 const conflict=new Map(candidates.map(a=>[a.id,new Set(candidates.filter(b=>!compatibility(a,b).ok).map(b=>b.id))]));
 const sorted=candidates.filter(a=>(variantMode||!c.required.includes(a.id))&&required.every(r=>!conflict.get(r.id).has(a.id))).sort((a,b)=>b.rs/(b.be+.1)-a.rs/(a.be+.1));
 const maxReduction=c.rg===3?2:c.rg?1:0;
 const score=b=>c.objective==='sum'?b.sumRS-(c.ignoreBack?b.z[2]:0):b.rs-(c.ignoreBack?b.z[2]*4/20:0);
 const itemScore=a=>c.objective==='sum'?a.z.reduce((s,v)=>s+v,0)-(c.ignoreBack?a.z[2]:0):a.rs-(c.ignoreBack?a.z[2]*4/20:0);
 function better(b){return !best||score(b)>score(best)+1e-8||Math.abs(score(b)-score(best))<1e-8&&(b.totalbe<best.totalbe||b.totalbe===best.totalbe&&(b.weight<best.weight-1e-8||Math.abs(b.weight-best.weight)<1e-8&&b.price<best.price));}
 function dfs(chosen,left,rs,be,weight,price){
  nodes++;if(nodes%2048===0){const now=Date.now();if(now-start>c.seconds*1000){timed=true;return}if(now>nextReport){emit({done:false,complete:false,best,nodes,elapsed:(now-start)/1000,config:c});nextReport=now+300;}}
  const load=c.load+weight/2,loadbe=Math.max(0,Math.ceil((load-c.capacity)/(c.capacity*(c.harshLoad ? 0.25 : 0.5))-1e-9));
  if(Math.max(0,Math.floor(be+.50000001)-maxReduction)+loadbe>c.maxbe||c.budget&&price>c.budget)return;
  const b=evaluate(chosen,c);if(b.valid&&better(b))best=b;
  if(c.required.some(id=>!chosen.some(a=>(a.baseId??a.id)===id)&&!left.some(a=>(a.baseId??a.id)===id)))return;
  // Clique cover: at most one candidate from every pairwise-conflicting group.
  const groups=[];
  for(const a of left){let g=groups.find(g=>g.every(x=>conflict.get(a.id).has(x.id)));if(g)g.push(a);else groups.push([a]);}
  const bound=score(b)+groups.reduce((s,g)=>s+Math.max(...g.map(itemScore)),0);
  if(best&&bound<score(best)-1e-8)return;
  if(c.min.some((v,i)=>b.z[i]+left.reduce((s,a)=>s+a.z[i],0)<v))return;
  for(let i=0;i<left.length&&!timed;i++){const a=left[i];dfs([...chosen,a],left.slice(i+1).filter(b=>!conflict.get(a.id).has(b.id)),rs+a.rs,be+a.be,weight+a.weight,price+(a.price||0));}
 }
 const initial=evaluate(required,c);dfs(required,sorted,initial.rs,initial.be,initial.weight,initial.price);
 emit({done:true,complete:!timed,best,nodes,elapsed:(Date.now()-start)/1000,config:c});
}
const RULES=`<p><strong>DSA 4.1, Zonensystem:</strong> gRS und gBE der Teile werden addiert; erst die Summe wird kaufmännisch gerundet. Bereits eingerechnete Sternchen werden nicht erneut abgezogen. RG I/II senkt Rüstungs-BE um 1, RG III um 2; Last-BE bleibt davon unberührt. RG-Voraussetzungen und Ausbildungszeiten müssen außerhalb des Programms erfüllt sein.</p><p><strong>Last:</strong> Pflichtlast + halbes Rüstungsgewicht. Je angefangene 50 % über der Tragkraft entsteht +1 BE; bei aktivierter Wüsten-/Dschungeloption je 25 %. Tragkraft ist mit KK vorbelegt und überschreibbar. Quelle: WdS S. 143, Zonenwerte S. 109–110, Kombinationen S. 132/134, Preise Arsenal S. 100–108.</p><p><strong>Vorsichtiges Kombinationsmodell:</strong> Nur ein Torsoharnisch, ein fester Helm und eine schützende textile Grundlage. Komplettrüstungen werden nicht ergänzt. Ausdrücklich erlaubte Ausnahmen sind Gambeson mit bestimmten Torsoharnischen, Brustplatte, Gladiatorenschulter sowie Kettenhaube mit bestimmten Helmen. RG I ist an den ausgewählten Hauptteil gebunden. Getrennte Handschuhe und Schuhe können möglich sein.</p><p><strong>Modellannahmen:</strong> Zonenwerte zeigen keine exakte anatomische Überdeckung. Darum werden zusätzliche Arm-/Schulter- oder Beinpanzer über entsprechend schützenden Torsoharnischen konservativ ausgeschlossen; Armschienen plus separate Schultern und Beinschienen plus Schurz ebenfalls. Plattenarme mit Plattenschultern sind als abgestimmtes Plattenzeug erlaubt (Arsenal 108). Lange Kettenrüstung wird bei zusätzlichen Handschuhen ohne integrierten Handschutz vorausgesetzt (Arsenal 103). Das kann regeltechnisch mögliche Kombinationen ausschließen. Eine zulässige Lösung ist deshalb nur innerhalb dieses offengelegten Modells optimal. Ungünstige Kombinationen mit BE-Zuschlag werden nicht durchsucht. Größer zugeschnittene Stücke für Gambeson/Kettenhaube gelten als passend. Keine Dopplung von Torso-Teilrüstungen außer Brustplatte plus männlicher Gladiatorenschulter.</p><p><strong>Polsterung:</strong> Ketten-/Schuppenrüstung und Plattenharnische verlangen bei aktivierter Option Unterzeug oder Gambeson; ungefütterte Metallhelme und Kettenhauben eine Kappe. Unterzeug und Kappe zählen im Zonensystem mit ihren Werten. Gefütterte Leder-, Drachen- und Baburiner Helme bekommen keine zusätzliche Kappe. Das abschaltbare Polsterungsmodell muss mit eurem Meister abgestimmt werden.</p><p><strong>Besondere Ausführungen:</strong> Hervorragende Kette wird auf Kettenstücke, Löwenmähne, Ringel- und Spiegelpanzer angewendet, nicht auf Ringmantel oder Unterzeug mit Kettenteilen. Hauptteile: gBE −1 (mindestens 0); Ergänzungsteile: halber gRS als gBE. Bereits mit Stern markierte Ergänzungsteile werden nicht nochmals halbiert. Preis ×5. Toschkril: +1 RS in jeder bereits geschützten Zone, gBE unverändert; nur geeignete Stahlteile, keine Bronze-, Leder- oder Gladiatorenrüstung; auch kein Unterzeug mit Kettenteilen oder Drachenhelm, deren Metallanteile nicht zonengenau erfasst sind. Baburiner Hut und Brustschalen werden hierbei als Stahl-Ausführung angenommen. WdS 188 nennt RS +1 in jeder Zone; hier wird das als jede vom Stück geschützte Zone ausgelegt, damit z.B. ein Helm keine Beine schützt. Die Aussage „keine zusätzliche BE“ wird direkt umgesetzt; ein zusätzlicher Stern wird nicht nochmals abgezogen. Preis ×8; zusammen mit hervorragender Kette ×13 nach der Fußnote zur Addition der Preisfaktoren. Gewicht unverändert; die 10-%-Gewichtsreduktion aus Angroschs Kinder wird nicht verwendet. Im Modus „Alles verfügbar“ sucht das Programm alle geeigneten Standard- und Spezialausführungen durch. Im individuellen Modus werden Verbesserungen pro Teil freigegeben. Standard bleibt verfügbar; pro Teil kann nur eine Ausführung getragen werden. Die Suche kann Standard und Spezialausführung verschiedener Teile frei mischen. Quellen: WdS 134, 184, 188.</p><p><strong>„Optimal“:</strong> Wahlweise höchster ungerundeter gewichteter gRS oder höchste ungewichtete Summe der acht Zonen-RS; bei Gleichstand weniger Gesamt-BE, dann geringeres Gewicht, dann niedrigeren bekannten Preis. Mindest-Zonen-RS wirkt als harte Nebenbedingung. Ein Suchzeitlimit liefert eventuell nur eine beste bisher gefundene Lösung; der Status benennt dies ausdrücklich. Ohne Budget sind Tabellenpreise nur Vergleichswerte; Mindestpreise werden als Untergrenzen benutzt. Individuelle Maßanfertigungen, Magie, Verfügbarkeit nach Region, Hitze und Rassengrößen sind nicht modelliert.</p>`;
if(typeof module!=='undefined')module.exports={classify,compatibility,upgradeArmor,isMetalFree,evaluate,solve};
