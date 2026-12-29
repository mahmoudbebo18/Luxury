// Screens. V.name(state, arg) returns the HTML of one screen. Every text is t('عربي|English').
let EN=0;
const t=s=>{const p=s.split('|');return p[EN]??p[0]};
const i=n=>`<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${IC[n]}</svg>`;
const fw=()=>i(EN?'caret-right':'caret-left'),bk=()=>i(EN?'arrow-left':'arrow-right');
const num=n=>n.toLocaleString('en-US');
const sar=(n,neg)=>{const v=`<bdi dir="ltr">${neg?'−':''}${num(n)}</bdi>`,c=`<small>${t('ر.س|SAR')}</small>`;return EN?c+' '+v:v+' '+c};
const V={},SH={};

/* ---------- sample data (invented) ---------- */
const ME={n:'فهد الكندري|Fahad Alkandari',f:'فهد|Fahad',no:'DSM-0142',em:'fahad@example.com',end:'30 سبتمبر 2027|30 Sep 2027'};
const CAT={cafe:['مقاهٍ|Cafés','coffee'],rest:['مطاعم|Restaurants','fork-knife'],hotel:['فنادق|Hotels','bed'],shop:['متاجر|Stores','bag']};
const P={cafe:'مقهى نموذجي|Sample café',rest:'مطعم نموذجي|Sample restaurant',hotel:'فندق نموذجي|Sample hotel',shop:'متجر نموذجي|Sample store'};
const OF=[
 {id:'o1',c:'cafe',pct:20,max:40,till:'31 مارس 2027|31 Mar 2027',im:'cafe'},
 {id:'o2',c:'rest',pct:15,max:100,till:'31 مارس 2027|31 Mar 2027',im:'rest'},
 {id:'o3',c:'hotel',pct:25,max:500,till:'30 يونيو 2027|30 Jun 2027',im:'hotel'},
 {id:'o4',c:'shop',pct:10,max:150,till:'28 فبراير 2027|28 Feb 2027',im:'shop'},
 {id:'o5',c:'rest',amt:50,min:150,once:1,till:'15 يناير 2027|15 Jan 2027',im:'rest2',cp:'c2'}];
const CP=[
 {id:'c1',c:'cafe',amt:20,min:60,till:'3 يناير|3 Jan',soon:1,s:'on'},
 {id:'c2',c:'rest',amt:50,min:150,till:'15 يناير|15 Jan',s:'on'},
 {id:'c3',c:'hotel',pct:30,till:'31 يناير|31 Jan',s:'on'},
 {id:'c4',c:'shop',amt:50,till:'19 ديسمبر|19 Dec',s:'used'},
 {id:'c5',c:'cafe',amt:30,till:'20 نوفمبر|20 Nov',s:'used'},
 {id:'c6',c:'rest',pct:15,till:'30 نوفمبر|30 Nov',s:'end'}];
// month, day, category, before, discount
const INV=[[12,28,'cafe',75,15],[12,24,'rest',240,36],[12,19,'shop',320,50,1],[12,11,'hotel',900,225],[12,5,'cafe',40,8],[11,27,'rest',180,27],[11,20,'cafe',95,30,1],[11,8,'shop',460,46],[10,30,'rest',300,45],[10,16,'cafe',60,12],[10,2,'hotel',640,160],[9,18,'shop',250,25]].map(([m,d,c,b,x,cp],k)=>({id:'DI-'+(10482-k*37),m,d,c,b,x,cp}));
const NEW={id:'DI-10519',m:12,d:29,c:'cafe',b:90,x:18};
const MO={12:'ديسمبر|December',11:'نوفمبر|November',10:'أكتوبر|October',9:'سبتمبر|September'};
const invs=s=>s.fresh?[NEW,...INV]:INV;
const sum=l=>l.reduce((a,v)=>a+v.x,0);
const day=v=>v.d+' '+t(MO[v.m]);
const NT=[
 {ic:'receipt',a:'وصلت فاتورة خصم جديدة|New discount receipt',b:'افتحها لترى ما وفّرته.|Open it to see what you saved.',w:'أمس|Yesterday',go:'inv:0',n:1},
 {ic:'ticket',a:'كوبون ينتهي خلال 5 أيام|A coupon ends in 5 days',b:'20 ر.س لدى مقهى نموذجي.|SAR 20 at Sample café.',w:'أمس|Yesterday',go:'offers:cp',n:1},
 {ic:'tag',a:'عرض جديد في الفنادق|New hotel offer',b:'خصم 25% في كل زيارة.|25% off every visit.',w:'22 ديسمبر|22 Dec',go:'offer:o3'},
 {ic:'ticket',a:'أُضيف كوبون إلى حسابك|A coupon was added',b:'50 ر.س لدى مطعم نموذجي.|SAR 50 at Sample restaurant.',w:'15 ديسمبر|15 Dec',go:'offers:cp'}];

/* ---------- shared parts ---------- */
const top_=(x,r='<i></i>')=>`<div class="top"><button class="cir tap" data-a="back" aria-label="${t('رجوع|Back')}">${bk()}</button><b>${x}</b>${r}</div>`;
const tabs=k=>{const b=(n,ic,x)=>`<button data-a="tab:${n}" ${k==n?'aria-current="page"':''}>${i(ic)}${t(x)}</button>`;
 return `<nav class="tb">${b('home','house','الرئيسية|Home')}${b('offers','tag','العروض|Offers')}<button class="mid tap" data-a="go:card"><i><span>${i('qr-code')}</span></i><em>${t('بطاقتي|My card')}</em></button>${b('invoices','receipt','الفواتير|Receipts')}${b('me','user','حسابي|Account')}</nav>`};
const lay=(cls,h)=>`<div class="lay ${cls}">${h}</div>`;
const page=(tab,h)=>lay('das hastb',`<div class="sc">${h}</div>${tabs(tab)}`);
const sub=h=>lay('das',`<div class="sc">${h}</div>`);
const big=(ic,x='')=>`<div class="big ${x}"><span>${i(ic)}</span></div>`;
const emp=(ic,a,b,btn='')=>`<div class="emp">${big(ic,'lt')}<h2>${t(a)}</h2><p class="mut">${t(b)}</p>${btn}</div>`;
const fail=()=>emp('warning','تعذّر التحميل|Couldn’t load','لم يصل رد من الخادم. حاول مرة أخرى.|The server didn’t answer. Please try again.',`<button class="btn tap" data-a="retry">${t('إعادة المحاولة|Try again')}</button>`);
const sk=(w,h,r=12,x='')=>`<div class="sk" style="width:${w};height:${h}px;border-radius:${r}px;${x}"></div>`;
const skl=n=>`<div class="lsf">${Array(n).fill(`<div class="li"><div class="sk" style="width:44px;height:44px;border-radius:50%;flex:none"></div><div class="grow">${sk('52%',14)}${sk('34%',12,6,'margin-top:9px')}</div>${sk('56px',14)}</div>`).join('')}</div>`;
const cval=c=>c.pct?`<span dir="ltr">${c.pct}%</span><small>${t('خصم|off')}</small>`:`${c.amt}<small>${t('ر.س|SAR')}</small>`;
const otl=o=>o.pct?t(`خصم ${o.pct}% على فاتورتك|${o.pct}% off your bill`):t(`خصم ${o.amt} ر.س على فاتورتك|SAR ${o.amt} off your bill`);
const kind=o=>o.once?i('ticket')+t('كوبون لمرة واحدة|One-time coupon'):i('repeat')+t('كل زيارة|Every visit');
const ofc=o=>`<button class="of tap" data-a="go:offer:${o.id}"><span class="im"><img src="img/${o.im}.webp" alt=""><span class="kd">${kind(o)}</span></span><b>${otl(o)}</b><span class="s">${t(P[o.c])}</span></button>`;
const cpc=c=>`<button class="cp ${c.s=='on'?'':'off'} tap" data-a="sheet:coupon:${c.id}"><span class="v">${cval(c)}</span><span class="t"><b>${t(P[c.c])}</b><span>${c.min?t(`للفواتير من ${c.min} ر.س|On bills from SAR ${c.min}`):t('على إجمالي الفاتورة|On the full bill')}</span><span class="${c.soon?'w':''}">${c.s=='used'?t('استُخدم في |Used on '):c.s=='end'?t('انتهى في |Ended on '):t('ينتهي في |Ends on ')}${t(c.till)}</span></span></button>`;
const stale=s=>s.off?`<div class="stl">${i('wifi-slash')}${t('آخر تحديث 8:14 م|Last updated 8:14 pm')}</div>`:'';

/* ---------- getting in ---------- */
V.splash=()=>lay('lux','<div class="splash"><img src="img/luxury.svg" alt="The Luxury Club"></div>');
V.pick=()=>{const d=(k,n,x)=>`<button class="door tap" data-a="door:${k}"><span class="ph"><img src="img/${k}-tall.webp" alt=""></span><span class="nm"><b>${t(n)}</b><span>${t(x)}</span></span></button>`;
 return lay('lux',`<div class="pick"><img class="lg" src="img/luxury.svg" alt="The Luxury Club"><h1>${t('اختر ناديك|Choose your club')}</h1><p class="sub">${t('الباب الذي تختاره يفتح على حسابك.|The door you choose opens your account.')}</p><div class="doors">${d('lux','لاكجري|Luxury','عضوية النادي الخاص|The private club')}${d('das','دسمان|Dasman','للطلبة الكويتيين في الرياض|For Kuwaiti students in Riyadh')}</div><p class="fam">${t('دسمان من عائلة لاكجري|Dasman is part of the Luxury family')}</p><button class="txt" style="align-self:center" data-a="lang">${EN?'العربية':'English'}</button></div>`)};
const CL={das:['دسمان|Dasman','dasman.webp'],lux:['لاكجري|Luxury','luxury.svg']};
const auth=(s,h,back,bt)=>lay(s.club,`<div class="ghd"><div class="e"></div><div class="p"><img class="bgp" src="img/${s.club}-wide.webp" alt=""></div><button class="bk tap" data-a="${back}">${bk()}${t(bt)}</button><div class="seal"><span><img src="img/${CL[s.club][1]}" alt="${t(CL[s.club][0])}"></span></div></div><div class="auth">${h}</div>`);
const fld=(k,ic,ph,v,er,o={})=>`<label class="fld ${er?'er shake':''}"><span class="bx">${i(ic)}<input class="f-${k}" type="${o.pw&&!o.show?'password':o.pw?'text':'email'}" dir="${o.pw||v?'ltr':'auto'}" style="text-align:${EN?'left':'right'}" value="${v}" placeholder="${t(ph)}" aria-label="${t(ph)}" autocomplete="off">${o.pw?`<button data-a="eye" type="button" aria-label="${t('إظهار كلمة المرور|Show password')}" style="font-size:20px;padding:12px 0">${i(o.show?'eye-slash':'eye')}</button>`:''}</span>${er?`<em role="alert">${t(er)}</em>`:''}</label>`;
const sub_=(s,a,x)=>`<button class="btn tap ${s.busy?'busy':''}" data-a="${a}">${s.busy?`<span class="spin" role="status" aria-label="${t('جارٍ التحقق|Checking')}"></span>`:t(x)}</button>`;
V.login=s=>auth(s,`<h1>${t(`أهلًا بك في ${t(CL[s.club][0])}|Welcome to ${t(CL[s.club][0])}`)}</h1><p class="sub">${t('ادخل بحسابك المسجّل في موقع النادي.|Use your account from the club’s website.')}</p>${fld('em','envelope-simple','البريد الإلكتروني|Email',s.em,s.err=='em'&&'اكتب بريدًا إلكترونيًا صحيحًا.|Enter a valid email.')}${fld('pw','lock','كلمة المرور|Password',s.pw,s.err=='pw'&&'البريد أو كلمة المرور غير صحيحة.|Wrong email or password.',{pw:1,show:s.show})}<button class="txt" style="align-self:flex-start;margin-bottom:8px" data-a="go:forgot">${t('نسيت كلمة المرور؟|Forgot password?')}</button>${sub_(s,'login','دخول|Sign in')}`,'club','تغيير النادي|Change club');
V.forgot=s=>auth(s,`<h1>${t('نسيت كلمة المرور؟|Forgot your password?')}</h1><p class="sub">${t('اكتب بريدك ونرسل لك رابطًا لتعيين كلمة جديدة.|Enter your email and we’ll send a link to set a new one.')}</p>${fld('em','envelope-simple','البريد الإلكتروني|Email',s.em,s.err=='em'&&'اكتب بريدًا إلكترونيًا صحيحًا.|Enter a valid email.')}<div style="height:6px"></div>${sub_(s,'send','إرسال الرابط|Send link')}`,'back','رجوع|Back');
V.sent=s=>auth(s,`<h1>${t('راجع بريدك|Check your email')}</h1><p class="sub">${t('إن كان البريد مسجّلًا لدينا فستصلك رسالة على|If this email is registered, a message is on its way to')}<br><b dir="ltr" style="color:var(--ink)">${s.em}</b></p><button class="btn tap" data-a="go:newpw">${t('فتح الرابط|Open the link')}</button><button class="btn q tap" style="margin-top:10px" data-a="resend">${t('إعادة الإرسال|Send again')}</button>`,'back','رجوع|Back');
V.newpw=s=>auth(s,`<h1>${t('كلمة مرور جديدة|New password')}</h1><p class="sub">${t('ثمانية أحرف أو أكثر.|Eight characters or more.')}</p>${fld('np','lock','كلمة المرور الجديدة|New password',s.np||'',s.err=='np'&&'الكلمة قصيرة، أكمل ثمانية أحرف.|Too short, use at least eight characters.',{pw:1,show:s.show})}<div style="height:6px"></div>${sub_(s,'savepw','حفظ|Save')}`,'tologin','رجوع للدخول|Back to sign in');

/* ---------- inside Dasman ---------- */
const mcard=(s,x)=>`<button class="mc tap" data-a="go:card"><span class="g"></span><span class="f"><img src="img/das-tall.webp" alt=""></span><img class="lgo" src="img/dasman-light.webp" alt="${t('دسمان|Dasman')}"><span class="who"><b>${t(ME.n)}</b><span dir="ltr">${ME.no}</span></span><span class="st"><b>${s.exp?t('منتهية|Expired'):t('سارية|Active')}</b>${s.exp?'':t('حتى |until ')+t(ME.end)}</span></button>`;
V.home=s=>{const hd=`<div class="hh"><button class="sw tap" data-a="sheet:switch" aria-label="${t('تبديل النادي|Switch club')}"><img src="img/dasman.webp" alt="${t('دسمان|Dasman')}">${i('caret-down')}</button><button class="cir tap ${s.read?'':'dot'}" data-a="go:notifs" aria-label="${t('الإشعارات|Notifications')}">${i('bell')}</button></div>`;
 if(s.mode=='load')return page('home',hd+sk('58%',30,12,'margin-bottom:20px')+sk('100%',218,26)+`<div style="height:16px"></div>`+sk('100%',106,26)+sk('34%',22,10,'margin:36px 0 18px')+`<div class="hs">${sk('232px',160,24)}${sk('232px',160,24)}</div>`);
 if(s.mode=='error')return page('home',hd+fail());
 const l=invs(s);
 return page('home',hd+stale(s)+`<h1 style="margin-bottom:16px">${t('مساء الخير يا فهد|Good evening, Fahad')}</h1>${mcard(s)}
 <button class="sf row tap" style="width:100%;margin-top:16px" data-a="go:save"><span class="grow"><span class="mut">${t('وفّرت مع دسمان|Saved with Dasman')}</span><span class="num" style="display:block" data-cnt>${sar(sum(l))}</span></span>${fw()}</button>
 <div class="sec"><h2>${t('عروض مختارة|Picked offers')}</h2><button class="txt" data-a="tab:offers">${t('كل العروض|All offers')}</button></div><div class="hs">${OF.slice(0,4).map(ofc).join('')}</div>
 <div class="sec"><h2>${t('ينتهي قريبًا|Ending soon')}</h2><button class="txt" data-a="cps">${t('كوبوناتي|My coupons')}</button></div>${cpc(CP[0])}`)};

const qr=k=>{const q=qrcode(0,'M');q.addData('DASMAN-DEMO-'+k);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${t('رمز البطاقة|Card code')}"><path fill="currentColor" d="${d}"/></svg>`};
const left=n=>EN?`New code in ${n} s`:'يتجدد الرمز بعد '+(n==1?'ثانية':n==2?'ثانيتين':n<11?n+' ثوانٍ':n+' ثانية');
V.card=s=>{const n=s.sec??42,m=(ic,x)=>`<span class="q msg">${ic}${t(x)}</span>`;
 const q=s.off?m(i('wifi-slash'),'الرمز يحتاج إلى اتصال بالإنترنت|The code needs an internet connection'):s.exp?m(i('lock'),'عضويتك منتهية|Your membership has expired'):s.scan?m('<span class="spin"></span>','قرأ المحل رمزك|The store read your code'):`<span class="q">${qr(s.qk||'A1')}</span>`;
 const on=!s.off&&!s.exp&&!s.scan;
 return lay('das',`<div class="live"><div class="top"><button class="cir tap" data-a="back" aria-label="${t('رجوع|Back')}">${bk()}</button><b>${t('بطاقتي|My card')}</b><i></i></div><img class="lgo" src="img/dasman-light.webp" alt="${t('دسمان|Dasman')}"><button class="ring" ${on?'data-a="scan"':''} aria-label="${t('رمز البطاقة|Card code')}"><svg viewBox="0 0 200 200"><circle class="bgc" cx="100" cy="100" r="90"/><circle class="tr" cx="100" cy="100" r="97"/>${on?`<circle class="pg" cx="100" cy="100" r="97" pathLength="60" stroke-dasharray="60" stroke-dashoffset="${60-n}"/>`:''}</svg>${q}</button><p class="tm">${on?left(n):s.off?t('يعود الرمز تلقائيًا عند عودة الاتصال.|The code returns once you’re back online.'):s.exp?t('للاستفسار تواصل مع إدارة النادي.|Contact the club’s team for help.'):t('بانتظار تأكيد الخصم…|Waiting for the discount…')}</p><div class="who"><b>${t(ME.n)}</b><span><bdi dir="ltr">${ME.no}</bdi> · ${s.exp?t('منتهية|Expired'):t('سارية|Active')}</span></div></div>`)};
V.done=()=>lay('das',`<div class="sc" style="display:flex;flex-direction:column;padding-bottom:calc(20px + var(--sb))"><div style="margin:auto 0;padding-bottom:18px"><div class="orb pop"><span><span class="num">${sar(NEW.x)}</span><small>${t('وفّرتها الآن|saved just now')}</small></span></div><h1 style="text-align:center;margin-top:24px">${t('تم تطبيق الخصم|Discount applied')}</h1><p class="mut" style="text-align:center;margin-bottom:18px">${t(P.cafe)}</p><div class="lsf"><div class="kv"><span>${t('قبل الخصم|Before')}</span><b>${sar(90)}</b></div><div class="kv"><span>${t('بعد الخصم|After')}</span><b>${sar(72)}</b></div></div></div><button class="btn tap" data-a="newinv">${t('عرض الفاتورة|View receipt')}</button><button class="btn q tap" style="margin-top:10px;flex:none" data-a="tab:home">${t('إغلاق|Close')}</button></div>`);

const olist=s=>{const q=(s.q||'').trim(),l=OF.filter(o=>(!s.cat||o.c==s.cat)&&(!q||(t(P[o.c])+otl(o)).toLowerCase().includes(q.toLowerCase())));return l.length?l.map(ofc).join(''):emp('magnifying-glass','لا توجد نتائج|No results','جرّب كلمة أخرى أو تصنيفًا آخر.|Try another word or category.',`<button class="btn q tap" data-a="clr">${t('عرض كل العروض|Show all offers')}</button>`)};
V.offers=s=>{const cp=s.seg=='cp',st=s.cst||'on',hd=`<h1 style="margin-bottom:16px">${cp?t('كوبوناتي|My coupons'):t('العروض|Offers')}</h1><div class="seg"><button data-a="seg:of" aria-pressed="${!cp}">${t('العروض|Offers')}</button><button data-a="seg:cp" aria-pressed="${cp}">${t('كوبوناتي|My coupons')}</button></div>`;
 if(s.mode=='load')return page('offers',hd+(cp?Array(3).fill(sk('100%',104,24,'margin-bottom:12px')).join(''):sk('100%',52,26,'margin-bottom:24px')+[1,2].map(()=>sk('100%',240,24)+sk('60%',18,8,'margin:14px 0 8px')+sk('36%',14,7,'margin-bottom:26px')).join('')));
 if(s.mode=='error')return page('offers',hd+fail());
 if(cp){const l=s.mode=='empty'?[]:CP.filter(c=>c.s==st),b=(k,x)=>`<button class="ch" data-a="cst:${k}" aria-pressed="${st==k}">${t(x)}</button>`;
  return page('offers',hd+stale(s)+`<div class="row chs">${b('on','متاحة|Available')}${b('used','مستخدمة|Used')}${b('end','منتهية|Ended')}</div>`+(l.length?l.map(cpc).join(''):emp('ticket','لا توجد كوبونات|No coupons','عندما يضيف النادي كوبونًا لك ستجده هنا.|Coupons the club adds for you will appear here.',`<button class="btn tap" data-a="seg:of">${t('تصفّح العروض|Browse offers')}</button>`)))}
 if(s.mode=='empty')return page('offers',hd+emp('tag','لا توجد عروض الآن|No offers right now','سنخبرك عند إضافة أول عرض.|We’ll tell you when the first one arrives.'));
 const ch=(k,x)=>`<button class="ch" data-a="cat:${k}" aria-pressed="${(s.cat||'')==k}">${t(x)}</button>`;
 return page('offers',hd+stale(s)+`<div class="sea">${i('magnifying-glass')}<input class="f-q" value="${(s.q||'').replace(/["<&]/g,'')}" placeholder="${t('ابحث في العروض|Search offers')}" aria-label="${t('ابحث في العروض|Search offers')}"></div><div class="hs chs">${ch('','الكل|All')}${Object.entries(CAT).map(([k,v])=>ch(k,v[0])).join('')}</div><div class="list">${olist(s)}</div>`)};
V.offer=(s,id)=>{const o=OF.find(x=>x.id==id),kv=(a,b)=>`<div class="kv"><span>${t(a)}</span><b>${b}</b></div>`;
 return lay('das',`<div class="sc" style="padding-bottom:128px"><div class="oh"><div class="e"></div><div class="p"><img src="img/${o.im}.webp" alt=""></div><button class="cir tap" data-a="back" aria-label="${t('رجوع|Back')}">${bk()}</button><div class="val"><span>${cval(o)}</span></div></div><div style="height:66px"></div><h1>${otl(o)}</h1><p class="mut" style="margin-bottom:18px">${t(P[o.c])}</p><div class="lsf">${kv('الاستخدام|Use',o.once?t('كوبون لمرة واحدة|One-time coupon'):t('خصم ثابت كل زيارة|Every visit'))}${o.max?kv('أعلى خصم|Maximum discount',sar(o.max)):kv('أقل فاتورة|Minimum bill',sar(o.min))}${kv('ساري حتى|Valid until',t(o.till))}</div><h2 style="margin:26px 0 4px">${t('كيف تستخدمه|How to use it')}</h2><p class="mut">${t('اعرض رمز بطاقتك على المحل قبل الدفع. يمسحه الموظف ويُطبَّق الخصم، ثم تصلك فاتورة الخصم هنا.|Show your card code before paying. Staff scan it, the discount is applied, and the receipt arrives here.')}</p></div><div class="cta"><button class="btn tap" data-a="go:card">${i('qr-code')}${t('اعرض بطاقتك|Show your card')}</button></div>`)};

const invr=(v,k)=>`<button class="li" data-a="go:inv:${v.id}"><span class="ico">${i(CAT[v.c][1])}</span><span class="grow"><b>${t(P[v.c])}</b><span class="s">${day(v)}${v.cp?t(' · كوبون| · Coupon'):''}</span></span><span class="am"><b>${sar(v.b-v.x)}</b><span class="s">${t('وفّرت |saved ')}${num(v.x)}</span></span></button>`;
V.invoices=s=>{const hd=`<h1 style="margin-bottom:4px">${t('الفواتير|Receipts')}</h1>`;
 if(s.mode=='load')return page('invoices',hd+sk('40%',18,8,'margin:26px 0 14px')+skl(5));
 if(s.mode=='error')return page('invoices',hd+fail());
 if(s.mode=='empty')return page('invoices',hd+emp('receipt','لا توجد فواتير بعد|No receipts yet','أول خصم تستخدمه ستظهر فاتورته هنا.|Your first discount will show up here.',`<button class="btn tap" data-a="tab:offers">${t('تصفّح العروض|Browse offers')}</button>`));
 const l=invs(s);return page('invoices',hd+stale(s)+[12,11,10,9].map(m=>{const x=l.filter(v=>v.m==m);return `<div class="mh"><h2>${t(MO[m])}</h2><span>${t('وفّرت |Saved ')}${sar(sum(x))}</span></div><div class="lsf">${x.map(invr).join('')}</div>`}).join(''))};
V.inv=(s,id)=>{const v=invs(s).find(x=>x.id==id)||INV[+id||0];return sub(top_(t('فاتورة خصم|Discount receipt'))+`<div class="rc">${big(CAT[v.c][1])}<h2>${t(P[v.c])}</h2><p class="mut" style="margin-bottom:18px">${day(v)} 2026 · ${t('8:14 م|8:14 pm')}</p><div class="kv"><span>${t('قبل الخصم|Before discount')}</span><b>${sar(v.b)}</b></div><div class="kv"><span>${v.cp?t('الخصم (كوبون)|Discount (coupon)'):t(`الخصم (${v.x/v.b*100}%)|Discount (${v.x/v.b*100}%)`)}</span><b style="color:var(--ok)">${sar(v.x,1)}</b></div><div class="kv tot"><span>${t('بعد الخصم|After discount')}</span><b>${sar(v.b-v.x)}</b></div></div><p class="mut" style="text-align:center;font-size:13.5px;margin:16px 0 22px"><bdi dir="ltr">${v.id}</bdi><br>${t('فاتورة خصم غير ضريبية|Not a tax invoice')}</p><div class="row"><button class="btn tap" data-a="pdf">${i('download-simple')}${t('حفظ PDF|Save PDF')}</button><button class="btn q tap" data-a="share">${i('share-network')}${t('مشاركة|Share')}</button></div>`)};

V.save=s=>{const l=s.mode=='empty'?[]:invs(s);if(!l.length)return sub(top_(t('التوفير|Savings'))+`<div class="orb"><span><span class="num">${sar(0)}</span></span></div>`+`<div class="emp" style="padding-top:26px"><h2>${t('يبدأ العدّ مع أول خصم|Counting starts with your first discount')}</h2><p class="mut">${t('كل خصم تستخدمه يُضاف هنا تلقائيًا.|Every discount you use is added here.')}</p><button class="btn tap" data-a="tab:offers">${t('تصفّح العروض|Browse offers')}</button></div>`);
 const ms=[12,11,10,9].map(m=>[m,sum(l.filter(v=>v.m==m))]),mx=Math.max(...ms.map(x=>x[1])),cs=Object.keys(CAT).map(c=>[c,l.filter(v=>v.c==c)]).sort((a,b)=>sum(b[1])-sum(a[1]));
 return sub(top_(t('التوفير|Savings'))+`<div class="orb"><span><span class="num" data-cnt>${sar(sum(l))}</span><small>${t(`في ${l.length} ${l.length>10?'عملية':'عمليات'}|over ${l.length} visits`)}</small></span></div><p class="mut" style="text-align:center;margin-top:16px">${t('منذ سبتمبر 2026|Since September 2026')}</p><h2 style="margin:28px 0 10px">${t('حسب الشهر|By month')}</h2><div class="sf" style="padding:12px 18px">${ms.map(([m,x])=>`<div class="br"><span>${EN?t(MO[m]).slice(0,3):t(MO[m])}</span><span><i style="width:${x/mx*100}%"></i></span><b>${sar(x)}</b></div>`).join('')}</div><h2 style="margin:28px 0 10px">${t('حسب النوع|By category')}</h2><div class="lsf">${cs.map(([c,x])=>`<div class="li"><span class="ico">${i(CAT[c][1])}</span><b class="grow">${t(CAT[c][0])}</b><b>${sar(sum(x))}</b></div>`).join('')}</div>`)};

V.notifs=s=>{const hd=top_(t('الإشعارات|Notifications'));
 if(s.mode=='load')return sub(hd+skl(5));if(s.mode=='error')return sub(hd+fail());
 if(s.mode=='empty')return sub(hd+emp('bell','لا توجد إشعارات|No notifications','فواتيرك وكوبوناتك الجديدة ستصلك هنا.|New receipts and coupons will show up here.'));
 const r=x=>`<button class="li" data-a="ntf:${x.go}"><span class="ico">${i(x.ic)}</span><span class="grow"><b>${t(x.a)}</b><span class="s">${t(x.b)}</span><span class="s">${t(x.w)}</span></span>${x.n&&!s.read?`<span class="un"></span>`:''}</button>`;
 return sub(hd+`<div class="mh" style="margin-top:0;align-items:center"><h2>${t('جديد|New')}</h2>${s.read?'':`<button class="txt" data-a="read">${t('تحديد الكل كمقروء|Mark all as read')}</button>`}</div><div class="lsf">${NT.filter(x=>x.n).map(r).join('')}</div><div class="mh"><h2>${t('سابقًا|Earlier')}</h2></div><div class="lsf">${NT.filter(x=>!x.n).map(r).join('')}</div>`)};

V.me=s=>{const r=(a,ic,x,v='')=>`<button class="li" style="min-height:62px" data-a="${a}"><span class="ico">${i(ic)}</span><b class="grow">${t(x)}</b><span class="mut" style="font-size:14px">${v}</span>${fw()}</button>`;
 return page('me',`<div style="text-align:center;margin:6px 0 24px"><div class="av"><span>${t('ف|F')}</span></div><h1 style="font-size:23px">${t(ME.n)}</h1><p class="mut" dir="ltr" style="margin-bottom:10px">${ME.no}</p><span class="pill">${t('عضوية سارية|Active membership')}</span></div>
 <div class="lsf"><button class="li" data-a="sheet:switch"><span class="ico"><img src="img/das-tall.webp" alt=""></span><span class="grow"><b>${t('دسمان|Dasman')}</b><span class="s">${t('ناديك الحالي|Your current club')}</span></span><span style="color:var(--acc);font-weight:700">${t('تبديل|Switch')}</span></button></div>
 <div class="lsf" style="margin-top:14px">${r('sheet:info','identification-card','بياناتي|My details')}${r('cps','ticket','كوبوناتي|My coupons','3')}<button class="li" style="min-height:62px" role="switch" aria-checked="${!!s.push}" data-a="push"><span class="ico">${i('bell')}</span><b class="grow">${t('الإشعارات|Notifications')}</b><span class="tg"></span></button>${r('sheet:lang','globe','اللغة|Language',EN?'English':'العربية')}</div>
 <div class="lsf" style="margin-top:14px">${r('sheet:help','question','المساعدة|Help')}${r('sheet:priv','shield-check','الخصوصية والشروط|Privacy and terms')}${r('sheet:out','sign-out','تسجيل الخروج|Sign out')}</div>
 <button class="txt" style="display:block;margin:12px auto 0;color:var(--bad)!important" data-a="sheet:del">${t('حذف الحساب|Delete account')}</button>`)};

V.lux=()=>lay('lux',`<div class="ghd" style="height:46cqh;max-height:none"><div class="e"></div><div class="p"><img class="bgp" src="img/lux-wide.webp" alt="" style="object-position:35% 50%"></div><div class="seal"><span><img src="img/luxury.svg" alt="${t('لاكجري|Luxury')}"></span></div></div><div class="auth"><h1>${t('أهلًا بك في لاكجري|Welcome to Luxury')}</h1><p class="sub">${t('لاكجري من الداخل هو الجولة القادمة من التصميم.|The inside of Luxury is the next design round.')}</p><button class="btn tap" data-a="todas" style="margin-top:auto">${t('الانتقال إلى دسمان|Go to Dasman')}</button></div>`);

/* ---------- sheets ---------- */
const sbtn=(a,x,c='')=>`<button class="btn ${c} tap" data-a="${a}">${t(x)}</button>`;
SH.switch=()=>`<h2>${t('ناديك|Your club')}</h2><p class="mut">${t('عضويتك في كل نادٍ مستقلة ببطاقتها وفواتيرها.|Each club keeps its own card and receipts.')}</p><div class="lsf" style="margin-bottom:6px"><button class="li" data-a="close"><span class="ico" style="width:60px;height:60px"><img src="img/das-tall.webp" alt=""></span><span class="grow"><b>${t('دسمان|Dasman')}</b><span class="s"><bdi dir="ltr">${ME.no}</bdi></span></span><span class="pill">${t('أنت هنا|You’re here')}</span></button><button class="li" data-a="door:lux"><span class="ico" style="width:60px;height:60px" data-ph><img src="img/lux-tall.webp" alt=""></span><span class="grow"><b>${t('لاكجري|Luxury')}</b><span class="s"><bdi dir="ltr">LC-00128</bdi></span></span>${fw()}</button></div>`;
SH.coupon=(s,id)=>{const c=CP.find(x=>x.id==id);return `<div style="text-align:center"><div class="val" style="position:static;margin:0 auto 16px"><span>${cval(c)}</span></div><h2>${t(P[c.c])}</h2><p class="mut">${c.s=='on'?t('لمرة واحدة، حتى |One use, until ')+t(c.till):c.s=='used'?t('استُخدم في |Used on ')+t(c.till):t('انتهى في |Ended on ')+t(c.till)}${c.min?`<br>${t(`للفواتير من ${c.min} ر.س|On bills from SAR ${c.min}`)}`:''}</p></div>${c.s=='on'?sbtn('go:card','اعرض بطاقتك للاستخدام|Show your card to use it'):sbtn('close','إغلاق|Close','q')}`};
SH.perm=()=>`<div style="text-align:center">${big('bell')}<h2>${t('نخبرك بما يهمك فقط|Only what matters')}</h2><p class="mut">${t('فاتورة كل خصم، وكوبون جديد، وتذكير قبل انتهائه.|A receipt for each discount, new coupons, and a reminder before they end.')}</p></div>${sbtn('pok','تفعيل الإشعارات|Turn on notifications')}${sbtn('close','ليس الآن|Not now','q')}`;
SH.out=()=>`<h2>${t('تسجيل الخروج؟|Sign out?')}</h2><p class="mut">${t('ستحتاج إلى بريدك وكلمة المرور للعودة.|You’ll need your email and password to return.')}</p>${sbtn('out','تسجيل الخروج|Sign out')}${sbtn('close','إلغاء|Cancel','q')}`;
SH.del=()=>`<h2>${t('حذف الحساب نهائيًا؟|Delete your account for good?')}</h2><p class="mut">${t('تُحذف بياناتك وكوبوناتك وتتوقف بطاقتك في دسمان. لا يمكن التراجع عن ذلك.|Your details, coupons and Dasman card will be removed. This can’t be undone.')}</p>${sbtn('close','الاحتفاظ بالحساب|Keep my account')}${sbtn('del','حذف الحساب|Delete account','bad')}`;
SH.lang=()=>`<h2 style="margin-bottom:14px">${t('اللغة|Language')}</h2><div class="lsf" style="margin-bottom:6px">${[['العربية',0],['English',1]].map(([x,k])=>`<button class="li" style="min-height:62px" data-a="${EN==k?'close':'lang'}"><b class="grow">${x}</b>${EN==k?`<span style="color:var(--ok);font-size:20px">${i('check')}</span>`:''}</button>`).join('')}</div>`;
SH.info=()=>`<h2 style="margin-bottom:10px">${t('بياناتي|My details')}</h2><div class="lsf" style="margin-bottom:16px">${[['الاسم|Name',t(ME.n)],['البريد|Email',`<bdi dir="ltr">${ME.em}</bdi>`],['رقم العضوية|Member no.',`<bdi dir="ltr">${ME.no}</bdi>`],['سارية حتى|Valid until',t(ME.end)]].map(([a,b])=>`<div class="kv"><span>${t(a)}</span><b>${b}</b></div>`).join('')}</div>${sbtn('close','إغلاق|Close','q')}`;
SH.help=()=>`<h2>${t('المساعدة|Help')}</h2><p class="mut">${t('لم يُقبل الرمز؟ تأكد من الاتصال بالإنترنت وانتظر الرمز الجديد. وإن استمرت المشكلة راسل فريق النادي.|Code not accepted? Check your connection and wait for the next code. If it continues, message the club’s team.')}</p>${sbtn('msg','مراسلة الفريق|Message the team')}${sbtn('close','إغلاق|Close','q')}`;
SH.priv=()=>`<h2>${t('الخصوصية والشروط|Privacy and terms')}</h2><p class="mut">${t('يرى المحل اسمك وحالة عضويتك والخصم المتاح فقط. كل فاتورة تظهر لك وللمحل ولإدارة النادي.|Stores see only your name, membership status and available discount. Each receipt is visible to you, the store and the club’s team.')}</p>${sbtn('close','إغلاق|Close','q')}`;

/* ---------- toasts ---------- */
const TI={ok:'check',bad:'x',warn:'warning',off:'wifi-slash'};
const toastH=(k,a,b,act,run)=>`<div class="tst ${k}" role="${k=='bad'?'alert':'status'}"><span class="r"><svg class="o" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>${i(TI[k])}</span><div class="grow"><b>${t(a)}</b><span>${t(b)}</span></div>${act?`<button data-a="${run}">${t(act)}</button>`:''}</div>`;
const TT={ok:['ok','حُفظت الفاتورة|Receipt saved','تجدها في ملفات جوالك.|Find it in your phone’s files.'],
 bad:['bad','لم تُحفظ الفاتورة|Receipt not saved','تعذّر الوصول إلى الخادم.|Couldn’t reach the server.','إعادة|Retry','pdf'],
 warn:['warn','كوبونك ينتهي قريبًا|Your coupon ends soon','بقي 5 أيام على كوبون 20 ر.س.|5 days left on your SAR 20 coupon.','عرض|View','tcp'],
 off:['off','لا يوجد اتصال بالإنترنت|You’re offline','تعرض الشاشات آخر بيانات محفوظة.|Showing your last saved data.'],
 back:['ok','عاد الاتصال|Back online','بياناتك محدّثة الآن.|Everything is up to date.']};
