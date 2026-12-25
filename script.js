document.documentElement.classList.add('js');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Chapter 1: on big screens, scrolling down moves the posts sideways
const hook=$('#hook'), strip=$('.strip'), track=$('.track');
let travel=0;
function layout(){
  const wide=!calm && innerWidth>900 && innerHeight>=640;
  hook.classList.toggle('sideways',wide);
  track.style.transform=''; hook.style.height='';
  if(wide){ strip.scrollLeft=0; travel=Math.max(0,track.scrollWidth+36-strip.clientWidth); hook.style.height=(travel+innerHeight-58)+'px'; }
  onScroll();
}

// progress bar, "you are now" badge, active chapter
const stages=$$('[data-stage]'), badge=$('.status'), word=badge.querySelector('b'), links=$$('.nav nav a');
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  $('.bar i').style.transform=`scaleX(${scrollY/max})`;
  if(hook.classList.contains('sideways')){
    const x=Math.min(travel,Math.max(0,58-hook.getBoundingClientRect().top));
    track.style.transform=`translateX(${-x}px)`;
  }
  let now=stages[0];
  stages.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.5)now=s});
  if(word.textContent!==now.dataset.stage){
    word.textContent=now.dataset.stage;
    badge.classList.remove('flip'); void badge.offsetWidth; badge.classList.add('flip');
    links.forEach(a=>a.classList.toggle('on',a.hash==='#'+now.id));
  }
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',layout);

// keyboard users: bring a focused post into view
track.addEventListener('focusin',e=>{
  if(!hook.classList.contains('sideways'))return;
  strip.scrollLeft=0;
  const c=e.target.closest('.card'), x=Math.min(travel,Math.max(0,c.offsetLeft-40));
  scrollTo(0,hook.offsetTop-58+x);
});

$$('.filters button').forEach(b=>b.onclick=()=>{
  $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.track .card').forEach(c=>c.hidden=b.dataset.f!=='all'&&c.dataset.cat!==b.dataset.f);
  strip.scrollLeft=0; layout();
  if(hook.classList.contains('sideways')) scrollTo(0,hook.offsetTop-58);
});

// numbers count up once
function count(el){
  const to=+el.dataset.count, from=+el.dataset.from, t0=performance.now();
  const step=t=>{const p=Math.min(1,(t-t0)/1400), e=1-Math.pow(1-p,3);
    el.textContent=Math.round(from+(to-from)*e).toLocaleString('en-US')+el.dataset.suffix;
    if(p<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('in');
  if(e.target.dataset.count && !calm)count(e.target);
  io.unobserve(e.target);
}),{threshold:.15});
$$('.rise,[data-count]').forEach(el=>io.observe(el));

// tap to enlarge
const dlg=$('#zoom'), big=dlg.querySelector('img');
let dragged=false;
$$('.frame').forEach(f=>f.onclick=()=>{if(dragged)return;const i=f.querySelector('img');big.src=i.src;big.alt=i.alt;dlg.showModal();});
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('.close'))dlg.close()};

// drag the event photos around (mouse or pen; touch keeps scrolling)
$$('.snap').forEach(card=>{
  let sx,sy,x=0,y=0,down=false;
  card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button)return;down=true;dragged=false;sx=e.clientX-x;sy=e.clientY-y;});
  addEventListener('pointermove',e=>{if(!down)return;
    const nx=e.clientX-sx, ny=e.clientY-sy;
    if(Math.abs(nx-x)+Math.abs(ny-y)>3)dragged=true;
    x=nx;y=ny;card.style.translate=`${x}px ${y}px`;card.style.zIndex=4;});
  addEventListener('pointerup',()=>{down=false;setTimeout(()=>dragged=false,0)});
});

layout();
addEventListener('load',layout);
