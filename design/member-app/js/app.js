// Engine: navigation, the club door, toasts, sheets, the live code, page tools and the gallery.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const EZ='cubic-bezier(.22,.8,.24,1)',IO='cubic-bezier(.65,0,.2,1)',wait=ms=>new Promise(r=>setTimeout(r,ms));
const base=()=>({club:'das',em:ME.em,pw:'dasman-demo',sec:60,qk:'A1',seen:{},mode:'',push:0,read:0,seg:'of'});
let S=base(),stack=[['splash']],lang=0,busy=0,tm,ttl,box;
const LIGHT=new Set(['splash','pick','login','forgot','sent','newpw','card','offer','lux']);
const bars=l=>`<div class="sb ${l?'lt':''}"><b>8:14</b><span><svg viewBox="0 0 256 256">${IC['wifi-high']}</svg><u></u></span></div>`;
const cur=()=>stack[stack.length-1],html=(s,r)=>V[r[0]](s,r[1]);
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const an=(e,k,o)=>e.animate(k,{duration:calm?1:380,easing:EZ,fill:'both',...o}).finished.catch(()=>{});

const boot=()=>{EN=lang;$('app').innerHTML=`<div class="app" dir="${EN?'ltr':'rtl'}" lang="${EN?'en':'ar'}"></div>${bars(1)}`;box=$('app').firstElementChild;box.append(el(html(S,cur())));mood()};
const mood=()=>$('app').querySelector('.sb').classList.toggle('lt',LIGHT.has(cur()[0]));
const top=()=>[...box.querySelectorAll(':scope>.lay')].pop();
// redraw in place, keeping the scroll position
const patch=()=>{EN=lang;const o=top(),y=o.querySelector('.sc,.auth')?.scrollTop||0,n=el(html(S,cur()));o.replaceWith(n);const c=n.querySelector('.sc,.auth');if(c)c.scrollTop=y;mood()};
const show=async(how,y=0)=>{EN=lang;const o=top(),n=el(html(S,cur())),d=EN?1:-1;busy=1;
 if(how=='back')o.before(n);else o.after(n);const c=n.querySelector('.sc');if(c)c.scrollTop=y;mood();
 if(how=='fwd'){an(o,[{transform:'none'},{transform:`translateX(${-d*26}%)`}]);await an(n,[{transform:`translateX(${d*100}%)`},{transform:'none'}],{duration:calm?1:420})}
 else if(how=='back'){an(n,[{transform:`translateX(${-d*26}%)`},{transform:'none'}]);await an(o,[{transform:'none'},{transform:`translateX(${d*100}%)`}],{duration:calm?1:360})}
 else if(how=='up')await an(n,[{transform:'translateY(100%)'},{transform:'none'}],{duration:calm?1:460});
 else if(how)await an(n,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:calm?1:260});
 o.remove();n.getAnimations().forEach(a=>a.cancel());busy=0;live()};
// a list seen for the first time loads with a skeleton
const first=async k=>{if(S.seen[k]||S.off||S.mode)return;S.seen[k]=1;S.mode='load';patch();await wait(850);if(S.mode=='load'){S.mode='';patch();count()}};
const go=(n,a,how='fwd')=>{if(busy)return;const c=top().querySelector('.sc');cur()[2]=c?c.scrollTop:0;stack.push([n,a]);S.busy=0;S.err='';S.show=0;if(n=='card'){S.sec=60;S.scan=0;S.qk=key()}return show(how).then(()=>{if(n=='save')count()})};
const back=()=>{if(busy)return;if(stack.length<2)return tab('home');stack.pop();S.busy=0;S.err='';return show('back',cur()[2]||0)};
const tab=(k,how='fade')=>{if(busy)return;stack=[[k]];if(!['home','offers','invoices'].includes(k)||S.seen[k])return show(how);S.seen[k]=1;S.mode=S.mode||'load';const l=S.mode=='load';show(how).then(async()=>{if(!l)return;await wait(750);if(S.mode=='load'){S.mode='';patch();count()}})};
const count=()=>{const e=top().querySelector('[data-cnt] bdi');if(!e||calm)return;const v=+e.textContent.replace(/,/g,''),s=performance.now();(function f(n){const p=Math.min(1,(n-s)/900);e.textContent=num(Math.round(v*(1-(1-p)**3)));if(p<1&&e.isConnected)requestAnimationFrame(f)})(s)};

/* ---------- the live code ---------- */
const key=()=>Math.random().toString(36).slice(2,8).toUpperCase();
const live=()=>{clearInterval(tm);if(cur()[0]!='card'||S.scan||S.off||S.exp)return;tm=setInterval(()=>{const r=top().querySelector('.ring');if(cur()[0]!='card'||!r)return clearInterval(tm);S.sec--;if(S.sec<1){S.sec=60;S.qk=key();r.querySelector('.q').innerHTML=qr(S.qk)}const p=r.querySelector('.pg');if(p){p.style.transition=S.sec==60||calm?'none':'';p.setAttribute('stroke-dashoffset',60-S.sec)}EN=lang;top().querySelector('.tm').textContent=left(S.sec)},1000)};
const scan=async()=>{if(S.off)return toast('off');if(S.scan)return;if(cur()[0]!='card')await go('card');S.exp=0;S.scan=1;clearInterval(tm);patch();await wait(1900);if(cur()[0]!='card'||!S.scan)return;S.scan=0;S.fresh=1;S.read=0;stack=[['home'],['done']];await show('up')};

/* ---------- toast: drops in, its ring runs down, leaves upward; swipe up to dismiss ---------- */
const drop=async e=>{if(!e||e.out)return;e.out=1;clearTimeout(e.tm);await an(e,[{transform:e.style.transform||'none',opacity:1},{transform:'translateY(-150%) scale(.94)',opacity:0}],{duration:calm?1:260,easing:'cubic-bezier(.5,0,.8,.4)'});e.remove()};
const toast=(...a)=>{if(TT[a[0]]&&a.length==1)a=TT[a[0]];EN=lang;const old=box.querySelector('.tst'),e=el(toastH(...a)),stay=a[0]=='off';drop(old);box.append(e);
 an(e,[{transform:'translateY(-150%) scale(.92)',opacity:0},{transform:'translateY(6px) scale(1.01)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:calm?1:520}).then(()=>e.getAnimations().forEach(x=>x.cancel()));
 if(!stay){e.querySelector('circle').animate([{strokeDashoffset:0},{strokeDashoffset:-100}],{duration:4600,fill:'both'});e.tm=setTimeout(()=>drop(e),4600)}
 let y0;e.onpointerdown=v=>{if(v.target.closest('button'))return;y0=v.clientY;e.setPointerCapture(v.pointerId)};e.onpointermove=v=>{if(y0!=null)e.style.transform=`translateY(${Math.min(8,v.clientY-y0)}px)`};e.onpointerup=v=>{if(y0==null)return;const d=v.clientY-y0;y0=null;if(d<-18||Math.abs(d)<4)drop(e);else e.style.transform=''}};

/* ---------- sheets: drag down to close ---------- */
const sheet=(n,a)=>{EN=lang;box.querySelectorAll('.shd,.shb').forEach(x=>x.remove());const d=el('<div class="shd" data-a="close"></div>'),b=el(`<div class="shb das" role="dialog" aria-modal="true">${SH[n](S,a)}</div>`);box.append(d,b);an(d,[{opacity:0},{opacity:1}]);an(b,[{transform:'translateY(100%)'},{transform:'none'}],{duration:calm?1:440}).then(()=>b.getAnimations().forEach(x=>x.cancel()));
 let y0;b.onpointerdown=v=>{if(v.clientY-b.getBoundingClientRect().top<56){y0=v.clientY;b.setPointerCapture(v.pointerId)}};b.onpointermove=v=>{if(y0!=null)b.style.transform=`translateY(${Math.max(0,v.clientY-y0)}px)`};b.onpointerup=v=>{if(y0==null)return;const m=v.clientY-y0;y0=null;m>70?close():b.style.transform=''}};
const close=async()=>{const d=box.querySelector('.shd'),b=box.querySelector('.shb');if(!b)return;d.style.pointerEvents=b.style.pointerEvents='none';an(d,[{opacity:1},{opacity:0}],{duration:240});await an(b,[{transform:b.style.transform||'none'},{transform:'translateY(105%)'}],{duration:calm?1:260,easing:IO});d.remove();b.remove()};

/* ---------- the door: the chosen photo grows to the whole screen, then settles as the next screen's header ---------- */
const door=async(k,from,next)=>{if(busy)return;busy=1;const A=box.getBoundingClientRect(),z=A.width/box.offsetWidth,R=(from||box).getBoundingClientRect(),W=box.offsetWidth,H=box.offsetHeight,rd=from?R.width/z/2:0;
 const p=el(`<div class="ptl ${k=='das'?'d':'l'}"><img src="img/${k}-tall.webp" alt=""><div class="sh"></div><img class="lo" style="width:;height:auto;object-fit:contain" src="img/${k=='das'?'dasman-light.webp':'luxury.svg'}" alt=""></div>`);box.append(p);$('app').querySelector('.sb').classList.add('lt');
 const sq=from&&from.closest('.li');an(p.querySelector('.sh'),[{opacity:0},{opacity:1}],{duration:700});an(p.querySelector('.lo'),[{opacity:0,transform:'translateY(14px) scale(.94)'},{opacity:1,transform:'none'}],{delay:calm?0:420,duration:calm?1:620});
 const r0=sq?`${rd}px`:`${rd}px ${rd}px 26px 26px`;
 await an(p,[{left:(R.left-A.left)/z+'px',top:(R.top-A.top)/z+'px',width:R.width/z+'px',height:R.height/z+'px',borderRadius:r0},{left:'0px',top:'0px',width:W+'px',height:H+'px',borderRadius:'0px 0px 0px 0px'}],{duration:calm?1:760,easing:IO});
 box.querySelectorAll('.shd,.shb').forEach(x=>x.remove());next();EN=lang;const n=el(html(S,cur()));top().replaceWith(n);mood();$('app').querySelector('.sb').classList.add('lt');
 await wait(calm?200:620);const g=n.querySelector('.ghd');
 if(g){const cut=H-g.offsetHeight,seal=n.querySelector('.seal');an(p.querySelector('.lo'),[{opacity:1},{opacity:0}],{duration:220});seal&&an(seal,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{delay:calm?0:420,duration:calm?1:480});an(n.querySelector('.auth'),[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{delay:calm?0:260,duration:calm?1:520}).then(()=>n.querySelector('.auth').getAnimations().forEach(x=>x.cancel()));
  await an(p,[{clipPath:'inset(0 0 0 0 round 0 0 0 0)'},{clipPath:`inset(0 0 ${cut}px 0 round 0 0 50% 50% / 0 0 58px 58px)`}],{duration:calm?1:620,easing:IO});await an(p,[{opacity:1},{opacity:0}],{duration:240})}
 else await an(p,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:calm?1:600,easing:IO});
 p.remove();mood();busy=0};

/* ---------- start: the logo opens, then rises above the two doors ---------- */
const intro=async()=>{S=base();stack=[['splash']];boot();$('app').classList.add('on');busy=1;const l=box.querySelector('.splash img'),run=box;
 await an(l,[{clipPath:'inset(-10% 100% -10% 0)',opacity:.2},{clipPath:'inset(-10% 0 -10% 0)',opacity:1}],{duration:calm?1:1250,easing:'cubic-bezier(.5,0,.3,1)',delay:200});await wait(450);if(run!=box)return;
 const a=l.getBoundingClientRect(),z=box.getBoundingClientRect().width/box.offsetWidth;stack=[['pick']];const n=el(html(S,cur()));top().replaceWith(n);const g=n.querySelector('.lg'),b=g.getBoundingClientRect();
 an(g,[{transform:`translateY(${(a.top+a.height/2-b.top-b.height/2)/z}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:calm?1:820,easing:IO});
 n.querySelectorAll('h1,.sub,.fam,.txt').forEach(e=>an(e,[{opacity:0},{opacity:1}],{delay:calm?0:620,duration:500}));
 await Promise.all([...n.querySelectorAll('.door')].map((e,k)=>an(e,[{opacity:0,transform:'translateY(90px)'},{opacity:1,transform:'none'}],{delay:calm?0:380+k*130,duration:calm?1:760}).then(()=>e.getAnimations().forEach(x=>x.cancel()))));if(run==box)busy=0};

const mail=()=>/^\S+@\S+\.\S+$/.test(S.em);
const submit=async(bad,then)=>{if(S.busy)return;document.activeElement?.blur?.();if(S.off)return toast('bad','لا يوجد اتصال بالإنترنت|You’re offline','تحقق من الشبكة ثم حاول مرة أخرى.|Check your network and try again.');S.err='';if(bad=='em'){S.err=bad;return patch()}S.busy=1;patch();await wait(1100);S.busy=0;if(bad){S.err=bad;return patch()}then()};
const inside=async()=>{S.mode='load';S.seen.home=1;stack=[['home']];await show('up');await wait(800);if(S.mode=='load'){S.mode='';patch();count()}if(!S.ask){S.ask=1;await wait(1300);if(cur()[0]=='home'&&!box.querySelector('.shb,.tst')&&!S.push)sheet('perm')}};
const setLang=()=>{lang^=1;boot();live();tools()};
const A={back,close,retry(){S.mode='load';patch();wait(900).then(()=>{S.mode='';patch();tools();count()})},
 go(n,a){const f=()=>go(n,a);box.querySelector('.shb')?close().then(f):f()},tab(k){S.mode=S.mode=='load'?'':S.mode;tab(k)},cps(){S.seg='cp';S.seen.offers=1;tab('offers')},
 door(k,_,e){if(k=='das'){S.club=k;door(k,e.querySelector('.ph'),()=>{stack=[['pick'],['login']]})}else if(cur()[0]=='pick'){S.club=k;door(k,e.querySelector('.ph'),()=>{stack=[['pick'],['login']]})}else{S.club=k;door(k,e.querySelector('.ico'),()=>{stack=[['lux']]})}},
 todas(){S.club='das';S.seen.home=1;door('das',null,()=>{stack=[['home']]}).then(()=>toast('ok','أنت الآن في دسمان|You’re in Dasman now','بطاقتك وفواتيرك هنا.|Your card and receipts are here.'))},
 club(){stack=[['pick']];show('back')},tologin(){stack=[['pick'],['login']];show('back')},
 eye(){const f=top().querySelector('.f-pw,.f-np');S.show^=1;patch();top().querySelector('.f-pw,.f-np')?.focus()},
 login(){submit(!mail()?'em':S.pw.length<6?'pw':'',()=>S.club=='das'?inside():(stack=[['lux']],show('up')))},
 send(){submit(mail()?'':'em',()=>go('sent'))},resend(){toast('ok','أُرسلت الرسالة مرة أخرى|Sent again','قد تجدها في البريد غير المرغوب.|Check your spam folder too.')},
 savepw(){submit((S.np||'').length<8?'np':'',()=>{S.pw=S.np;S.np='';stack=[['pick'],['login']];show('back').then(()=>toast('ok','حُفظت كلمة المرور|Password saved','ادخل بها الآن.|Sign in with it now.'))})},
 lang(){const o=box.querySelector('.shb');setLang();if(o)toast('ok','اللغة الآن العربية|English is on','يمكنك تغييرها من حسابي.|Change it any time in Account.')},
 scan,newinv(){stack=[['invoices']];S.seen.invoices=1;S.mode='';go('inv',NEW.id)},
 seg(k){S.seg=k;S.mode=S.mode=='empty'?'':S.mode;patch()},cat(k){S.cat=k;patch()},cst(k){S.cst=k;patch()},clr(){S.q=S.cat='';patch()},
 sheet,read(){S.read=1;patch();toast('ok','كل الإشعارات مقروءة|All caught up','لا جديد الآن.|Nothing new for now.')},
 ntf(n,a){n=='inv'?go('inv',a):n=='offer'?go('offer',a):(S.seg='cp',S.seen.offers=1,tab('offers'))},
 pdf(){const o=box.querySelector('.tst');S.off?toast('bad'):o?.classList.contains('bad')?toast('ok'):toast('ok')},share(){toast('ok','نُسخ رابط الفاتورة|Receipt link copied','ألصقه في أي محادثة.|Paste it into any chat.')},tcp(){drop(box.querySelector('.tst'));A.cps()},
 push(){S.push^=1;patch();S.push?toast('ok','الإشعارات مفعّلة|Notifications on','ستصلك فواتيرك وكوبوناتك.|You’ll get receipts and coupons.'):toast('warn','الإشعارات متوقفة|Notifications off','لن نذكّرك قبل انتهاء كوبوناتك.|We won’t remind you before coupons end.')},
 pok(){S.push=1;close().then(()=>toast('ok','الإشعارات مفعّلة|Notifications on','ستصلك فواتيرك وكوبوناتك.|You’ll get receipts and coupons.'))},
 msg(){close().then(()=>toast('ok','وصلت رسالتك|Message sent','يرد الفريق عليك بالبريد.|The team will reply by email.'))},
 out(){close().then(()=>{const e=S.em;S=base();S.em=e;S.pw='';stack=[['pick'],['login']];show('back')})},
 del(){close().then(()=>{S=base();S.em=S.pw='';stack=[['pick']];show('fade').then(()=>toast('ok','حُذف حسابك|Account deleted','شكرًا لوقتك معنا.|Thank you for your time with us.'))})}};
$('app').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!box.contains(b)||busy)return;const [n,...a]=b.dataset.a.split(':');A[n]?.(a[0],a[1],b)});
$('app').addEventListener('input',e=>{const c=e.target.className;if(c=='f-em')S.em=e.target.value.trim();if(c=='f-pw')S.pw=e.target.value;if(c=='f-np')S.np=e.target.value;if(c=='f-q'){S.q=e.target.value;EN=lang;top().querySelector('.list').innerHTML=olist(S)}});
$('app').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches('.auth input'))top().querySelector('.auth .btn').click();if(e.key=='Escape')close()});

/* ---------- page tools ---------- */
const MD=[['','عادية'],['load','تحميل'],['empty','فاضية'],['error','خطأ']];
const tools=()=>{const h=`<h2>التوست</h2><div class="pbs">${[['ok','نجاح'],['bad','خطأ'],['warn','تنبيه']].map(([k,x])=>`<button class="pb" data-r="t:${k}">${x}</button>`).join('')}<button class="pb" data-r="off" aria-pressed="${!!S.off}">من غير إنترنت</button></div><h2>حالة الشاشة</h2><div class="pbs">${MD.map(([k,x])=>`<button class="pb" data-r="m:${k}" aria-pressed="${S.mode==k}">${x}</button>`).join('')}</div><h2>جرّب</h2><div class="pbs"><button class="pb" data-r="scan">المحل يمسح البطاقة</button><button class="pb" data-r="door">افتح باب دسمان</button><button class="pb" data-r="lang">${lang?'العربية':'English'}</button><button class="pb" data-r="start">من البداية</button></div>`;$('ctl').innerHTML=h;$('ctl2').innerHTML=h};
const INS=new Set(['home','offers','invoices','save','notifs']);
const ready=()=>{busy=0;box.querySelectorAll('.ptl,.shd,.shb').forEach(x=>x.remove())};
const R={t:k=>toast(k),off(){S.off^=1;patch();live();S.off?toast('off'):toast('back')},m(k){S.mode=k;if(!INS.has(cur()[0])){S.club='das';stack=[['home']];ready()}if(k=='empty'&&cur()[0]=='home')stack=[['invoices']];S.seen={home:1,offers:1,invoices:1};patch()},scan(){S.mode='';S.club='das';ready();if(cur()[0]!='card'){stack=[['home']];patch()}scan()},
 door(){S.mode='';ready();stack=[['pick']];patch();wait(350).then(()=>A.door('das',0,top().querySelectorAll('.door')[1]))},lang:setLang,start(){intro()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){const[k,v]=b.dataset.r.split(':');$('tl').hidden=true;const f=()=>{R[k](v);tools()};if(document.body.dataset.v!='app'){location.hash='app-view';setTimeout(f,60)}else f()}else if(e.target==$('tl'))$('tl').hidden=true});
$('opt').onclick=()=>{tools();$('tl').hidden=!$('tl').hidden};

/* ---------- gallery ---------- */
const D={seen:{home:1,offers:1,invoices:1},push:1},f=(l,r,s={},x={})=>({l,r,s,...x});
const G=[['الدخول',[f('فتح التطبيق',['splash']),f('اختيار النادي',['pick']),f('الدخول إلى دسمان',['login']),f('الدخول إلى لاكجري',['login'],{club:'lux'}),f('جارٍ التحقق',['login'],{busy:1}),f('بيانات غير صحيحة',['login'],{err:'pw'}),f('نسيت كلمة المرور',['forgot']),f('راجع بريدك',['sent']),f('كلمة مرور جديدة',['newpw'],{np:'dasman-new'}),f('إذن الإشعارات',['home'],{},{sh:['perm']})]],
['الرئيسية والبطاقة',[f('الرئيسية',['home']),f('الرئيسية، تحميل',['home'],{mode:'load'}),f('البطاقة والرمز',['card']),f('المحل قرأ الرمز',['card'],{scan:1}),f('تم تطبيق الخصم',['done']),f('البطاقة من غير إنترنت',['card'],{off:1}),f('عضوية منتهية',['card'],{exp:1})]],
['العروض والكوبونات',[f('العروض',['offers']),f('العروض، تحميل',['offers'],{mode:'load'}),f('لا نتائج للبحث',['offers'],{q:'سينما'}),f('تفاصيل خصم ثابت',['offer','o1']),f('تفاصيل كوبون',['offer','o5']),f('كوبوناتي',['offers'],{seg:'cp'}),f('كوبونات مستخدمة',['offers'],{seg:'cp',cst:'used'}),f('استخدام كوبون',['offers'],{seg:'cp'},{sh:['coupon','c2']}),f('لا توجد كوبونات',['offers'],{seg:'cp',mode:'empty'})]],
['الفواتير والتوفير',[f('الفواتير',['invoices']),f('الفواتير، تحميل',['invoices'],{mode:'load'}),f('لا توجد فواتير',['invoices'],{mode:'empty'}),f('تعذّر التحميل',['invoices'],{mode:'error'}),f('تفاصيل الفاتورة',['inv','0']),f('عدّاد التوفير',['save']),f('التوفير قبل أول خصم',['save'],{mode:'empty'})]],
['الإشعارات والحساب',[f('الإشعارات',['notifs']),f('لا توجد إشعارات',['notifs'],{mode:'empty'}),f('حسابي',['me']),f('التبديل بين الناديين',['me'],{},{sh:['switch']}),f('الوصول إلى لاكجري',['lux'],{club:'lux'}),f('بياناتي',['me'],{},{sh:['info']}),f('اللغة',['me'],{},{sh:['lang']}),f('المساعدة',['me'],{},{sh:['help']}),f('الخصوصية والشروط',['me'],{},{sh:['priv']}),f('تسجيل الخروج',['me'],{},{sh:['out']}),f('حذف الحساب',['me'],{},{sh:['del']})]],
['التوست',[f('نجاح',['inv','0'],{},{ts:'ok'}),f('خطأ',['inv','0'],{},{ts:'bad'}),f('تنبيه',['home'],{},{ts:'warn'}),f('من غير إنترنت',['invoices'],{off:1},{ts:'off'}),f('عاد الاتصال',['home'],{},{ts:'back'})]]];
const FL=G.flatMap(g=>g[1]);let gen=0;
const paint=(h,x)=>{EN=gen;const s={...base(),sec:42,...D,...x.s};h.innerHTML=`<div class="fr"><div class="app" dir="${EN?'ltr':'rtl'}">${html(s,x.r)}${x.sh?`<div class="shd"></div><div class="shb das">${SH[x.sh[0]](s,x.sh[1])}</div>`:''}${x.ts?toastH(...TT[x.ts]):''}</div>${bars(LIGHT.has(x.r[0]))}</div>`;h.firstChild.inert=true;h.style.setProperty('--h',844);
 const c=h.querySelector('.sc');if(c&&!x.sh&&!x.ts&&x.r[0]!='done'){const d=c.scrollHeight-c.clientHeight;if(d>4)h.style.setProperty('--h',844+d)}EN=lang};
const gallery=()=>{let k=0;$('gal').innerHTML=G.map(([n,l])=>`<h3>${n}</h3><div class="gs">${l.map(x=>`<figure class="fg"><button class="hold" data-f="${k++}" aria-label="${x.l}"></button><figcaption>${x.l}</figcaption></figure>`).join('')}</div>`).join('');
};
// frames fill a few at a time so the prototype stays smooth
const fill=()=>{const l=[...document.querySelectorAll('.hold:empty')].slice(0,6);if(!l.length||!l[0].offsetWidth)return;l.forEach(h=>paint(h,FL[h.dataset.f]));setTimeout(fill,40)};
$('gal').onclick=e=>{const b=e.target.closest('.hold');if(!b)return;const x=FL[b.dataset.f];S={...base(),...D,...x.s};if(x.r[0]=='save'&&S.mode)S.mode='empty';stack=x.r[0]=='pick'||x.r[0]=='splash'?[['pick']]:['login','forgot','sent','newpw'].includes(x.r[0])?[['pick'],['login'],...(x.r[0]=='login'?[]:[[...x.r]])]:['home','offers','invoices','me','lux'].includes(x.r[0])?[[...x.r]]:[['home'],[...x.r]];S.busy=0;busy=0;boot();live();tools();location.hash='app-view';route();if(x.sh)sheet(...x.sh);if(x.ts)toast(x.ts)};
$('gen').onclick=()=>{gen^=1;$('gen').setAttribute('aria-pressed',!!gen);const y=scrollY;gallery();fill();scrollTo(0,y)};

/* ---------- page ---------- */
const route=()=>{const h=location.hash=='#screens'?'all':'app';document.body.dataset.v=h;document.querySelectorAll('.bar a').forEach(a=>a.hash==(h=='all'?'#screens':'#app-view')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(h=='app')scrollTo(0,0);else{fill();$('screens').scrollIntoView()}};
document.querySelectorAll('.bar a').forEach(a=>a.onclick=()=>{if(a.hash==location.hash)route()});
addEventListener('hashchange',route);
const size=()=>document.documentElement.style.setProperty('--dz',Math.min(1,Math.max(.62,(innerHeight-84)/868)).toFixed(3));size();addEventListener('resize',size);
const start=d=>{tools();gallery();route();setTimeout(fill,2600);if(d?.st){S={...base(),...d.s};stack=d.st;lang=d.l|0;boot();live()}else intro()};
const h=window.claude?.hot;h?.snapshot?.(()=>{const{pw,np,busy:_,scan:__,...s}=S;if(s.mode=='load')s.mode='';return{s,st:stack[0][0]=='splash'?[['pick']]:stack,l:lang}});
h?.ready?h.ready(start):start(h?.data);
window.PROTO={toast,tools,get S(){return S}};
}
