const surface=document.querySelector('.photo'),film=surface.querySelector('video');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motionPreference.matches, inView=false;
function label(){
 surface.setAttribute('aria-label',film.paused?'Play background motion':'Pause background motion');
}
function updateReel(){
 if(paused||!inView||document.hidden){film.pause();label();return}
 if(!film.hasAttribute('src'))film.src=film.dataset.src;
 film.muted=true;
 film.play().catch(label);
}
film.addEventListener('play',label);
film.addEventListener('pause',label);
surface.onclick=()=>{paused=!film.paused;updateReel()};
motionPreference.addEventListener('change',e=>{paused=e.matches;updateReel()});
document.addEventListener('visibilitychange',updateReel);
window.addEventListener('pageshow',updateReel);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;updateReel()}).observe(surface);
