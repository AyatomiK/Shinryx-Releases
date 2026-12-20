'use strict';
(()=>{
const panel=el('panel'),content=el('content'),R=GuildRules;
let user,preview=false,enabled=[],busy=false;
const status=s=>el('notice').textContent=s||'';
const field=(id,label)=>'<label>'+label+'<input id="'+id+'" required autocomplete="one-time-code" inputmode="numeric" maxlength="10"></label>';
const rpc=(op,p)=>window.ShinryxCloud.rpc(op,p);
function view(html){status();content.innerHTML=html}
function bind(id,f){
 const node=el(id);
 node[node.tagName==='FORM'?'onsubmit':'onclick']=async e=>{
  e.preventDefault();if(busy)return;
  busy=true;node.setAttribute('aria-busy','true');status();
  try{await f()}catch(err){
   const words={name:tr('Ім’я має містити 2–22 символи.','Use 2–22 characters.'),code:tr('Перевірте код.','Check your code.'),avatar:tr('Виберіть зображення до 5 МБ.','Select an image under 5 MB.'),limited:tr('Забагато спроб. Спробуйте пізніше.','Too many attempts. Try later.'),delivery:tr('Не вдалося надіслати лист.','Email delivery failed.')};
   status(words[err]||tr('Сервіс недоступний. Спробуйте ще раз.','Service unavailable. Please try again.'));
  }finally{busy=false;node.removeAttribute('aria-busy')}
 };
}
function challenge(second){
 view('<form id="verify">'+field('code',second?tr('Код із застосунку 2FA','Authenticator code'):tr('Код із листа','Email code'))+'<button class="hot">'+tr('Підтвердити','Verify')+'</button></form><p><button class="text" id="back">'+tr('Почати спочатку','Start over')+'</button></p>');
 el('code').focus();
 bind('verify',async()=>accept(await rpc('verify',{code:el('code').value.trim()})));
 bind('back',async()=>{await rpc('logout');guest()});
}
function accept(data){
 if(data.second)return challenge(true);
 user=data;profile();
}
function guest(){
 const email=enabled.includes('email');
 view('<div class="stack">'+(enabled.length?
 '<p>'+tr('Перший вхід створює хмарний профіль. Сеанс діє до перезавантаження сторінки.','First sign-in creates a cloud profile. The session lasts until reload.')+'</p>':
 '<p>'+tr('Хмарний вхід ще налаштовується. Приміряйте профіль на цьому пристрої без реєстрації.','Cloud sign-in is being configured. Try a profile on this device without registering.')+'</p>')+
 (email?'<form id="signup"><input type="email" aria-label="Email" id="email" maxlength="254" required placeholder="name@example.com"><button class="hot">'+tr('Отримати код','Get code')+'</button></form>':'')+
 ['google','discord'].filter(p=>enabled.includes(p)).map(p=>'<button class="soft" id="'+p+'">'+(p==='google'?'Google':'Discord')+'</button>').join('')+
 '<button class="'+(enabled.length?'soft':'hot')+'" id="preview">'+tr('Переглянути профіль','Preview profile')+'</button><small>'+tr('Для синхронізації потрібна версія 0.10.0 або новіша.','Sync requires version 0.10.0 or later.')+'</small></div>');
 if(email)bind('signup',async()=>{await rpc('begin',{provider:'email',email:el('email').value.trim()});challenge(false)});
 for(const provider of ['google','discord'])if(el(provider))bind(provider,()=>rpc('begin',{provider}));
 bind('preview',()=>{
   preview=true;
   const p=R.fresh('Raven');
   try{const s=JSON.parse(localStorage.getItem('preview'));if(s&&typeof s.name==='string'){p.name=s.name.slice(0,22);p.avatar=s.avatar}}catch{}
   accept({profile:p,day:R.day()});
 });
}
async function avatar(file){
 if(!file||file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type))throw 'avatar';
 let img=await createImageBitmap(file);const c=document.createElement('canvas'),s=Math.min(img.width,img.height);
 c.width=c.height=224;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,224,224);img.close();
 const jpg=c.toDataURL('image/jpeg',.82);if(jpg.length>66000)throw 'avatar';return jpg;
}
function profile(){
 const p=user.profile,{level,earned,goal}=R.rank(p.xp),idx=Number(lang==='en');
 const unlocked=Object.keys(p.badges);
 view('<div class="stack"><small>'+(preview?tr('ПЕРЕГЛЯД · Зміни зберігаються лише тут','PREVIEW · Changes stay on this device'):tr('ХМАРНИЙ ПРОФІЛЬ','CLOUD PROFILE'))+'</small>'+
 '<div class="identity"><img id="face" alt="" src="shinryx.svg"><div><h3></h3><small>LV. '+level+' · '+R.titles[p.title][2+idx]+' · '+earned+' / '+goal+' XP</small><progress max="'+goal+'" value="'+earned+'"></progress></div></div>'+
 '<details><summary>'+tr('Щоденні завдання','Daily quests')+'</summary><ul>'+R.tasks(p,user.day).map(q=>'<li>'+R.actions[q.id][1+idx]+' · '+q.done+'/'+q.goal+'</li>').join('')+'</ul></details>'+
 '<details><summary>'+tr('Досягнення','Achievements')+' · '+unlocked.length+' / '+R.medals.length+'</summary><ul>'+R.medals.map(m=>'<li>'+(unlocked.includes(m[0])?'✦ ':'◇ ')+m[5+idx]+'</li>').join('')+'</ul></details>'+
 '<form id="edit"><label>'+tr('Ім’я','Display name')+'<input id="nickname" minlength="2" maxlength="22" required></label><label>'+tr('Аватар','Avatar')+'<input type="file" id="image" accept="image/jpeg,image/png,image/webp"></label><button class="hot">'+tr('Зберегти','Save')+'</button></form>'+
 (preview?'':'<small id="pro"></small><button class="soft" id="factor">'+(user.twoFactor?tr('Вимкнути 2FA','Disable 2FA'):tr('Увімкнути 2FA','Enable 2FA'))+'</button><div id="pair"></div>')+
 '<button class="text" id="erase">'+(preview?tr('Очистити перегляд','Clear preview'):tr('Вийти','Sign out'))+'</button></div>');
 content.querySelector('h3').textContent=el('nickname').value=p.name;
 if(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(p.avatar))el('face').src=p.avatar;
 bind('edit',async()=>{
   let name=el('nickname').value.trim(),file=el('image').files[0];
   if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,21}$/u.test(name))throw 'name';
   let payload={name,frame:p.frame||0,avatar:file?await avatar(file):p.avatar||''};
   if(preview){localStorage.setItem('preview',JSON.stringify(payload));Object.assign(p,payload);profile()}
   else accept(await rpc('profile',payload));
   status(tr('Збережено','Saved'));
 });
 bind('erase',async()=>{if(preview)localStorage.removeItem('preview');else await rpc('logout');user=null;preview=false;guest()});
 if(preview)return;
 el('pro').textContent='Veil Pro · '+(Date.parse(user.proUntil)>Date.now()?new Date(user.proUntil).toLocaleDateString(lang):tr('неактивна','inactive'));
 bind('factor',async()=>{
   const setup=user.twoFactor?null:await rpc('setup');
   el('pair').innerHTML='<form id="mfa">'+(setup?'<small>'+tr('Додайте цей секрет до автентифікатора','Add this key to your authenticator')+'</small><code></code>':'')+field('otp',tr('Код із застосунку','Authenticator code'))+'<button class="hot">'+tr('Підтвердити','Verify')+'</button></form>';
   if(setup)el('pair').querySelector('code').textContent=setup.base32;
   bind('mfa',async()=>accept(await rpc(setup?'enable':'disable',{code:el('otp').value.trim()})));
   el('otp').focus();
 });
}
let loading;
async function open(code){
 if(!panel.open)panel.showModal();
 if(user)return profile();
 view('<p>✦</p>');
 try{
   loading??=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='cloud.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});
   await loading;
   enabled=(await rpc('options')).enabled;
   if(code)return accept(await rpc('verify',{code}));
 }catch(e){if(code){guest();status(tr('Спробуйте увійти знову.','Please sign in again.'));return}}
 guest();
}
el('profile').onclick=()=>open();
el('exit').onclick=()=>panel.close();
panel.onclose=()=>{content.replaceChildren();status();if(preview){user=null;preview=false}};
const params=new URLSearchParams(location.search),code=params.get('code');
if(code||params.has('error')){
 history.replaceState({},'',location.pathname);
 if(code&&params.get('desktop')==='1'&&/^[a-zA-Z0-9_-]{16,128}$/.test(code)){
   panel.showModal();view('<p>'+tr('Введіть код тільки в Shinryx на пристрої, де почали вхід.','Enter this code only in the Shinryx app where you started sign-in.')+'</p><code></code>');
   content.querySelector('code').textContent=code;
 }else open(code);
}
})();
