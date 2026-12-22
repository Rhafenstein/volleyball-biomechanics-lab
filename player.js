(()=>{
 const section=document.querySelector('#reconstruction');
 const clips=[...section.querySelectorAll('.clip')];
 const deck=document.createElement('div'),list=document.createElement('div'),stage=document.createElement('div');
 deck.className='viewer';list.className='shots';stage.className='stage';
 list.setAttribute('role','group');list.setAttribute('aria-label','Choose an attack');
 section.append(deck);deck.append(list,stage);
 const icons={
  play:'<path d="M6 3 21 12 6 21Z" fill="currentColor"/>',
  pause:'<path d="M6 4v16M17 4v16" stroke="currentColor" stroke-width="4"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" stroke="currentColor" stroke-width="2" fill="none"/>'
 };
 const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">'+icons[k]+'</svg>';
 let current=0;
 const buttons=clips.map((clip,i)=>{
  stage.append(clip);clip.hidden=i!==0;
  const v=clip.querySelector('video'),bar=clip.querySelector('.bar'),caption=bar.querySelector('h3'),rate=bar.querySelector('.rate');
  const ratio=v.style.aspectRatio.split("/").map(Number);if(ratio[0]>0&&ratio[1]>0)clip.style.setProperty("--ratio",ratio[0]/ratio[1]);
  const code=caption.querySelector('small').textContent,name=caption.textContent.slice(code.length).trim();
  const choice=document.createElement('button');
  choice.innerHTML='<img alt=""><span><small></small><strong></strong></span>';
  choice.querySelector('img').src=v.poster;
  choice.querySelector('small').textContent=code;
  choice.querySelector('strong').textContent=name;
  choice.setAttribute('aria-pressed',i===0);choice.setAttribute('aria-label',code+' '+name);choice.title=name;
  list.append(choice);
  choice.onclick=()=>{
   if(current===i)return;
   const old=clips[current],prev=old.querySelector('video');
   const playing=!prev.paused;
   v.preload='metadata';
   prev.pause();old.hidden=true;buttons[current].setAttribute('aria-pressed','false');
   current=i;clip.hidden=false;choice.setAttribute('aria-pressed','true');
   if(playing)start();
  };
  const control=document.createElement('div');control.className='transport';
  control.innerHTML='<button class="toggle" aria-label="Play"></button><input type="range" min="0" max="1000" value="0" aria-label="Seek replay"><time>0:00</time><button class="expand" aria-label="Full screen">'+icon('full')+'</button>';
  clip.append(control);control.insertBefore(rate,control.lastChild);
  const toggle=control.firstChild,slider=control.querySelector('input'),clock=control.querySelector('time'),full=control.lastChild;
  v.controls=false;v.muted=true;v.preload=i===0?'metadata':'none';
  const [width,height]=v.style.aspectRatio.split('/').map(Number);
  if(width>0&&height>0)clip.style.setProperty('--ratio',width/height);
  function availability(){
   slider.disabled=!Number.isFinite(v.duration);
   if(v.videoWidth)clip.style.setProperty('--ratio',v.videoWidth/v.videoHeight);
  }
  availability();v.addEventListener('loadedmetadata',availability);
  const failure=document.createElement('div');
  failure.className='replay-error';failure.hidden=true;
  failure.setAttribute('role','status');
  failure.append('Replay unavailable. ');
  const retry=document.createElement('button');retry.textContent='Retry';
  failure.append(retry);clip.append(failure);
  retry.onclick=()=>{failure.hidden=true;v.load();toggle.focus({preventScroll:true});start()};
  function failed(){failure.hidden=false;slider.disabled=true}
  v.addEventListener('error',failed);
  if(v.error)failed();
  function start(){v.play().catch(error=>{if(error.name!=='AbortError')failed()})}
  const format=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  function draw(){
   const progress=v.duration?v.currentTime/v.duration:0;
   slider.value=Math.round(progress*1000);
   slider.style.setProperty('--progress',progress*100+'%');
   clock.textContent=format(v.currentTime);
   slider.setAttribute('aria-valuetext',format(v.currentTime)+' of '+format(v.duration||0));
  }
  function state(){
   toggle.innerHTML=icon(v.paused?'play':'pause');
   toggle.setAttribute('aria-label',(v.paused?'Play ':'Pause ')+name);
   cancelAnimationFrame(animation);if(!v.paused)tick();
  }
  let animation;function tick(){draw();if(!v.paused)animation=requestAnimationFrame(tick)}
  slider.oninput=()=>{if(v.duration)v.currentTime=v.duration*Number(slider.value)/1000;draw()};
  toggle.onclick=v.onclick=()=>{if(v.paused)start();else v.pause()};
  v.addEventListener('loadedmetadata',draw);v.addEventListener('timeupdate',draw);
  for(const ev of ['play','pause','ended'])v.addEventListener(ev,state);
  state();draw();
  full.onclick=async()=>{
   try{if(clip.requestFullscreen&&document.fullscreenEnabled){if(document.fullscreenElement)await document.exitFullscreen();else await clip.requestFullscreen()}
   else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else {v.controls=true;control.hidden=true}}
   catch{v.controls=true;control.hidden=true}
  };
  document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-label',document.fullscreenElement===clip?'Exit full screen':'Full screen'));
  return choice;
 });
 section.querySelectorAll('.clipgrid').forEach(grid=>grid.remove());
})();
