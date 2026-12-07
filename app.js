const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n),ids=['armor','name','excellent','toschkril','size','regional','task','tools','quality','adjust','loss','tap'];
const numericFields={adjust:[-20,30,0],loss:[1,20,1],tap:[1,40,7]};
function bounded(value,min,max,fallback){const n=Number(value);return value!==''&&Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n))):fallback;}
function normalizeConfig(c){
 if(!c||typeof c!=='object'||Array.isArray(c)||!ARMORS.some(a=>String(a.id)===String(c.armor)))return null;
 const n={armor:String(c.armor),name:typeof c.name==='string'?c.name.slice(0,100):'',excellent:c.excellent===true,toschkril:c.toschkril===true};
 for(const [key,choices] of Object.entries({size:['0','1','2'],regional:['wds','ang'],task:['make','rs','be'],tools:['workshop','field','travel'],quality:['normal','high','exceptional','missing','improvised','none']})){n[key]=c[key]===undefined?choices[0]:String(c[key]);if(!choices.includes(n[key]))return null;}
 for(const [key,[min,max,fallback]] of Object.entries(numericFields)){if(c[key]===undefined||key==='loss'&&n.task==='make'){n[key]=String(fallback);continue;}const value=Number(c[key]);if(c[key]===''||!Number.isFinite(value)||!Number.isInteger(value)||value<min||value>max)return null;n[key]=String(value);}
 return n;
}
function config(){return Object.fromEntries(ids.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]));}
function calculate(base,c){
 const b=classify({...base,z:[...base.z]}),excellent=b.chain&&!/Ringmantel|Kettenteilen/.test(b.name)&&!!c.excellent;
 const steel=upgradeArmor(b,{toschkril:true}).modifications.includes('Toschkril'),toschkril=steel&&!!c.toschkril;
 const a=upgradeArmor(b,{excellent,toschkril});
 const exotic=/Hartholz|Mammuton/.test(b.name),woven=/Mattenrücken/.test(b.name),leather=/Leder|Iryan|Kröten|Streifenschurz|Hohe Stiefel|Pelzweste/.test(b.name),chain=b.chain&&!/Ringmantel|Kettenteilen/.test(b.name),metal=(b.metal||/Gestechrüstung|Gladiator|Amazonen|Brustschalen|Beintaschen/.test(b.name))&&!leather;
 const mixed=/Gladiator|Amazonen|Kettenteilen/.test(b.name);
 if(c.regional==='ang'&&excellent)a.weight*=.9;
 if(c.regional==='ang'&&toschkril&&/Kettenhemd/.test(b.name)){a.priceFactor=excellent?15:10;a.price=b.price===null?null:b.price*a.priceFactor;}
 const loss=bounded(c.loss,1,20,1),tap=bounded(c.tap,1,40,7),size=bounded(c.size,0,2,0),adjust=bounded(c.adjust,-20,30,0),make=c.task==='make',repairBE=c.task==='be',factor=excellent?14:7;
 const target=repairBE?loss:Math.round((make?a.rs:loss)*factor);
 const ze=repairBE?2:exotic||woven?null:make?(excellent?24:chain?16:metal?8:6):chain?8:metal?6:3;
 const mod=(make?(excellent?5:0)+(toschkril?7:0)+(exotic?7:0)+size:Math.round(a.rs)+(repairBE?0:excellent?5:0))+adjust+({high:-3,exceptional:-7,missing:3,improvised:7}[c.quality]||0);
 const probes=repairBE?loss:Math.ceil(target/tap);
 const skill=exotic?'Holzbearbeitung'+(/Mammuton/.test(b.name)?' + Lederarbeiten':''):woven?'Webkunst + Holzbearbeitung (Meisterentscheid)':mixed?'Grobschmied + '+(/Kettenteilen/.test(b.name)?'Schneidern':'Lederarbeiten')+' (Meisterentscheid)':chain?'Grobschmied (Drahtzieher/Sarwirker)':metal?'Grobschmied (Plättner)':leather?'Lederarbeiten':'Schneidern';
 let warning='';
 if(c.tools!=='workshop'&&(excellent||b.kind==='complete'))warning='Für diese Fertigung ist eine gut ausgestattete Werkstatt erforderlich.';
 else if(c.tools==='travel'&&(metal&&!chain||leather&&!/Lederhose|Lederweste/.test(b.name)))warning='Plattenteile und Hartleder benötigen mindestens eine Feldschmiede; die genaue Bauweise entscheidet der Meister.';
 else if(c.tools==='travel'&&chain)warning='Unterwegs nur einfaches Kettengewebe mit bereits vorhandenen Ringen; Ringherstellung benötigt eine Werkstatt.';
 if(exotic)warning+=' Exotisches Material erforderlich.'+(repairBE?'':' ZE je Probe für diese Bauweise vom Meister festlegen.');
 if(woven)warning+=' Mattenrücken: Bast-/Schilfmatten auf Holzrahmen (Arsenal 100); Talentaufteilung'+(repairBE?'':' und Zeit')+' mit dem Meister festlegen.';
 if(mixed)warning+=' Gemischte Bauweise (Arsenal 101/105–106): Talentaufteilung ist Meisterentscheid. Die Zeitplanung verwendet '+(metal?'die Metallkategorie':'die Stoffkategorie')+'.';
 return {a,excellent,steel,toschkril,target,ze,mod,probes,skill,warning,repairBE};
}
function render(){
 const c=config(),b=ARMORS.find(a=>String(a.id)===c.armor);
 if(!b){$('title').textContent='Kein Werkstück ausgewählt';$('subtitle').textContent='Bitte eine passende Rüstung suchen oder wählen.';['rs','be','weight','price'].forEach(id=>$(id).textContent='—');$('zones').replaceChildren();$('plan').replaceChildren();$('formula').textContent='';$('priceNote').textContent='';$('warning').textContent='Ohne ausgewähltes Werkstück wird kein Fertigungsplan berechnet.';['save','share','print','export','excellent','toschkril'].forEach(id=>$(id).disabled=true);return;}
 const valid=!!normalizeConfig(c);['save','share','print','export'].forEach(id=>$(id).disabled=!valid);
 let r=calculate(b,c);$('excellent').disabled=!(classify({...b}).chain&&!/Ringmantel|Kettenteilen/.test(b.name));$('toschkril').disabled=!r.steel;
 if($('excellent').disabled)$('excellent').checked=false;if($('toschkril').disabled)$('toschkril').checked=false;
 r=calculate(b,config());const {a}=r;
 $('title').textContent=c.name.trim()||b.name.replace(/\*|\s*\(Z\)/g,'');$('subtitle').textContent=[b.name,...a.modifications].join(' · ');
 ['rs','be','weight'].forEach(id=>$(id).textContent=fmt(a[id]));
 $('zones').replaceChildren(...['Kopf','Brust','Rücken','Bauch','Linker Arm','Rechter Arm','Linkes Bein','Rechtes Bein'].map((name,i)=>{const div=document.createElement('div');const n=document.createElement('span'),v=document.createElement('strong');n.textContent=name;v.textContent=a.z[i];div.append(n,v);return div}));
 const pl=b.priceLabel||'',p=b.price??Number(pl.replace('ab ','').replace(',','.'));
 $('price').textContent=Number.isFinite(p)&&p>0?(pl.startsWith('ab ')?'ab ':'')+fmt(p*a.priceFactor)+' ST':pl;
 $('priceNote').textContent='Preisfaktor ×'+a.priceFactor+'. Rohmaterialkosten: keine pauschale Rüstungsformel belegt.';
 $('eligible').textContent='Verfügbare Optionen hängen von der Bauweise ab. Maßarbeit ist im Listenpreis enthalten.';
 $('loss').disabled=c.task==='make';
 if(!valid){$('plan').replaceChildren();$('formula').textContent='';$('warning').textContent='Bitte ganze Zahlen im zulässigen Bereich eintragen: TaP* 1–40, Reparaturschaden 1–20, Zusatzmodifikator −20 bis +30.';return;}
 const total=r.ze===null?null:r.probes*r.ze;
 const entries=[['Talent',r.skill],['Mindest-TaW','Keine allgemeine Vorgabe'],['Probenmodifikator',(r.mod>=0?'+':'')+r.mod],['Benötigte '+(r.repairBE?'Erfolge':'TaP*'),fmt(r.target)],['ZE pro Probe',r.ze===null?'Meisterentscheid':fmt(r.ze)+' ZE'],['Geplante Proben',fmt(r.probes)],['Arbeitszeit',total===null?'Meisterentscheid':fmt(total)+' ZE / '+fmt(total*2)+' Stunden'],['Arbeitstage (8 h)',total===null?'Meisterentscheid':fmt(total/4)],['Berufsgeheimnis','Bei Sondermaterial mit Meister klären']];
 $('plan').replaceChildren(...entries.map(([k,v])=>{const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;d.append(dt,dd);return d}));
 $('warning').textContent=c.quality==='none'?'Ohne Werkzeug ist keine Probe erlaubt.':r.warning||'Geeignete Werkzeuge vorausgesetzt. Fehlschläge und Materialbeschaffung sind in der Zeitplanung nicht enthalten.';
 $('formula').textContent=r.repairBE?'Eine gelungene Probe senkt BE um 1; jede Probe dauert 2 ZE.':(c.task==='make'?'gRS '+fmt(a.rs):'Fehlender RS '+c.loss)+' × '+(r.excellent?14:7)+' = '+r.target+' TaP* (gerundet). '+r.probes+' Proben bei angenommenen '+c.tap+' TaP* je Probe. Werkstückwerte sind ungerundete Zonenwerte; Sternvorteile bereits berücksichtigt.';
}
function populate(query=''){const old=$('armor').value;const list=ARMORS.filter(a=>a.name.toLowerCase().includes(query.trim().toLowerCase()));$('armor').replaceChildren(...list.map(a=>new Option(a.name,String(a.id))));if(list.some(a=>String(a.id)===old))$('armor').value=old;else if(!query){const initial=ARMORS.find(a=>/Kettenhemd, ½/.test(a.name));if(initial)$('armor').value=initial.id}$('status').textContent=list.length?'':'Keine passende Rüstung gefunden.';render();}
function apply(c){const clean=normalizeConfig(c);if(!clean){$('status').textContent='Der Entwurf enthält ungültige Angaben.';return false;}$('search').value='';populate();for(const id of ids){if($(id).type==='checkbox')$(id).checked=clean[id];else $(id).value=clean[id];}render();if(typeof heroAuto==='function')heroAuto();if(typeof cooperationRender==='function')cooperationRender();return true;}
let saved=[];try{const items=JSON.parse(localStorage.getItem('armor-forge')||'[]');if(Array.isArray(items))saved=items.map(normalizeConfig).filter(Boolean).slice(-100)}catch{}
function savedRender(){$('saved').replaceChildren(...saved.map((c,i)=>{const d=document.createElement('div');d.className='saved-card';const open=document.createElement('button'),del=document.createElement('button');open.textContent=c.name||ARMORS.find(a=>String(a.id)===String(c.armor))?.name||'Entwurf';open.onclick=()=>apply(c);del.textContent='Löschen';del.onclick=()=>{saved.splice(i,1);persist();savedRender()};d.append(open,del);return d}));if(!saved.length)$('saved').textContent='Noch keine Entwürfe gespeichert.'}
function persist(){try{localStorage.setItem('armor-forge',JSON.stringify(saved));return true}catch{$('status').textContent='Browserspeicher nicht verfügbar. Bitte JSON exportieren.';return false}}
populate();if(location.hash.startsWith('#entwurf=')){try{apply(JSON.parse(decodeURIComponent(location.hash.slice(9))))}catch{$('status').textContent='Der Entwurfslink konnte nicht gelesen werden.'}}savedRender();
ids.forEach(id=>{ $(id).addEventListener('input',render);if($(id).tagName==='SELECT')$(id).addEventListener('change',render); });$('search').addEventListener('input',e=>populate(e.target.value));$('search').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='Enter'){$('armor').focus();e.preventDefault()}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('search').focus()}});
 $('save').onclick=()=>{const c=normalizeConfig(config());if(!c)return;saved.push(c);saved=saved.slice(-100);if(persist())$('status').textContent='Entwurf gespeichert.';savedRender()};
 $('share').onclick=async()=>{const link=location.href.split('#')[0]+'#entwurf='+encodeURIComponent(JSON.stringify(config()));history.replaceState(null,'',link);try{await navigator.clipboard.writeText(link);$('status').textContent='Entwurfslink kopiert.'}catch{$('status').textContent='Entwurf ist in der Adresszeile gespeichert. URL zum Teilen kopieren.'}};
function printView(mode){document.body.classList.add(mode);try{window.print()}finally{document.body.classList.remove(mode)}}
 $('print').onclick=()=>printView('print-forge');$('export').onclick=()=>{const blob=new Blob([JSON.stringify(config(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ruestungsentwurf.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
if(typeof module!=='undefined')module.exports={calculate};
