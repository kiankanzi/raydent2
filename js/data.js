'use strict';
// Prototype only: all data lives in this browser. No SMS, payment or server.
const KEY='raydent-flow-8',$=s=>document.querySelector(s);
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

// Every category has its own soft tone, warm from the brand orange or cool from the brand navy. A new category takes the next one, and the admin can change it.
const TINT=['#fbe5cb','#fdeed9','#dfe9f8','#d5e2f4','#fdeccf','#dbe4f1','#e8edf6','#f7e6d3'],tone=x=>TINT[(x?.c||0)%TINT.length],tint=id=>tone(by(S.cats,id));
// "busy" keeps the message, with the smile next to it, until the next one comes
// Other ways people write the same name. Only the search uses them, and the admin can change them.
const AKA={'The Doctors':'دکترز، داکترز',GUM:'گام، جی یو ام',Equate:'اکویت، ایکویت','Grind Guard':'گریند گارد','Spin Brush':'اسپین براش',OralB:'Oral-B، اورال بی، اورال‌بی',Tepe:'ته په، تپه',Kanka:'Kank-A، کانکا',Dynamiclear:'دینامی کلیر، داینامیکلیر',Crest:'کرست',Sensodyne:'سنسوداین، سنسودین',Colgate:'کلگیت، کولگیت',Confident:'کانفیدنت',Life:'لایف',Misswake:'میسویک، میس ویک',Joye:'جوی','شیائومی':'Xiaomi','بهسا':'Behsa','ایرشا':'Irsha','هینز':'Hinz',
'خلال دندان':'پیک، toothpick','دهانشویه':'دهان شویه، mouthwash','مسواک':'toothbrush','مسواک برقی':'electric toothbrush','خمیر دندان':'خمیردندان، toothpaste','نخ دندان':'floss، فلاس','واتر فلاسر':'واترجت، واتر جت، waterflosser','لوازم جانبی':'accessories',
'اطفال':'کودک، بچه، kids','ارتودنسی':'سیم، براکت، ortho','بیماری‌های لثه':'خونریزی لثه، gum','ایمپلنت و پروتز':'بریج، implant','زیبایی':'سفید کننده، سفیدی، whitening','ضد حساسیت‌ها':'دندان حساس، sensitive'};
// A type, brand or treatment, with everything the admin can define about it
const term=(n,i,o={})=>({id:i+1,n,en:'',aka:AKA[n]||'',d:'',over:'',img:0,c:i%TINT.length,on:true,home:true,slug:slugify(n),old:[],...blankSeo(),slot:'',...o});
// Which answers of the product finder lead to which product. Taken only from the titles, treatments and descriptions of the old shop.
// Left out on purpose: medicines (chlorhexidine, weekly fluoride), medium brushes, and products whose title and description disagree.
const FITS={28:'daily soft gum',32:'soft white',45:'soft white',3:'daily soft',58:'daily soft',59:'daily soft',60:'daily soft',27:'ortho',25:'implant',29:'implant',26:'kid6 soft',30:'kid6 soft',33:'kid3 soft',5:'kid3 soft',6:'kid3 soft',7:'kid3 soft',
40:'daily sens',18:'sens',23:'sens white',24:'gum',19:'gum sens',21:'gum breath',22:'white',48:'white',50:'white',17:'white',49:'daily',38:'breath',41:'breath',
2:'daily',8:'daily',9:'daily',13:'daily',34:'daily',52:'daily',53:'daily',14:'daily',36:'daily ortho',46:'daily implant ortho',47:'daily implant ortho',51:'daily implant ortho',11:'implant'};
// Mismatches between the title and the text of the old shop. Only the admin sees these notes, until they are marked as checked.
const CHECKS={15:'نام محصول «زد آفت دهانی» است ولی متن معرفی دربارهٔ ژل تبخال است. پیش از فروش حتماً با روی بسته مقایسه کنید.',42:'در نام محصول حجم ۴۰۰ میلی‌لیتر آمده و در متن ۲۰۰ میلی‌لیتر.',35:'در نام محصول برس «نرم» آمده و در متن «متوسط».',56:'شاید همان محصول شمارهٔ ۴۵ (Oral-B Pro-Flex نرم) باشد، با قیمتی خیلی متفاوت.',20:'نام محصول «ذغالی» است ولی متن معرفی دربارهٔ مدل Brilliance Pro است. در سایت قبلی دو کد داشت، ۲۰۰۰۵ در نام و ۲۰۰۰۲ در مشخصات. ۲۰۰۰۲ مال محصول دیگری است، پس ۲۰۰۰۵ ماند.',47:'بستهٔ ۸۰ عددی گران‌تر از بستهٔ ۹۰ عددی است. قیمت را بررسی کنید. بارکد آن هم در سایت قبلی درست ثبت نشده بود.',55:'موجودی سایت قبلی منفی بود و این‌جا صفر ثبت شد. کد پنج‌رقمی و بارکد هم نداشت.',7:'سن مناسب در متن محصول نیامده است.'};
// Overview text of the old shop: one paragraph per line, "# " starts a heading and "- " a list item. It becomes the same HTML the editor writes.
const rich=t=>String(t||'').split(/\n+/).filter(Boolean).map(x=>x.startsWith('# ')?`<h2>${esc(x.slice(2).replace(/:$/,''))}</h2>`:x.startsWith('- ')?`<li>${esc(x.slice(2))}</li>`:`<p>${esc(x)}</p>`).join('').replace(/(<li>.*?<\/li>)(?!<li>)/g,'$1</ul>').replace(/(^|<\/(?:p|h2|ul)>)<li>/g,'$1<ul><li>');
// A template never loads or runs what is inside it
const dom=h=>{const t=document.createElement('template');t.innerHTML=String(h||'');return t};
const toHtml=t=>/^\s*</.test(t||'')?t:dom(rich(String(t||'').replace(/\u00a0/g,' '))).innerHTML;
// The text alone, without headings, for descriptions in search results
const plain=h=>[...dom(h).content.querySelectorAll('p,li,blockquote')].filter(x=>!x.querySelector('p,li')).map(x=>x.textContent.trim()).filter(Boolean).join(' ');
// What every page has for search engines: main keyword, title, description, picture for sharing, and whether it stays out of Google
const blankSeo=()=>({kw:'',st:'',sd:'',simg:0,noindex:false}),shortSlug=s=>slugify(s).split('-').slice(0,7).join('-');
const blankAna=()=>({on:false,by:0,t:'',body:'',at:0,set:0});
const seoSeed=()=>({site:{n:'رایدنت',tel:'',ig:'',gv:'',img:0},pages:Object.fromEntries(['home','shop','articles','survey','code'].map(k=>[k,blankSeo()]))});
const blankQuiz=()=>({a:{},alt:{},off:{},id:0,got:[]});
// ---- Shipping. Every number here is a sample until the owner enters real ones in the admin panel.
// "to" is a distance in kilometres. A place beyond the last distance uses "far" (per extra km), or cannot be served when it is empty.
const wayBlank=()=>({n:'روش تازه',d:'',on:false,cod:false,tiers:[{to:50,p:0}],far:'',kg:'',kg0:1,free:'',min:'',areas:[]});
const shipSeed=()=>({from:{lat:35.6892,lng:51.389,prov:'تهران',city:'تهران'},road:1.3,g:200,ok:false,map:{kind:'osm',key:'',type:'neshan'},ways:[
{id:1,...wayBlank(),on:true,n:'پیک',d:'تهران و شهرهای نزدیک',tiers:[{to:10,p:60000},{to:25,p:90000},{to:50,p:140000}]},
{id:2,...wayBlank(),on:true,n:'پست پیشتاز',d:'همهٔ شهرها',tiers:[{to:50,p:45000},{to:300,p:65000},{to:800,p:80000},{to:2500,p:95000}],kg:15000},
{id:3,...wayBlank(),on:true,n:'تیپاکس، پس‌کرایه',d:'هزینه را هنگام تحویل می‌پردازید',cod:true,tiers:[{to:2500,p:0}]}]});
// ---- Home page. The order, names and visibility of the parts are the owner's choice.
const homeSeed=()=>['you','types','needs','new','sets','sale','best','top','kids','ask','low','brands','arts','seen','faq','code'].map((k,i)=>({id:i+1,k,on:true,t:''}));
const heroSeed=()=>({t:'هر چه دندان‌هایتان لازم دارند، یک‌جا',d:'از نخ دندان روزانه تا مراقبت ارتودنسی.',b:'دیدن محصولات',to:'page:shop',img:10});
const faqSeed=()=>[['هزینهٔ ارسال چطور حساب می‌شود؟','بر اساس فاصلهٔ نشانی شما تا رایدنت و وزن خرید. قیمت هر روش ارسال را پیش از پرداخت می‌بینید.'],['چطور پرداخت کنم؟','با درگاه سپ یا موجودی کیف پول. اگر موجودی کیف پول کمتر از مبلغ سفارش باشد، بقیه را با درگاه می‌پردازید.'],['اگر محصول را برگردانم چه می‌شود؟','مبلغ به کیف پول رایدنت برمی‌گردد و با آن دوباره خرید می‌کنید.'],['کد کلینیک چیست؟','کدی است که دندان‌پزشک یا کلینیک به شما می‌دهد. با آن محصولات آمادهٔ همان کلینیک و تخفیف خود را می‌بینید.'],['نشان «دندان‌پزشک تأییدشده» یعنی چه؟','رایدنت شمارهٔ نظام پزشکی نویسندهٔ آن نظر یا مقاله را بررسی کرده است.']];
// Clinics, people, codes and articles are still samples. Products come from js/products.js.
const seed=()=>{const D=864e5,now=Date.now(),B='<p>',E='</p>';return{me:null,code:null,cart:{},use:true,n:1001,
ship:shipSeed(),way:0,to:null,home:homeSeed(),hero:heroSeed(),faq:faqSeed(),seen:[],
seo:seoSeed(),
set:{survey:true,low:0,bt:'محصول مناسب خودتان را پیدا کنید',bd:'حداکثر ۶ پرسش کوتاه. بعد برای هر مرحله از مراقبت روزانه یک محصول پیشنهاد می‌دهیم.',bb:'پیدا کردن محصول من'},
cats:CATS.map((n,i)=>term(n,i,{img:[5,4,1,14,2,3,8,7][i],c:[4,3,0,5,1,2,7,6][i],slot:['between','rinse','brush','brush','paste','between','between',''][i]})),
// The last four brands have products but are not in the owner's own list, so they are in the filters only
brands:BRANDS.map((n,i)=>term(n,i,{home:i<16})),
treats:TREATS.map((n,i)=>term(n,i,{img:[6,13,0,0,0,0][i],c:[5,3,1,6,4,0][i]})),
groups:structuredClone(GROUPS),
media:[...[['brush','مسواک',[160,320,640]],['paste','خمیر دندان'],['floss','نخ دندان'],['rinse','دهانشویه'],['picks','خلال دندان'],['kids','اطفال'],['care','لوازم جانبی'],['water','واتر فلاسر']].map(([f,n,ws],i)=>({id:i+1,n:'نوع محصول، '+n,alt:'',w:640,h:640,ws:ws||[160,320],src:'images/cat/'+f})),
{id:10,n:'تصویر صفحهٔ اصلی',alt:'خمیردندان، مسواک، نخ دندان و دهان‌شویه',w:1152,h:734,ws:[640,1152],src:'images/hero'},{id:11,n:'بستهٔ کلینیک',alt:'پاکت سفید با مسواک و خمیردندان',w:1152,h:864,ws:[640,1152],src:'images/clinic'},{id:12,n:'مسواک بین‌دندانی',alt:'سه مسواک بین‌دندانی',w:640,h:640,ws:[320,640],src:'images/articles/interdental'},{id:13,n:'مسواک ارتودنسی',alt:'مسواک ارتودنسی آبی',w:640,h:640,ws:[320,640],src:'images/articles/ortho'},
{id:14,n:'نوع محصول، مسواک برقی',alt:'',w:640,h:640,ws:[160,320],src:'images/cat/electric'},
...PHOTOS.map((u,i)=>({id:101+i,n:REAL.find(p=>p.imgs.includes(101+i))?.n||'',alt:'',url:OLD+u}))],
// Fields the old shop did not have start empty: buying price, discount, doctor, weight and size, related products, Google texts
products:REAL.map(p=>({...structuredClone(p),over:toHtml(p.over),sale:0,cost:0,need:FITS[p.id]?.split(' ')||[],doc:0,ana:blankAna(),rel:[],...blankSeo(),slug:shortSlug(p.n),on:true,swap:0,g:0,chk:CHECKS[p.id]||''})),
clinics:[{id:1,n:'کلینیک نیک',stock:{35:4,34:5,29:5,57:6,27:4},debt:0},{id:2,n:'کلینیک مهر',stock:{33:5,26:4},debt:0}],
codes:[{code:'NIK10',clinic:1,on:true,rules:[{scope:'all',target:'',disc:10,type:'sale',share:10},{scope:'cat',target:2,disc:5,type:'sale',share:8}]},{code:'MEHR',clinic:2,on:true,rules:[{scope:'all',target:'',disc:0,type:'sale',share:5}]}],
users:[{id:1,n:'مدیر رایدنت',ph:'09120000001',role:'admin',log:[]},{id:2,n:'مسئول کلینیک نیک',ph:'09120000002',role:'partner',clinic:1,log:[]},{id:4,n:'مشتری آزمایشی',ph:'09120000004',role:'customer',log:[{t:'شارژ اولیهٔ آزمایشی',a:200000}]},{id:5,n:'دکتر نمونه',ph:'09120000005',role:'customer',doc:{no:'11111',sp:'',img:0,ok:true},log:[]}],
orders:[],payouts:[],cash:[],gone:{},results:[],quiz:blankQuiz(),qstat:{},
reviews:[],
menu:[{n:'',to:'page:shop',on:true,kids:[]},{n:'بر اساس نوع',to:'none:',on:true,kids:[1,2,3,4,5,6,7].map(i=>({n:'',to:'cat:'+i,on:true}))},{n:'بر اساس درمان',to:'none:',on:true,kids:TREATS.map((_,i)=>({n:'',to:'treat:'+(i+1),on:true}))},{n:'بر اساس برند',to:'none:',on:true,kids:BRANDS.slice(0,16).map((_,i)=>({n:'',to:'brand:'+(i+1),on:true}))},{n:'',to:'cat:8',on:true,kids:[]},{n:'مقاله‌ها',to:'page:articles',on:true,kids:[]}],
arts:[{t:'نخ دندان یا مسواک بین‌دندانی؟',ex:'هر دو برای تمیز کردن فاصلهٔ بین دندان‌ها هستند. اندازهٔ فاصله مشخص می‌کند کدام راحت‌تر است.',cover:12,by:5,kw:'مسواک بین‌دندانی',treats:[2,3],prods:[13,14],body:B+'مسواک معمولی به سطح بین دندان‌ها خوب نمی‌رسد. برای این قسمت نخ دندان یا مسواک بین‌دندانی لازم است.'+E+'<h2>چه زمانی نخ دندان؟</h2>'+B+'وقتی دندان‌ها نزدیک به هم هستند، نخ دندان راحت‌تر عبور می‌کند.'+E+'<h2>چه زمانی مسواک بین‌دندانی؟</h2>'+B+'وقتی فاصلهٔ بین دندان‌ها بیشتر است یا سیم ارتودنسی دارید، مسواک بین‌دندانی گزینهٔ راحت‌تری است. اندازهٔ مناسب را از دندان‌پزشک بپرسید.'+E+'<div data-p="14"></div>'},{t:'مراقبت از دندان‌ها در دورهٔ ارتودنسی',ex:'چند عادت ساده برای تمیز نگه داشتن اطراف براکت و سیم.',cover:13,by:5,kw:'ارتودنسی',treats:[2],prods:[27,14],body:B+'در دورهٔ ارتودنسی، غذا بیشتر اطراف براکت و سیم می‌ماند و تمیز کردن آن زمان بیشتری می‌خواهد.'+E+'<h2>بعد از هر وعده</h2><ul><li>دهان را با آب بشویید.</li><li>بالا و پایین براکت‌ها را مسواک بزنید.</li><li>زیر سیم را با مسواک بین‌دندانی تمیز کنید.</li></ul><h2>چه زمانی با ارتودنتیست تماس بگیرید؟</h2>'+B+'اگر براکت جدا شد یا سیم لثه را زخم کرد، منتظر نوبت بعدی نمانید.'+E},{t:'چه زمانی مسواک را عوض کنیم؟',ex:'نشانه‌های ساده‌ای که می‌گویند وقت خرید مسواک تازه رسیده است.',cover:1,by:5,kw:'مسواک',treats:[],prods:[35,45],body:B+'مسواک را معمولاً هر سه تا چهار ماه عوض می‌کنند. اگر موها زودتر باز یا خم شدند، منتظر این زمان نمانید.'+E+'<h2>نشانه‌های تعویض</h2><ul><li>موها به بیرون خم شده‌اند.</li><li>رنگ یا بوی مسواک تغییر کرده است.</li></ul><h2>نگهداری مسواک</h2>'+B+'بعد از هر بار استفاده آن را بشویید و ایستاده نگه دارید تا خشک شود.'+E}].map((a,i)=>({id:i+1,...a,slug:slugify(a.t),st:'',sd:a.ex,rev:0,noindex:false,state:'pub',at:now-(i+3)*D,up:now-(i+3)*D,old:[]}))}};
// Data saved by an earlier version of this prototype keeps working: missing parts take their starting values
const upgrade=s=>{s.cash??=[];s.gone??={};s.orders.forEach(o=>{o.at??=s.moves?.find(m=>m.why==='sale'&&en(m.note)==='سفارش '+o.id)?.at||0;o.lines.forEach(l=>{if(l.s!==undefined)return;l.s=o.st==='back'?'back':l.at==='r'?'':o.picked||o.st==='done'?'got':'ok';l.from=l.at==='c'?o.clinic:0;l.parts??=[];l.paid=o.st==='done'});delete o.picked;delete o.comm});s.payouts.forEach(x=>{x.clinic??=s.users.find(u=>u.id===x.uid)?.clinic||0});s.ship??=shipSeed();s.way??=0;s.to??=null;s.home??=homeSeed();s.hero??=heroSeed();s.faq??=faqSeed();s.seen??=[];delete s.set.ship;s.seo??=seoSeed();const more=x=>{const b=blankSeo();for(const k in b)x[k]??=b[k]};s.products.forEach(p=>{const r=REAL.find(r=>r.id===p.id);p.code??=r?.code||'';p.bar??=r?.bar||'';p.g??=0;p.chk??=CHECKS[p.id]||'';p.over=toHtml(p.over);p.ana??=blankAna();p.slug??=shortSlug(p.n);more(p)});
 ['cats','brands','treats'].forEach(k=>s[k].forEach(t=>{t.aka??=AKA[t.n]||'';t.over=toHtml(t.over);more(t)}));s.arts.forEach(a=>[a,a.wip].forEach(x=>x&&more(x)));
 // Only an admin makes someone a doctor. Requests from before that rule are dropped.
 s.users.forEach(u=>{if(!u.doc)return;if(!u.doc.ok)delete u.doc;else{u.doc.sp??='';u.doc.img??=0}});return s};
let S;try{S=upgrade(JSON.parse(localStorage.getItem(KEY))||seed())}catch{S=seed()}
const uiNew=()=>({otp:null,need:'gum',dlg:'',pe:null,te:null,shot:0,lim:24,test:{prov:'',city:'',sum:1000000,kg:1}});let ui=uiNew();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('حافظهٔ مرورگر پر است. تغییر آخر ذخیره نشد.')}};
const pUrl=p=>'#/p/'+p.id+(p.slug?'/'+enc(p.slug):'');
const by=(l,id)=>l.find(x=>x.id==id),nid=l=>Math.max(0,...l.map(x=>x.id))+1;
const P=id=>by(S.products,id),U=id=>by(S.users,id),C=id=>by(S.clinics,id),me=()=>U(S.me),live=()=>S.products.filter(p=>p.on);
const isDoc=u=>!!u?.doc?.ok,docs=()=>S.users.filter(isDoc);
// The one doctor's analysis of a product. The other sizes of the same product share it, unless they have their own.
const anaOf=p=>[p,...sib(p.id).filter(i=>i!==p.id).map(P)].map(x=>x?.ana).find(a=>a?.on&&a.body&&isDoc(U(a.by)));
const bal=u=>u.log.reduce((a,x)=>a+x.a,0),pay=(u,a,t)=>u.log.push({t,a:Math.round(a),at:Date.now()});
// Orders and stock history outlive the people and clinics in them
const who=id=>id===0?'کاربر حذف‌شده':U(id)?.n||'',cName=id=>C(id)?.n||S.gone[id]||'کلینیک حذف‌شده',bare=o=>{if(o.adr)o.adr={prov:o.adr.prov,city:o.adr.city};delete o.ad};
const code=()=>S.codes.find(c=>c.code===S.code&&c.on),clinic=()=>code()&&C(code().clinic);
// Sizes, packs and colours. Each option is a product of its own, with its own price and stock, and a group ties them together.
// "one" shows the group as a single product in lists. Otherwise each option has its own card. The product page offers the choice either way.
const raw=id=>S.groups.find(g=>g.items.some(x=>x.id==id)),opts=g=>g.items.map(x=>({...x,p:P(x.id)})).filter(x=>x.p?.on),G=id=>{const g=raw(id);return g&&opts(g).length>1?g:null};
const sib=id=>raw(id)?.items.map(x=>x.id)||[+id],fold=(l,all)=>{const seen=new Set();return l.filter(p=>{const g=G(p.id);if(!g||!(g.one||all))return true;if(seen.has(g.id))return false;seen.add(g.id);return true})};
const newer=(x,y)=>(y.ord||y.id)-(x.ord||x.id)||x.id-y.id;
// Most specific rule wins: product, then category, then whole shop
const rule=(p,c=code())=>c&&(c.rules.find(r=>r.scope==='product'&&r.target==p.id)||c.rules.find(r=>r.scope==='cat'&&r.target==p.cat)||c.rules.find(r=>r.scope==='all'));
const base=p=>p.sale>0&&p.sale<p.price?p.sale:p.price,price=(p,c=code())=>Math.round(base(p)*(1-(rule(p,c)?.disc||0)/100));
const comm=(p,c=code())=>{const r=rule(p,c);if(!r)return 0;const s=price(p,c);return Math.round(r.type==='sale'?s*r.share/100:r.type==='profit'?(p.cost?Math.max(0,s-p.cost)*r.share/100:0):Math.min(r.share,s))};
// The cart, checked against the clinic when its code is active. pick: ready there. late: comes to the clinic later. ship: sent home, only without a code.
const split=()=>{const c=clinic(),pick=[],ship=[],late=[];for(const[id,q]of Object.entries(S.cart)){const p=P(id);if(!p?.on)continue;const k=Math.min(q,c?.stock[id]||0);if(k)pick.push({p,q:k});if(q>k)(c?late:ship).push({p,q:q-k})}return{pick,ship,late,all:[...pick,...late,...ship]}};
const sum=a=>a.reduce((x,l)=>x+price(l.p)*l.q,0),cartN=()=>Object.entries(S.cart).reduce((a,[id,q])=>a+(P(id)?.on?q:0),0);
const has=p=>p.on&&(p.stock||clinic()?.stock[p.id]);
const rates=id=>S.reviews.filter(r=>sib(id).includes(r.pid)&&r.ok&&r.s),avg=id=>{const a=rates(id);return a.length?a.reduce((x,r)=>x+r.s,0)/a.length:0};
const bought=(uid,pid)=>S.orders.some(o=>o.uid===uid&&soldL(o).some(l=>sib(pid).includes(l.id))),canRate=(u,pid)=>!!u&&(isDoc(u)||bought(u.id,pid));
let tt;const toast=(t,busy)=>{const e=$('#toast');e.textContent=t;e.classList.toggle('busy',!!busy);clearTimeout(tt);if(!busy)tt=setTimeout(()=>e.textContent='',3500)};

// Addresses: #/page/value/more?filters
const at=()=>{const[p,q='']=location.hash.replace(/^#\/?/,'').split('?'),[r='home',v='',w='']=p.split('/').filter(Boolean);return{r,v:dec(v),w:dec(w),q:new URLSearchParams(q)}};
const go=h=>{if(location.hash===h)return draw();fwd=true;location.hash=h};
// Types, treatments and brands each have an address of their own. An old address keeps working after it is changed.
const KIND={cat:'cats',treat:'treats',brand:'brands'},WAY={cats:'shop',treats:'treat',brands:'brand'},tUrl=(k,x)=>'#/'+WAY[k]+'/'+enc(x.slug),catUrl=c=>tUrl('cats',c),bySlug=(k,v)=>S[k].find(x=>x.slug===v)||S[k].find(x=>x.old.includes(v)||x.n===v),vis=k=>S[k].filter(x=>x.on);
const uses={cats:(p,i)=>p.cat===i,brands:(p,i)=>p.brand===i,treats:(p,i)=>p.treats.includes(i)},count=(k,i)=>fold(live().filter(p=>uses[k](p,i))).length;
const PAGES={shop:'همهٔ محصولات',articles:'مقاله‌ها',survey:'فرم انتخاب محصول',code:'کد کلینیک',account:'حساب کاربری'};
// Where a menu item points, and the name it takes when none is written
const link=to=>{const i=to.indexOf(':'),k=to.slice(0,i),v=to.slice(i+1),x=l=>by(l,v);if(KIND[k]){const t=x(S[KIND[k]]);return t&&{h:tUrl(KIND[k],t),n:t.n,off:!t.on?'پنهان است':count(KIND[k],t.id)?'':'هنوز محصولی ندارد'}}if(k==='art'){const a=x(S.arts);return a?.state==='pub'?{h:'#/a/'+enc(a.slug),n:a.t}:null}if(k==='page')return PAGES[v]&&{h:'#/'+v,n:PAGES[v]};if(k==='url')return safeUrl(v)&&{h:safeUrl(v),n:v}};

const sold=id=>S.orders.reduce((a,o)=>a+soldL(o).reduce((b,l)=>b+(l.id==id?l.q:0),0),0);
