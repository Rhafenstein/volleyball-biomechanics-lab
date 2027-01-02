// One entry per published study. Each folder contains index.html and its own assets.
const athletes = [
 {id:'A001',name:'Tomasz Fornal',focus:'Last two steps and take-off',attacks:5,image:'motion/30.jpg'},
 {id:'A002',name:'Kamil Semeniuk',focus:'Early and late reach',attacks:15,image:'motion/semeniuk.jpg'},
 {id:'A003',name:'Ran Takahashi',focus:'Timing a back-row attack',attacks:8,image:'motion/A003.jpg'}
];
const list=document.querySelector('#roster'), search=document.querySelector('#filter');
search.hidden=athletes.length<2;
const sections={'#overview':'Overview','#reconstruction':'Replays','#phases':'Phase by phase','#technique':'Technique','#movement-requirements':'Movement','#what-we-learned':'Summary'};
for(const [i,name] of ['Plant','Launch','Separate','Layback','Advance','Hit','Land'].entries())sections['#phase'+(i+1)]='Movement · '+name;
function render(){
 list.replaceChildren();
 for(const a of athletes){
  if(!(a.name+' '+a.focus+' Right-handed hitter').toLowerCase().includes(search.value.trim().toLowerCase()))continue;
  const row=document.createElement('article'), url='athletes/'+a.id+'/';
  row.innerHTML='<a class="study" href="'+url+'"><img loading="lazy" alt="" src="'+a.image+'"><div><small>'+a.focus+' · '+a.attacks+' attacks</small><h3>'+a.name+'</h3></div><b>View study ↗</b></a>';
  try{
   const last=localStorage.getItem('vbl:'+a.id);
   if(Object.hasOwn(sections,last))row.insertAdjacentHTML('beforeend','<a class="resume" href="'+url+last+'">Continue · '+sections[last]+' →</a>');
  }catch{}
  list.append(row);
 }
 if(!list.children.length)list.textContent='No matching athletes.';
}
search.oninput=render;render();window.addEventListener('pageshow',render);

(() => {
 let pending=false;
 function refresh(){
  pending=false;
  const cards=[...list.children], h=window.visualViewport?.height || innerHeight;
  let best=null, score=Infinity;
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  for(const card of cards){
   const r=card.querySelector('img').getBoundingClientRect();
   if(r.bottom<=0 || r.top>=h) continue;
   const d=Math.abs((r.top+r.bottom)/2-h*.45)-(card.classList.contains('lit')?10:0);
   if(d<score || bottom){score=d;best=card}
  }
  for(const card of cards) card.classList.toggle('lit',card===best);
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
 for(const e of ['scroll','resize','pageshow']) addEventListener(e,schedule,{passive:true});
 window.visualViewport?.addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(list);
 search.addEventListener('input',schedule);
 schedule();
})();
