// One entry per published study. Each folder contains index.html and its own assets.
const athletes = [
 {id:'A001',name:'Tomasz Fornal',focus:'Right-handed hitter',attacks:5,image:'motion/30.jpg'},
 {id:'A002',name:'Kamil Semeniuk',focus:'Right-handed hitter',attacks:15,image:'motion/A002.jpg'}
];
const list=document.querySelector('#roster'), search=document.querySelector('#filter');
search.hidden=athletes.length<2;
const sections={'#overview':'Overview','#reconstruction':'Replays','#phases':'Phase by phase','#technique':'Technique','#movement-requirements':'Movement','#what-we-learned':'Summary'};
for(const [i,name] of ['Plant','Launch','Separate','Layback','Advance','Hit','Land'].entries())sections['#phase'+(i+1)]='Movement · '+name;
function render(){
 list.replaceChildren();
 for(const a of athletes){
  if(!(a.name+' '+a.focus).toLowerCase().includes(search.value.trim().toLowerCase()))continue;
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
