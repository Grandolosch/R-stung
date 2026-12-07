const held=document.getElementById('held');
const heroScene=document.createElement('div');heroScene.className='hero-scene';
const story=document.createElement('div');story.className='hero-story';story.innerHTML='<p class="eyebrow">04 · DIE HAND HINTER DEM HAMMER</p><div class="hero-emblem" aria-hidden="true">⚒</div><h2>Dein Können.<br>Dein Meisterstück.</h2><p>Trag deine Heldenwerte ein und finde heraus, wie sicher dein nächstes Werk gelingt.</p><ol><li>Eigenschaften & Talente eintragen</li><li>Werkzeug in der Werkstatt wählen</li><li>Fertigung simulieren</li></ol><a href="#schmiede">Zurück an die Werkbank ↑</a>';
document.getElementById('sammlung').before(heroScene);heroScene.append(held,story);
const phaseLinks=[...document.querySelectorAll('.phase-path a')];
const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible)return;for(const a of phaseLinks){if(a.getAttribute('href')==='#'+visible.target.id)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');}},{rootMargin:'-80px 0px -45% 0px',threshold:[0,.1,.3]});
for(const a of phaseLinks){const el=document.querySelector(a.getAttribute('href'));if(el)observer.observe(el);a.addEventListener('click',()=>{phaseLinks.forEach(l=>l.removeAttribute('aria-current'));a.setAttribute('aria-current','step');});}

const shortcuts=document.createElement('div');shortcuts.className='hero-shortcuts';shortcuts.innerHTML='<a href="#zusammenarbeit">Zuarbeit & Zeit lassen ↓</a><a href="#sammlung">Zum Archiv ↓</a>';story.append(shortcuts);
