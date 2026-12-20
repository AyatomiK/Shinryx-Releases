'use strict';
const el=id=>document.getElementById(id);
const worlds=[
  [2,'Raven Eclipse','#d5acff'],[1,'Blood Moon','#ff96a1'],[3,'Frostveil','#a1e5ff'],
  [4,'Yoru Sakura','#ffadcf'],[5,'Spirit Grove','#81ecc3'],[6,'Fallen Crown','#f8d38c'],[7,'Ashen Fang','#ffab79']
];
let lang='uk', current=0, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, inView=true;
try{if(localStorage.getItem('lang')==='en')lang='en';if(localStorage.getItem('motion')==='off')playing=false}catch{}
const tr=(uk,en)=>lang==='en'?en:uk;
function motion(){
  const button=el('motion');
  button.title=playing?tr('Зупинити анімацію','Pause animation'):tr('Запустити анімацію','Play animation');
  button.setAttribute('aria-label',button.title);
  button.firstChild.firstChild.setAttribute('href',playing?'#pause':'#play');
  const id=worlds[current][0];
  if(playing&&inView&&!document.hidden) LivingWall.show(el('painting'),id,1,[3,5].includes(id)?.16:.84);
  else LivingWall.show(null);
}
function translate(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-en]').forEach(node=>{
    node.dataset.uk??=node.textContent;
    node.textContent=node.dataset[lang];
  });
  el('language').innerHTML=tr('UA <span>/</span> <em>EN</em>','EN <span>/</span> <em>UA</em>');
  el('language').title=tr('English','Українська');
  for(const [id,label] of Object.entries({next:tr('Наступна тема','Next theme'),prev:tr('Попередня тема','Previous theme'),exit:tr('Закрити','Close'),profile:tr('Мій профіль','My account')}))
    el(id).setAttribute('aria-label',label);
  motion();
}
function selectWorld(i,show=true){
  current=(i+worlds.length)%worlds.length;
  const [id,name,color]=worlds[current];
  document.documentElement.style.setProperty('--a',color);
  document.documentElement.style.setProperty('--scene','url(art/'+id+'.webp)');
  el('painting').classList.toggle('left',[3,5].includes(id));
  if(playing&&show)el('painting').animate([{opacity:.35},{opacity:1}],{duration:460});
  el('edition').textContent=name;
  el('count').textContent='0'+(current+1);
  [...el('worlds').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(current===j)));
  const b=el('worlds').children[current],bar=el('worlds');
  if(show)bar.scrollTo({left:b.offsetLeft-bar.offsetLeft-(bar.clientWidth-b.offsetWidth)/2,behavior:playing?'smooth':'auto'});
  motion();
}
worlds.forEach(([id,name],i)=>{
  const b=document.createElement('button');
  b.style.setProperty('--image','url(art/'+id+'-small.webp)');
  b.textContent=name;b.onclick=()=>selectWorld(i);
  el('worlds').append(b);
});
el('language').onclick=()=>{lang=tr('en','uk');try{localStorage.setItem('lang',lang)}catch{}translate()};
el('motion').onclick=()=>{playing=!playing;try{localStorage.setItem('motion',playing?'on':'off')}catch{}motion()};
el('next').onclick=()=>selectWorld(current+1);
el('prev').onclick=()=>selectWorld(current-1);
el('worlds').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();selectWorld(current+(e.key==='ArrowLeft'?-1:1));el('worlds').children[current].focus({preventScroll:true})}};
document.addEventListener('visibilitychange',motion);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;motion()}).observe(el('painting'));
function route(){
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash===(location.hash||'#browser')));
}
window.addEventListener('hashchange',route);
translate();selectWorld(0,false);route();
