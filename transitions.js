(()=>{
const q=s=>document.querySelector(s),each=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)')
const enhanced=()=>document.body.classList.contains('r2'),ok=()=>enhanced()&&!reduce.matches
const ease='cubic-bezier(.19,.82,.25,1)'
const anim=(el,frames,duration=400,delay=0)=>{if(!ok()||!el)return;el.getAnimations().filter(a=>a.id==="round2").forEach(a=>a.cancel());const a=el.animate(frames,{duration,delay,fill:'backwards',easing:ease});a.id='round2';return a}
function reveal(el,d=0){anim(el,[{opacity:0,clipPath:'inset(0 0 98% 0)',transform:'translateY(14px)'},{opacity:1,clipPath:'inset(0 0 0% 0)',transform:'none'}],540,d)}
function intro(){
 if(!ok())return
 if(q('.hero')){
  each('h1 .line').forEach((el,i)=>reveal(el,i*86))
  anim(q('.photo video'),[{opacity:.3,transform:'scale(1.055)'},{opacity:1,transform:'scale(1)'}],1430)
  anim(q('.cta'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],440,310)
 }else{reveal(q('main>h1'));anim(q('.intro'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],420,130)}
}
function chapter(el){
 if(!el)return
 el.classList.add('entered')
 if(!ok())return
 reveal(el.querySelector('.chapter-name,h2'))
 anim(el.querySelector('.hairline'),[{transform:'scaleX(0)',transformOrigin:'left'},{transform:'scaleX(1)',transformOrigin:'left'}],540)
 if(el.id==='studies')anim(q('.study'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],520,90)
}
function phase(){
 const el=q('article[id^=phase]:not([hidden])')
 if(!el||!ok())return
 anim(el.querySelector('.phase img'),[{opacity:.25,transform:'scale(.975)'},{opacity:1,transform:'none'}],310)
 anim(el.querySelector('.phase>div'),[{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'none'}],300,45)
}
const headings=new IntersectionObserver(es=>es.forEach(e=>{const section=e.target.closest('.panel,#studies');if(e.isIntersecting)chapter(section);else if(e.boundingClientRect.top>innerHeight*.87)section.classList.remove('entered')}),{rootMargin:'0px 0px -7% 0px'})
each('.chapter-title,#studies h2').forEach(el=>headings.observe(el))
intro()
if(!q('.guide'))return
const watch=new MutationObserver(ms=>{
 for(const {target:el} of ms)if(!el.hidden){
 if(el.matches('article'))phase()
 if(el.matches('.clip'))anim(el.querySelector('video'),[{opacity:.2},{opacity:1}],230)
 if(el.matches('.phase-info'))openPanel(el)
 }
})
each('article[id^=phase],.clip,.phase-info').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['hidden']}))
function openPanel(el){
 if(!ok())return
 anim(el,[{clipPath:'inset(0 0 100% 0)',opacity:.35},{clipPath:'inset(0)',opacity:1}],305)
}
each('.panel details:not(.markers)').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&ok())anim(d,[{height:d.querySelector('summary').offsetHeight+'px',overflow:'hidden'},{height:d.offsetHeight+'px',overflow:'hidden'}],300)}))
const stage=q('.stage')
let first
stage.addEventListener('touchstart',e=>{first=enhanced()&&e.touches.length===1&&e.target.matches('video')?e.touches[0]:null},{passive:true})
stage.addEventListener('touchend',e=>{
 if(!first||!enhanced()||document.fullscreenElement)return
 const dx=e.changedTouches[0].clientX-first.clientX,dy=e.changedTouches[0].clientY-first.clientY;first=null
 if(Math.abs(dx)<66||Math.abs(dx)<Math.abs(dy)*2)return
 const btns=each('.shots button'),i=btns.findIndex(x=>x.getAttribute('aria-pressed')==='true')
 btns[i+(dx<0?1:-1)]?.click()
},{passive:true})
const v=q('.clip video[src="assets/videos/attack-3.mp4"]')
if(!v||v.dataset.clean||!location.pathname.includes('/athletes/A001/'))return
const clip=v.closest('.clip'),btn=document.createElement('button')
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
canvas.className='trace';canvas.width=758;canvas.height=798;canvas.setAttribute('aria-hidden','true')
clip.style.position='relative';clip.append(canvas)
btn.type='button';btn.className='traceSwitch';btn.setAttribute('aria-pressed','false');btn.textContent='Arm trail +'
q('.markers').before(btn)
const note=document.createElement('p');note.className='traceSwitchNote';note.textContent='C3 trails show the last eight frame intervals. They include interpolated positions and camera movement.'
q('.markers>div').append(note)
const points=[[191.0, 319.2, 188.0, 375.8, 199.1, 412.1], [190.8, 318.4, 184.7, 375.4, 192.8, 413.7], [190.6, 317.6, 181.5, 375.0, 186.6, 415.4], [190.4, 316.8, 178.3, 374.6, 180.3, 417.0], [190.2, 316.0, 175.0, 374.2, 174.0, 418.6], [190.0, 315.2, 171.8, 373.7, 167.8, 420.2], [187.8, 317.8, 170.2, 376.8, 165.7, 422.2], [185.6, 320.4, 168.6, 379.8, 163.7, 424.3], [183.3, 323.0, 167.0, 382.8, 161.7, 426.3], [181.1, 325.7, 165.3, 385.9, 159.7, 428.3], [178.9, 328.3, 163.7, 388.9, 157.7, 430.3], [176.7, 331.5, 161.9, 390.3, 159.3, 431.1], [174.4, 334.8, 160.1, 391.7, 160.9, 431.9], [172.2, 338.0, 158.3, 393.1, 162.5, 432.7], [170.0, 341.2, 156.5, 394.6, 164.1, 433.5], [167.8, 344.5, 154.6, 396.0, 165.7, 434.4], [164.7, 345.1, 151.2, 394.6, 164.7, 431.7], [161.7, 345.7, 147.8, 393.1, 163.7, 429.1], [158.7, 346.3, 144.3, 391.7, 162.7, 426.5], [155.6, 346.9, 140.9, 390.3, 161.7, 423.8], [152.6, 347.5, 137.5, 388.9, 160.7, 421.2], [147.0, 347.1, 130.8, 389.1, 161.3, 419.2], [141.3, 346.7, 124.1, 389.3, 161.9, 417.2], [135.6, 346.3, 117.4, 389.5, 162.5, 415.2], [130.0, 345.9, 110.8, 389.7, 163.1, 413.1], [124.3, 345.5, 104.1, 389.9, 163.7, 411.1], [120.7, 347.3, 105.1, 391.1, 159.1, 412.9], [117.0, 349.1, 106.1, 392.3, 154.4, 414.8], [113.4, 350.9, 107.1, 393.5, 149.8, 416.6], [109.8, 352.7, 108.1, 394.8, 145.1, 418.4], [106.1, 354.6, 109.2, 396.0, 140.5, 420.2], [104.9, 356.4, 104.5, 397.6, 136.4, 424.5], [103.7, 358.2, 99.9, 399.2, 132.4, 428.7], [102.5, 360.0, 95.2, 400.8, 128.4, 432.9], [101.3, 361.8, 90.6, 402.4, 124.3, 437.2], [100.1, 363.6, 85.9, 404.1, 120.3, 441.4], [98.4, 367.1, 86.1, 409.3, 124.9, 443.2], [96.8, 370.5, 86.3, 414.6, 129.6, 445.1], [95.2, 373.9, 86.5, 419.8, 134.2, 446.9], [93.6, 377.4, 86.7, 425.1, 138.9, 448.7], [92.0, 380.8, 86.9, 430.3, 143.5, 450.5], [92.8, 383.6, 97.6, 429.5, 151.2, 441.4], [93.6, 386.5, 108.3, 428.7, 158.9, 432.3], [94.4, 389.3, 119.1, 427.9, 166.6, 423.2], [95.2, 392.1, 129.8, 427.1, 174.2, 414.2], [96.0, 395.0, 140.5, 426.3, 181.9, 405.1], [107.7, 397.2, 149.6, 429.5, 190.4, 421.2], [119.5, 399.4, 158.7, 432.7, 198.9, 437.4], [131.2, 401.6, 167.8, 436.0, 207.4, 453.5], [142.9, 403.8, 176.9, 439.2, 215.9, 469.7], [154.6, 406.1, 186.0, 442.4, 224.4, 485.9], [164.1, 410.4, 180.9, 452.9, 206.8, 496.6], [173.5, 414.8, 175.9, 463.3, 189.3, 507.4], [182.9, 419.2, 170.8, 473.7, 171.8, 518.2], [186.0, 419.2, 170.3, 467.2, 166.3, 505.6], [189.0, 419.2, 169.8, 460.6, 160.7, 492.9], [199.6, 419.2, 169.3, 456.6, 144.0, 481.8], [210.2, 419.2, 168.8, 452.5, 127.3, 470.7], [218.3, 424.3, 168.8, 444.5, 129.4, 462.6], [226.4, 429.3, 168.8, 436.4, 131.4, 454.6], [242.6, 427.3, 189.0, 422.2, 140.5, 424.3], [256.2, 430.8, 200.1, 420.7, 155.1, 414.7], [269.8, 434.4, 211.2, 419.2, 169.8, 405.1], [280.5, 440.7, 221.3, 429.6, 177.6, 417.9], [291.1, 447.0, 231.4, 439.9, 185.5, 430.8], [301.7, 453.3, 241.5, 450.3, 193.3, 443.7], [312.3, 459.6, 251.7, 460.6, 201.1, 456.6], [317.3, 465.2, 268.6, 477.0, 224.9, 484.9], [322.4, 470.7, 285.5, 493.4, 248.6, 513.1], [327.5, 476.3, 302.4, 509.9, 272.4, 541.4], [332.5, 481.8, 319.4, 526.3, 296.1, 569.7], [337.3, 478.8, 336.0, 515.9, 329.0, 547.2], [342.1, 475.8, 352.7, 505.6, 361.8, 524.8], [346.9, 472.7, 369.4, 495.2, 394.7, 502.3], [351.7, 469.7, 386.1, 484.9, 427.5, 479.8], [352.7, 454.6, 392.6, 460.1, 432.6, 438.4], [353.7, 439.4, 399.2, 435.4, 437.6, 397.0], [358.3, 429.8, 400.7, 429.3, 427.0, 374.8], [362.8, 420.2, 402.2, 423.2, 416.4, 352.5], [360.8, 408.6, 398.7, 407.6, 402.8, 348.5], [358.8, 397.0, 395.2, 391.9, 389.1, 344.5], [358.3, 388.4, 385.6, 382.3, 386.1, 336.4], [357.8, 379.8, 376.0, 372.7, 383.0, 328.3], [355.8, 375.5, 366.1, 368.7, 377.0, 326.0], [353.7, 371.2, 356.3, 364.7, 370.9, 323.7], [351.7, 366.9, 346.4, 360.6, 364.9, 321.5], [349.7, 362.6, 336.6, 356.6, 358.8, 319.2], [348.3, 355.2, 330.5, 351.5, 357.4, 315.2], [347.0, 347.8, 324.4, 346.5, 356.1, 311.1], [345.6, 340.4, 318.4, 341.4, 354.7, 307.1], [345.6, 331.3, 324.4, 340.4, 353.7, 306.1], [346.7, 329.8, 320.4, 338.9, 343.6, 297.5], [347.7, 328.3, 316.3, 337.4, 333.5, 288.9], [347.7, 328.8, 314.8, 335.4, 325.4, 280.8], [347.7, 329.3, 313.3, 333.3, 317.3, 272.7], [353.5, 319.5, 320.9, 320.7, 315.6, 272.2], [359.3, 309.6, 328.5, 308.1, 313.8, 271.7], [365.1, 299.8, 336.0, 295.5, 312.0, 271.2], [370.9, 289.9, 343.6, 282.8, 310.3, 270.7], [373.9, 284.4, 361.3, 262.6, 322.4, 271.7], [377.0, 278.8, 379.0, 242.4, 334.5, 272.7], [373.9, 277.8, 387.1, 234.3, 355.8, 263.6], [384.1, 257.6, 394.2, 224.2, 375.0, 212.1], [395.2, 232.3, 397.2, 197.0, 389.1, 157.6], [394.2, 249.5, 405.3, 198.0, 410.3, 146.5], [393.1, 251.5, 412.4, 197.0, 414.4, 150.5], [393.1, 256.6, 419.4, 220.2, 433.6, 177.8], [404.3, 254.6, 429.5, 228.3, 442.7, 193.9], [402.2, 260.6, 431.6, 233.3, 444.7, 210.1], [402.2, 275.8, 452.8, 282.8, null, null], [406.3, 283.8, 449.7, 283.8, null, null], [405.8, 289.9, 442.2, 305.6, null, null], [405.3, 296.0, 434.6, 327.3, 444.7, 353.5], [406.8, 301.5, 429.0, 342.4, 442.2, 374.3], [408.3, 307.1, 423.5, 357.6, 439.6, 395.0], [405.8, 315.9, 422.7, 367.9, null, null], [403.3, 324.8, 422.0, 378.3, null, null], [400.7, 333.6, 421.2, 388.6, null, null], [398.2, 342.4, 420.4, 399.0, null, null], [397.2, 351.8, 415.9, 404.8, null, null], [396.2, 361.1, 411.3, 410.6, null, null], [395.2, 370.5, 406.8, 416.4, null, null], [394.2, 379.8, 402.2, 422.2, 433.6, 425.3], [396.7, 385.4, 405.8, 429.8, 436.1, 433.3], [399.2, 390.9, 409.3, 437.4, 438.6, 441.4], [400.2, 405.1, 411.3, 451.5, 440.7, 452.5], [401.2, 419.2, 413.4, 465.7, 442.7, 463.6], [402.2, 420.0, 417.2, 466.4, 445.7, 466.9], [403.3, 420.7, 420.9, 467.2, 448.7, 470.2], [404.3, 421.5, 424.7, 467.9, 451.8, 473.5], [405.3, 422.2, 428.5, 468.7, 454.8, 476.8], [405.8, 422.5, 430.5, 466.2, 454.3, 472.7], [406.3, 422.7, 432.6, 463.6, 453.8, 468.7], [406.8, 423.0, 434.6, 461.1, 453.3, 464.7], [407.3, 423.2, 436.6, 458.6, 452.8, 460.6], [407.6, 424.0, 436.4, 456.1, 452.3, 459.4], [407.8, 424.8, 436.1, 453.5, 451.8, 458.1], [408.1, 425.5, 435.8, 451.0, 451.3, 456.8], [408.3, 426.3, 435.6, 448.5, 450.8, 455.6], [407.8, 428.8, 436.4, 449.3, null, null], [407.3, 431.3, 437.1, 450.0, null, null], [406.8, 433.8, 437.9, 450.8, null, null], [406.3, 436.4, 438.6, 451.5, null, null], [408.6, 433.8, 440.9, 451.3, null, null], [410.8, 431.3, 443.2, 451.0, null, null], [413.1, 428.8, 445.5, 450.8, null, null], [415.4, 426.3, 447.7, 450.5, null, null], [421.0, 427.9, 450.4, 456.4, null, null], [426.7, 429.5, 453.0, 462.2, null, null], [432.4, 431.1, 455.6, 468.1, null, null], [438.0, 432.7, 458.2, 474.0, null, null], [443.7, 434.4, 460.9, 479.8, null, null]]
let on=false,callback
function draw(t){
 ctx.clearRect(0,0,758,798)
 if(!on||!enhanced()||clip.hidden)return
 const f=Math.max(0,Math.min(points.length-1,Math.floor(t*30+.001)))
 ctx.lineCap='round'
 for(let k=0;k<6;k+=2){
  for(let j=Math.max(1,f-7);j<=f;j++){
   const a=points[j-1],b=points[j];if(a[k]==null||b[k]==null)continue
   ctx.globalAlpha=(1-(f-j)/8)*.9;ctx.beginPath();ctx.moveTo(a[k],a[k+1]);ctx.lineTo(b[k],b[k+1])
   ctx.strokeStyle='#101110';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=['#ff5959','#56aaff','#ffeb33'][k/2];ctx.lineWidth=3.5;ctx.stroke()
  }
 }
}
function layout(){
 const p=clip.getBoundingClientRect(),r=v.getBoundingClientRect()
 const scale=Math.min(r.width/758,r.height/798)
 Object.assign(canvas.style,{width:758*scale+'px',height:798*scale+'px',left:(r.left-p.left+(r.width-758*scale)/2)+'px',top:(r.top-p.top+(r.height-798*scale)/2)+'px'})
 btn.hidden=clip.hidden;note.hidden=!enhanced()||clip.hidden
 draw(v.currentTime)
}
function tick(){
 if(callback!=null&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(callback)
 if(!enhanced()||!on||clip.hidden)return
 if(v.requestVideoFrameCallback)callback=v.requestVideoFrameCallback((_,frame)=>{callback=null;draw(frame.mediaTime);tick()})
}
btn.onclick=()=>{on=!on;btn.textContent=on?'Arm trail −':'Arm trail +';btn.setAttribute('aria-pressed',on);layout();tick()}
new ResizeObserver(layout).observe(v)
new MutationObserver(()=>{layout();tick()}).observe(clip,{attributes:true,attributeFilter:['hidden']})
new MutationObserver(()=>{layout();tick()}).observe(document.body,{attributes:true,attributeFilter:['class']})
v.addEventListener('seeked',()=>draw(v.currentTime))
if(!v.requestVideoFrameCallback)v.addEventListener('timeupdate',()=>draw(v.currentTime))
document.addEventListener('fullscreenchange',layout);layout()
})()
