const all=s=>[...document.querySelectorAll(s)];
const videos=all('video'), panels=all('.rate'),key=document.querySelector('.markers');
function closeMenus(except){
 if(except!==key)key.open=false;
 for(const p of panels)if(p!==except){
  p.firstElementChild.setAttribute('aria-expanded','false');
  p.lastElementChild.inert=true;
 }
}
document.addEventListener('click',e=>closeMenus(e.target.closest('.rate,.markers')));
document.addEventListener('focusin',e=>closeMenus(e.target.closest('.rate,.markers')));
document.addEventListener('keydown',e=>{
 const menu=e.target.closest('.options');
 if(menu&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
  e.preventDefault();
  const options=[...menu.children],i=options.indexOf(e.target);
  options[e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowUp'?-1:1)+options.length)%options.length].focus({preventScroll:true});
 }
 if(e.key==='Escape'){document.querySelector('.rate [aria-expanded=true],.markers[open] summary')?.focus();closeMenus()}
});
for(const p of panels){
 const [toggle,menu]=p.children,v=p.closest('.clip').querySelector('video');
 menu.id='speed-'+panels.indexOf(p);toggle.setAttribute('aria-controls',menu.id);
 toggle.onclick=()=>{
  const show=menu.inert;menu.inert=!show;toggle.setAttribute('aria-expanded',show);
  if(show)menu.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 function sync(){
  toggle.textContent=v.playbackRate+'×';
  toggle.setAttribute('aria-label','Playback speed '+toggle.textContent+', '+v.getAttribute('aria-label'));
  for(const b of menu.children)b.setAttribute('aria-pressed',Number(b.dataset.rate)===v.playbackRate);
 }
 for(const b of menu.children)b.onclick=()=>{v.defaultPlaybackRate=v.playbackRate=Number(b.dataset.rate);sync();closeMenus();toggle.focus({preventScroll:true})};
 v.defaultPlaybackRate=v.playbackRate=.5;v.onratechange=sync;sync();
 v.onplay=()=>{videos.forEach(other=>{if(other!==v)other.pause()});closeMenus()};
}
const links=all('.page-nav a'),chapters=links.map(a=>document.querySelector(a.hash));
const [replays,tech,movement,summary]=chapters,nav=links[0].parentElement;
const make=(tag,cls='')=>{const n=document.createElement(tag);n.className=cls;return n};
const label=(tag,text,cls='')=>{const n=make(tag,cls);n.textContent=text;return n};
const phases=all('main>article'),phaseLinks=all('#movement-requirements .legend a');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
while(movement.nextElementSibling&&movement.nextElementSibling!==summary)movement.append(movement.nextElementSibling);
const criteria=movement.querySelector('.criteria-box');
criteria.querySelector('summary').textContent='How to read the exercise categories';
criteria.querySelector('summary').after(movement.querySelector(':scope>p'),movement.querySelectorAll(':scope>.legend')[1],movement.querySelector(':scope>.note'));
phases.at(-1).after(criteria);
movement.querySelector('.legend').classList.add('phase-list');
movement.querySelector('.phase-list').replaceChildren(...phaseLinks);
phaseLinks.forEach((a,i)=>{
 const pic=phases[i].querySelector('img').cloneNode();pic.alt='';
 const name=a.textContent.split('·').at(-1).trim();
 a.replaceChildren(pic,label('span',name));
 a.setAttribute('aria-label','Phase '+(i+1)+' · '+name);
});
const phaseNav=make('div','phase-steps');
const prevPhase=make('a'),nextPhase=make('a');
phaseNav.append(prevPhase,nextPhase);criteria.before(phaseNav);
function disclosure(title,...content){
 const box=make('details','context');box.append(label('summary',title),...content);return box;
}
const evidence=tech.querySelector('h3:last-of-type');
const description=evidence.nextElementSibling;
evidence.replaceWith(disclosure(evidence.textContent,description));
tech.querySelector('.frame-review summary').textContent='Frame review · all five attacks';
tech.querySelector('.frame-review .note')?.remove();
all('.attack-frames').forEach(box=>box.querySelector('input').setAttribute('aria-label',box.querySelector('summary').textContent.slice(0,2)+' selected frame'));
const gallery=all('#technique figure'),modal=make('dialog','zoom');
modal.setAttribute('aria-label','Technique frames');
modal.innerHTML='<button class="dismiss" aria-label="Close frame viewer">×</button><img alt=""><div><button aria-label="Previous image">←</button><span aria-live="polite"></span><button aria-label="Next image">→</button></div>';
document.body.append(modal);
let frame=0;
function present(n){
 frame=(n+gallery.length)%gallery.length;
 const pic=gallery[frame].querySelector('img'),photo=modal.querySelector('img');
 photo.src=pic.src;photo.alt=pic.alt;
 modal.querySelector('span').textContent=(frame+1)+' / '+gallery.length+' · '+pic.alt;
}
gallery.forEach((fig,i)=>{
 const img=fig.querySelector('img'),button=make('button','preview');
 button.setAttribute('aria-label','Enlarge '+img.alt);
 img.replaceWith(button);button.append(img);
 fig.querySelector('small').textContent=fig.querySelector('small').textContent.split(' · ').slice(0,2).join(' · ');
 button.onclick=()=>{present(i);modal.showModal()};
});
const [dismiss,back,forward]=modal.querySelectorAll('button');
dismiss.onclick=()=>modal.close();back.onclick=()=>present(frame-1);forward.onclick=()=>present(frame+1);
modal.onkeydown=e=>{if(e.key==='ArrowLeft')back.click();if(e.key==='ArrowRight')forward.click()};
modal.onclick=e=>{if(e.target===modal)modal.close()};
let x;
modal.ontouchstart=e=>x=e.touches[0].clientX;
modal.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>55)present(frame-Math.sign(dx))};
const takeaways=all('#what-we-learned .exercise');
const lead=summary.querySelector('p'),statement=lead.querySelector('strong');
summary.querySelector('h2').after(statement);statement.className='thesis';
summary.append(disclosure('Anatomy and study limits',lead,summary.querySelector('.note')));
takeaways.forEach((card,i)=>{
 const n=Number(card.dataset.phase)-1,phase=phases[n];if(!phase)return;
 const pic=phase.querySelector('img').cloneNode();
 const link=label('a',i===5?'Explore exercises ↗':phase.querySelector('h2').textContent+' ↗');
 link.href='#'+phase.id;
 pic.alt='';const copy=make('div');copy.append(...card.children,link);card.append(pic,copy);
});
function fitBackground(){document.body.style.setProperty("--half-page",document.documentElement.clientWidth/2+"px")}
fitBackground();new ResizeObserver(fitBackground).observe(document.documentElement);
const marker=make('i','tab-marker');nav.prepend(marker);
const titles=[];
chapters.forEach((chapter,i)=>{
 chapter.classList.add('panel');
 const title=chapter.querySelector('h2');titles.push(title);
 title.className='chapter-title';title.tabIndex=-1;
 const text=label('span',title.textContent,'chapter-name');
 title.replaceChildren(text);
 chapter.setAttribute('aria-label',links[i].textContent);
 const line=make('div','chapter-line');
 line.setAttribute('aria-hidden','true');
 const count=label('span','0'+(i+1)+' / 0'+chapters.length,'chapter-counter');
 const pulse=make('span','stroke-sequence');
 for(let j=0;j<16;j++){
  const stroke=make('i');
  if(j>=i*4&&j<i*4+4)stroke.className='lit';
  pulse.append(stroke);
 }
 line.append(count,make('span','hairline'),pulse);
 chapter.prepend(line);
});
let current=-1,phaseIndex=0;
function moveMarker(){
 const a=links[current];if(!a)return;
 marker.style.width=a.offsetWidth+'px';marker.style.height=a.offsetHeight+'px';
 marker.style.transform='translate('+a.offsetLeft+'px,0)';
}
new ResizeObserver(moveMarker).observe(nav);
document.fonts.ready.then(moveMarker);
const progress=make('span','reading-progress');
progress.setAttribute('aria-hidden','true');nav.append(progress);
function selectPhase(index){
 phaseIndex=index;
 phaseLinks.forEach((a,k)=>{
  phases[k].hidden=k!==index;
  if(k===index)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
 });
 [prevPhase,nextPhase].forEach((a,k)=>{
  const item=phaseLinks[index+(k?1:-1)];
  a.hidden=!item;
  if(item){a.href=item.hash;a.textContent=k?item.textContent+' →':'← '+item.textContent}
 });
}
function remember(){
 try{
  const prefix='vbl:'+document.querySelector('main').dataset.athlete;
  localStorage.setItem(prefix,current===2?phaseLinks[phaseIndex].hash:links[current].hash);
 }catch{}
}
function phaseFromUrl(){return phaseLinks.findIndex(a=>a.hash===location.hash)}
selectPhase(Math.max(0,phaseFromUrl()));
let pending=false;
function track(){
 pending=false;
 const offset=getComputedStyle(nav).position==='fixed'?0:nav.offsetHeight;
 const rects=chapters.map(c=>c.getBoundingClientRect());
 const boundary=offset+Math.min(180,(innerHeight-offset)*.3);
 let index=0;
 rects.forEach((r,k)=>{if(r.top<=boundary)index=k});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)index=chapters.length-1;
 if(index!==current){
  if(current===0&&index!==0&&!document.fullscreenElement){videos.forEach(v=>v.pause());closeMenus()}
  document.body.dataset.section=chapters[index].id;
  current=index;
  links.forEach((a,k)=>k===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  moveMarker();
  if(scrollY>40)remember()
 }
 const start=rects[0].top-offset,end=rects.at(-1).bottom-innerHeight;
 const portion=Math.min(1,Math.max(0,-start/Math.max(1,end-start)));
 progress.style.transform='scaleX('+portion+')';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(track)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
new ResizeObserver(schedule).observe(document.querySelector('main'));
const entrances=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  const line=e.target;
  if(!reduced.matches){
   const chapter=line.closest('.panel');
   chapter.querySelector('.chapter-name').animate([{opacity:.35,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});
   line.querySelectorAll('i').forEach((stroke,n)=>stroke.animate(
     [{transform:'scaleY(.15)'},{transform:'scaleY(1.25)',offset:.62},{transform:'scaleY(1)'}],
     {duration:340,delay:18*n,easing:'ease-out',fill:'backwards'}));
  }
 }
},{rootMargin:'0px 0px -6% 0px'});
all('.chapter-line').forEach(d=>entrances.observe(d));
function goToPhase(index,initial=false,fromStrip=false){
 selectPhase(index);
 if(current===2)remember();
 if(!fromStrip)movement.scrollIntoView({behavior:initial||reduced.matches?'instant':'smooth',block:'start'});
 if(!initial&&!phaseLinks.includes(document.activeElement))titles[2].focus({preventScroll:true});
 if(!initial&&!reduced.matches)phases[index].animate([{opacity:.4,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:250});
 schedule();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
 const index=phaseLinks.findIndex(item=>item.hash===a.hash);
 if(index<0)return;
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 goToPhase(index,false,phaseLinks.includes(a));
});
nav.onkeydown=e=>{
 const i=links.indexOf(e.target);if(i<0||!['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();const a=links[(i+(e.key==='ArrowRight'?1:3))%4];a.focus({preventScroll:true});a.click();
};
window.addEventListener('popstate',()=>{
 const index=phaseFromUrl();if(index>=0){selectPhase(index);if(current===2)remember()}
 schedule();
});
if(phaseFromUrl()>=0)window.addEventListener('load',()=>{const n=phaseFromUrl();if(n>=0)goToPhase(n,true)},{once:true});
track();
