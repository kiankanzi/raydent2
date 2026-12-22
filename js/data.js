'use strict';
// Prototype only: all data lives in this browser. No SMS, payment or server.
const KEY='raydent-flow-5',$=s=>document.querySelector(s);
const fa=n=>Math.round(+n||0).toLocaleString('fa-IR'),fa1=n=>(+n||0).toLocaleString('fa-IR',{maximumFractionDigits:1}),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const en=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).trim(),num=s=>Math.max(0,Math.round(+en(s).replace(/[^\d.]/g,'')||0));
const norm=s=>String(s??'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim().toLowerCase();
const day=t=>new Date(t).toLocaleDateString('fa-IR',{year:'numeric',month:'long',day:'numeric'});
// 1406/02/15 in the Persian calendar becomes 2027-05-05, empty text stays empty, and an impossible date gives null
const JF=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
const fromJal=s=>{s=en(s);if(!s)return'';const m=s.match(/^(1[34]\d\d)[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);if(!m)return null;const[y,mo,d]=m.slice(1).map(Number),t=Date.UTC(y+621,2,21)+((mo-1)*30+Math.min(mo-1,6)+d-1)*864e5;for(let i=-3;i<4;i++){const x=new Date(t+i*864e5),o=Object.fromEntries(JF.formatToParts(x).map(p=>[p.type,parseInt(p.value)]));if(o.year===y&&o.month===mo&&o.day===d)return x.toISOString().slice(0,10)}return null};
const enc=encodeURIComponent,dec=s=>{try{return decodeURIComponent(s||'')}catch{return''}};
const slugify=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,80);
// Only web addresses and links inside this site may be saved, never scripts
const safeUrl=u=>{u=String(u??'').trim();return/^(https?:\/\/|#\/|\/(?!\/)|mailto:|tel:)/i.test(u)?u:''};

const seed=()=>{const D=864e5,now=Date.now(),B='<p>',E='</p>';return{me:null,code:null,cart:{},use:true,n:1001,
set:{survey:true,ship:45000,bt:'محصول مناسب خودتان را پیدا کنید',bd:'به چند پرسش کوتاه جواب بدهید و فهرست پیشنهادی بگیرید.',bb:'تکمیل فرم'},
cats:['خمیردندان','مسواک','نخ دندان','دهان‌شویه','بین‌دندانی','کودک'].map((n,i)=>({id:i+1,n,d:'',img:0})),
brands:['رایدنت','برند نمونهٔ یک','برند نمونهٔ دو'].map((n,i)=>({id:i+1,n})),
treats:['ایمپلنت','ارتودنسی','جراحی لثه','سفید کردن دندان','جرم‌گیری'].map((n,i)=>({id:i+1,n})),
media:[...[1,2,3,4,5,6,7,8,9].map(k=>({id:k,n:'محصول نمونه '+k,alt:'',w:1024,h:1024,ws:[320,640,1024],src:'images/products/'+k})),{id:10,n:'تصویر صفحهٔ اصلی',alt:'خمیردندان، مسواک، نخ دندان و دهان‌شویه روی سکوی سبز روشن',w:1152,h:864,ws:[640,1152],src:'images/hero'},{id:11,n:'بستهٔ کلینیک',alt:'پاکت سفید با مسواک و خمیردندان',w:1152,h:864,ws:[640,1152],src:'images/clinic'}],
products:[[1,'خمیردندان ضدحساسیت',1,185000,120000,'sens',1,[4,5],'۱۹ × ۵ × ۴ سانتی‌متر','۱۲۰ گرم',159000],[2,'مسواک نرم',2,98000,55000,'gum daily',1,[1,3],'۱۹ × ۲ × ۲ سانتی‌متر','۱۸ گرم',0],[3,'نخ دندان نعنایی',3,120000,70000,'daily gum',2,[5],'۶ × ۵ × ۲ سانتی‌متر','۲۵ گرم',0],[4,'دهان‌شویهٔ بدون الکل',4,240000,150000,'gum',2,[1,3],'۲۰ × ۸ × ۵ سانتی‌متر','۵۳۰ گرم',0],[5,'مسواک بین‌دندانی',5,165000,95000,'ortho gum',3,[1,2],'۱۲ × ۷ × ۲ سانتی‌متر','۲۰ گرم',0],[6,'مسواک کودک',6,85000,45000,'kid',1,[],'۱۵ × ۲ × ۲ سانتی‌متر','۱۵ گرم',0],[7,'خمیردندان گیاهی لثه',1,155000,90000,'gum daily',3,[3,5],'۱۹ × ۵ × ۴ سانتی‌متر','۱۱۰ گرم',0],[8,'مسواک ارتودنسی',2,135000,80000,'ortho',2,[2],'۱۹ × ۲ × ۲ سانتی‌متر','۲۰ گرم',0],[9,'دهان‌شویهٔ گیاهی',4,220000,130000,'daily ortho',3,[2,5],'۲۰ × ۸ × ۵ سانتی‌متر','۵۲۰ گرم',198000]].map(a=>({id:a[0],n:a[1],cat:a[2],price:a[3],cost:a[4],need:a[5].split(' '),brand:a[6],treats:a[7],specs:[['ابعاد بسته',a[8]],['وزن',a[9]]],sale:a[10],imgs:[a[0]],over:'این متن نمونه است. معرفی واقعی محصول، کاربرد و روش مصرف آن را از پنل مدیریت بنویسید.',doc:a[0]<5?5:0,rel:a[0]===1?[2,3,4]:[],st:'',sd:'',on:true,stock:50,swap:({8:2,4:9})[a[0]]||0})),
clinics:[{id:1,n:'کلینیک نیک',stock:{1:12,2:20,3:8,5:3,9:5},debt:0},{id:2,n:'کلینیک مهر',stock:{1:4,6:10},debt:0}],
codes:[{code:'NIK10',clinic:1,on:true,rules:[{scope:'all',target:'',disc:10,type:'sale',share:10},{scope:'cat',target:4,disc:5,type:'profit',share:20}]},{code:'MEHR',clinic:2,on:true,rules:[{scope:'all',target:'',disc:0,type:'profit',share:25}]}],
users:[{id:1,n:'مدیر رایدنت',ph:'09120000001',role:'admin',log:[]},{id:2,n:'مسئول کلینیک نیک',ph:'09120000002',role:'partner',clinic:1,log:[]},{id:3,n:'دکتر آزمایشی',ph:'09120000003',role:'customer',doc:{no:'00000',ok:false},log:[]},{id:4,n:'مشتری آزمایشی',ph:'09120000004',role:'customer',log:[{t:'شارژ اولیهٔ آزمایشی',a:150000}]},{id:5,n:'دکتر نمونه',ph:'09120000005',role:'customer',doc:{no:'11111',ok:true},log:[]}],
orders:[],payouts:[],results:[],
reviews:[[1,4,5,'نظر نمونه برای دیدن ظاهر این بخش.',1],[1,5,4,'نظر نمونهٔ یک دندان‌پزشک تأییدشده.',0],[2,4,4,'نظر نمونه برای دیدن ظاهر این بخش.',1],[4,4,3,'نظر نمونه برای دیدن ظاهر این بخش.',1],[8,5,5,'نظر نمونهٔ یک دندان‌پزشک تأییدشده.',0]].map((a,i)=>({id:i+1,pid:a[0],uid:a[1],s:a[2],t:a[3],b:!!a[4],ok:true,at:now-(i+2)*D,re:''})),
menu:[{n:'محصولات',to:'page:shop',on:true,kids:[1,2,3,4,5,6].map(i=>({n:'',to:'cat:'+i,on:true}))},{n:'بر اساس درمان',to:'page:shop',on:true,kids:[1,2,3,4,5].map(i=>({n:'',to:'treat:'+i,on:true}))},{n:'',to:'cat:1',on:true,kids:[]},{n:'',to:'cat:2',on:true,kids:[]},{n:'مقاله‌ها',to:'page:articles',on:true,kids:[]}],
arts:[{t:'نخ دندان یا مسواک بین‌دندانی؟',ex:'هر دو برای تمیز کردن فاصلهٔ بین دندان‌ها هستند. اندازهٔ فاصله مشخص می‌کند کدام راحت‌تر است.',cover:5,by:5,kw:'مسواک بین‌دندانی',treats:[2,5],prods:[3,5],body:B+'مسواک معمولی به سطح بین دندان‌ها خوب نمی‌رسد. برای این قسمت نخ دندان یا مسواک بین‌دندانی لازم است.'+E+'<h2>چه زمانی نخ دندان؟</h2>'+B+'وقتی دندان‌ها نزدیک به هم هستند، نخ دندان راحت‌تر عبور می‌کند.'+E+'<h2>چه زمانی مسواک بین‌دندانی؟</h2>'+B+'وقتی فاصلهٔ بین دندان‌ها بیشتر است یا سیم ارتودنسی دارید، مسواک بین‌دندانی گزینهٔ راحت‌تری است. اندازهٔ مناسب را از دندان‌پزشک بپرسید.'+E+'<div data-p="5"></div>'},{t:'مراقبت از دندان‌ها در دورهٔ ارتودنسی',ex:'چند عادت ساده برای تمیز نگه داشتن اطراف براکت و سیم.',cover:8,by:5,kw:'ارتودنسی',treats:[2],prods:[8,5],body:B+'در دورهٔ ارتودنسی، غذا بیشتر اطراف براکت و سیم می‌ماند و تمیز کردن آن زمان بیشتری می‌خواهد.'+E+'<h2>بعد از هر وعده</h2><ul><li>دهان را با آب بشویید.</li><li>بالا و پایین براکت‌ها را مسواک بزنید.</li><li>زیر سیم را با مسواک بین‌دندانی تمیز کنید.</li></ul><h2>چه زمانی با ارتودنتیست تماس بگیرید؟</h2>'+B+'اگر براکت جدا شد یا سیم لثه را زخم کرد، منتظر نوبت بعدی نمانید.'+E},{t:'چه زمانی مسواک را عوض کنیم؟',ex:'نشانه‌های ساده‌ای که می‌گویند وقت خرید مسواک تازه رسیده است.',cover:2,by:5,kw:'مسواک',treats:[],prods:[2,8],body:B+'مسواک را معمولاً هر سه تا چهار ماه عوض می‌کنند. اگر موها زودتر باز یا خم شدند، منتظر این زمان نمانید.'+E+'<h2>نشانه‌های تعویض</h2><ul><li>موها به بیرون خم شده‌اند.</li><li>رنگ یا بوی مسواک تغییر کرده است.</li></ul><h2>نگهداری مسواک</h2>'+B+'بعد از هر بار استفاده آن را بشویید و ایستاده نگه دارید تا خشک شود.'+E}].map((a,i)=>({id:i+1,...a,slug:slugify(a.t),st:'',sd:a.ex,rev:0,noindex:false,state:'pub',at:now-(i+3)*D,up:now-(i+3)*D,old:[]}))}};
let S;try{S=JSON.parse(localStorage.getItem(KEY))||seed()}catch{S=seed()}
let ui={otp:null,sv:[],res:0,treat:'',dlg:'',pe:null,ae:null,shot:0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('حافظهٔ مرورگر پر است. تغییر آخر ذخیره نشد.')}};
const by=(l,id)=>l.find(x=>x.id==id),nid=l=>Math.max(0,...l.map(x=>x.id))+1;
const P=id=>by(S.products,id),U=id=>by(S.users,id),C=id=>by(S.clinics,id),me=()=>U(S.me),live=()=>S.products.filter(p=>p.on);
const isDoc=u=>!!u?.doc?.ok,docs=()=>S.users.filter(isDoc);
const bal=u=>u.log.reduce((a,x)=>a+x.a,0),pay=(u,a,t)=>u.log.push({t,a:Math.round(a)});
const code=()=>S.codes.find(c=>c.code===S.code&&c.on),clinic=()=>code()&&C(code().clinic);
// Most specific rule wins: product, then category, then whole shop
const rule=(p,c=code())=>c&&(c.rules.find(r=>r.scope==='product'&&r.target==p.id)||c.rules.find(r=>r.scope==='cat'&&r.target==p.cat)||c.rules.find(r=>r.scope==='all'));
const base=p=>p.sale>0&&p.sale<p.price?p.sale:p.price,price=(p,c=code())=>Math.round(base(p)*(1-(rule(p,c)?.disc||0)/100));
const comm=(p,c=code())=>{const r=rule(p,c);if(!r)return 0;const s=price(p,c);return Math.round(r.type==='sale'?s*r.share/100:r.type==='profit'?Math.max(0,s-p.cost)*r.share/100:Math.min(r.share,s))};
const split=()=>{const c=clinic(),pick=[],ship=[];for(const[id,q]of Object.entries(S.cart)){const p=P(id);if(!p?.on)continue;const k=Math.min(q,c?.stock[id]||0);if(k)pick.push({p,q:k});if(q>k)ship.push({p,q:q-k})}return{pick,ship}};
const sum=a=>a.reduce((x,l)=>x+price(l.p)*l.q,0),cartN=()=>Object.entries(S.cart).reduce((a,[id,q])=>a+(P(id)?.on?q:0),0);
const has=p=>p.on&&(p.stock||clinic()?.stock[p.id]);
const alt=p=>{const c=clinic();if(!c)return;const ok=x=>x?.on&&x.id!==p.id&&(c.stock[x.id]||0)>(S.cart[x.id]||0);const f=P(p.swap);return ok(f)?f:S.products.find(x=>x.cat===p.cat&&ok(x))};
const rates=id=>S.reviews.filter(r=>r.pid==id&&r.ok&&r.s),avg=id=>{const a=rates(id);return a.length?a.reduce((x,r)=>x+r.s,0)/a.length:0};
const bought=(uid,pid)=>S.orders.some(o=>o.uid===uid&&o.st!=='back'&&o.lines.some(l=>l.id==pid)),canRate=(u,pid)=>!!u&&(isDoc(u)||bought(u.id,pid));
let tt;const toast=t=>{$('#toast').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',3500)};

// Addresses: #/page/value/more?filters
const at=()=>{const[p,q='']=location.hash.replace(/^#\/?/,'').split('?'),[r='home',v='',w='']=p.split('/').filter(Boolean);return{r,v:dec(v),w:dec(w),q:new URLSearchParams(q)}};
const go=h=>{location.hash===h?draw():location.hash=h};
const catUrl=c=>'#/shop/'+enc(c.n);
const PAGES={shop:'همهٔ محصولات',articles:'مقاله‌ها',survey:'فرم انتخاب محصول',code:'کد کلینیک',account:'حساب کاربری'};
// Where a menu item points, and the name it takes when none is written
const link=to=>{const i=to.indexOf(':'),k=to.slice(0,i),v=to.slice(i+1),x=l=>by(l,v);if(k==='cat')return x(S.cats)&&{h:catUrl(x(S.cats)),n:x(S.cats).n};if(k==='treat')return x(S.treats)&&{h:'#/shop?treat='+v,n:x(S.treats).n};if(k==='brand')return x(S.brands)&&{h:'#/shop?brand='+v,n:x(S.brands).n};if(k==='art'){const a=x(S.arts);return a?.state==='pub'?{h:'#/a/'+enc(a.slug),n:a.t}:null}if(k==='page')return PAGES[v]&&{h:'#/'+v,n:PAGES[v]};if(k==='url')return safeUrl(v)&&{h:safeUrl(v),n:v}};

const NEED={sens:'دندان حساس',gum:'مراقبت از لثه',ortho:'ارتودنسی دارم',daily:'مراقبت روزانه',kid:'کودک'};
// Temporary questions. The final form is still to be designed.
const QUIZ=[['بیشتر دنبال چه هستید؟',[['sens','دندان حساس'],['gum','مراقبت از لثه'],['ortho','ارتودنسی دارم'],['daily','مراقبت روزانه']]],['این خرید برای چه کسی است؟',[['adult','بزرگسال'],['kid','کودک'],['both','هر دو']]],['درد مداوم یا خون‌ریزی طولانی لثه دارید؟',[['yes','بله'],['no','خیر']]],['بودجهٔ شما؟',[['low','تا ۳۰۰ هزار تومان'],['any','مهم نیست']]]];
const rec=(sv=ui.sv)=>{const[n,w,,b]=sv;let a=w==='kid'?live().filter(p=>p.need.includes('kid')||p.cat===3):live().filter(p=>p.need.includes(n)||(p.need.includes('daily')&&n!=='daily'&&p.cat===3)||(w==='both'&&p.need.includes('kid')));a=a.filter(has);if(clinic())a.sort((x,y)=>!!clinic().stock[y.id]-!!clinic().stock[x.id]);if(b==='low'){let t=0;a=a.filter(p=>t+price(p)<=300000&&(t+=price(p)))}return a};
