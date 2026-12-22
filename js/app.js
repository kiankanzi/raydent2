'use strict';
const add=(id,q=1)=>{const h=S.cart[id]||0,m=held(id,0)+(clinic()?.stock[id]||0);if(h+q>m){toast('بیشتر از این موجود نیست.');return false}S.cart[id]=h+q;return true};
const setCode=c=>{const k=S.codes.find(x=>x.on&&x.code.toUpperCase()===en(c).toUpperCase());if(!k){toast('این کد پیدا نشد یا فعال نیست.');return false}S.code=k.code;toast('کد '+k.code+' فعال شد.');return true};
function place(ad){const u=me(),{pick,ship}=split(),k=code(),c=clinic();
 if(ship.some(l=>l.q>l.p.stock)){toast('موجودی تغییر کرده است. سبد را بازبینی کنید.');return go('#/cart')}
 const post=ship.length?S.set.ship:0,total=sum(pick)+sum(ship)+post,w=S.use?Math.min(bal(u),total):0,id=S.n++,why={note:'سفارش '+fa(id)};
 const ln=(l,at)=>({id:l.p.id,n:l.p.n,q:l.q,price:price(l.p),cost:l.p.cost,comm:comm(l.p),at,parts:mv(l.p.id,at==='c'?c.id:0,-l.q,'sale',why)}),lines=[...pick.map(l=>ln(l,'c')),...ship.map(l=>ln(l,'r'))];
 const o={id,uid:u.id,lines,total,ad,code:k?.code||'',clinic:c?.id||0,comm:lines.reduce((a,l)=>a+l.comm*l.q,0),pin:String(10000+Math.floor(Math.random()*90000)),st:'paid',picked:false,track:''};
 if(w)pay(u,-w,'خرید سفارش '+fa(id));S.orders.push(o);S.cart={};ui.bank=null;save();go('#/done/'+id)}
const partnerOf=id=>S.users.find(u=>u.role==='partner'&&u.clinic===id);
const csv=(name,rows)=>{const c=x=>{x=String(x??'');if(/^[=+\-@\t]/.test(x))x="'"+x;return'"'+x.replace(/"/g,'""')+'"'},a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(c).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const swap=(l,i,d)=>{const j=i+d;if(l[j])[l[i],l[j]]=[l[j],l[i]]};
const mAt=v=>{const[i,j]=v.split('.');return j===undefined?[S.menu,+i]:[S.menu[i].kids,+j]};
const edArt=()=>by(S.arts,$('form[data-sync=art]')?.dataset.v);
const choose=f=>{pick(id=>{sync();f(id);draw()});return false};

const X={more:()=>{ui.lim+=24},treat:v=>{ui.treat=v},add:v=>{add(v)},less:v=>{if(--S.cart[v]<1)delete S.cart[v]},clear:()=>{S.code=null},swap:v=>{const[a,b]=v.split(':'),l=split().ship.find(x=>x.p.id==a),q=Math.min(l.q,clinic().stock[b]-(S.cart[b]||0));S.cart[a]-=q;if(!S.cart[a])delete S.cart[a];S.cart[b]=(S.cart[b]||0)+q;toast('محصول کلینیک جایگزین شد.')},
 dlg:v=>{ui.dlg=v},close:()=>{ui.dlg=''},drop:(v,b)=>{const m=b.parentElement,o=!m.classList.contains('open');shut();m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);return false},
 unf:v=>{const f=flt(),[k,i]=v.split(':');if(i)f[k]=f[k].filter(x=>x!==i);else f[k]=typeof f[k]==='boolean'?false:'';setF(f)},clearf:()=>{const f=flt();setF({cat:f.cat,brand:[],treat:[],sort:f.sort})},
 shot:v=>{ui.shot=+v},jump:v=>{document.getElementById(v)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return false},
 ans:v=>{ui.sv.push(v);if(ui.sv.length===QUIZ.length){ui.res=nid(S.results);S.results.push({id:ui.res,at:Date.now(),a:[...ui.sv],ph:''})}},ansback:()=>{ui.sv.pop()},svreset:()=>{ui.sv=[];ui.res=0},addall:()=>{const n=rec().filter(p=>add(p.id)).length;toast(fa(n)+' محصول به سبد اضافه شد.')},
 otpback:()=>{ui.otp=null},logout:()=>{S.me=null;go('#/')},tab:v=>go('#/admin/'+v),
 bankok:()=>place(ui.bank.ad),bankno:()=>{ui.bank=null;toast('پرداخت انجام نشد. سبد شما محفوظ است.');go('#/cart')},
 cash:v=>{const c=C(me().clinic),p=P(v),k=S.codes.find(x=>x.clinic===c.id&&x.on);if(!mv(p.id,c.id,-1,'cash'))return;c.debt+=base(p)-Math.min(base(p),k?comm(p,{...k,rules:k.rules.map(r=>({...r,disc:0}))}):0);toast('فروش حضوری ثبت شد.')},
 send:v=>{by(S.orders,v).track='TEST'+v;toast('ارسال ثبت شد.')},
 settle:v=>{const o=by(S.orders,v);if(o.st!=='paid')return;const u=partnerOf(o.clinic);if(o.comm&&!u)return toast('این کلینیک هنوز کاربری ندارد.');o.st='done';if(o.comm)pay(u,o.comm,'سهم سفارش '+fa(o.id));toast('سفارش تکمیل شد.')},
 refund:v=>{const o=by(S.orders,v);if(o.st!=='paid')return;o.st='back';pay(U(o.uid),o.total,'برگشت سفارش '+fa(o.id));o.lines.forEach(l=>mv(l.id,l.at==='c'?o.clinic:0,l.q,'back',{parts:l.parts,note:'سفارش '+fa(o.id)}));toast('مبلغ به کیف پول و کالا به انبار برگشت.')},
 debt:v=>{C(v).debt=0},paid:v=>{S.payouts[v].ok=true;toast('تسویه ثبت شد.')},codeon:v=>{S.codes[v].on=!S.codes[v].on},delrule:v=>{const[i,j]=v.split(':');S.codes[i].rules.splice(j,1)},gift:v=>{pay(U(v),50000,'اصلاح مدیر')},doc:v=>{const d=U(v).doc;d.ok=!d.ok},
 // Categories, brands, treatments and the header menu
 txmove:v=>{const[k,id,d]=v.split(':');swap(S[k],S[k].findIndex(x=>x.id==id),+d)},txdel:v=>{const[k,id]=v.split(':');if(TX[k][2](+id)||!confirm('این مورد حذف شود؟'))return false;setMenu(PRE[k]+id,false);S[k]=S[k].filter(x=>x.id!=id)},teimg:()=>choose(id=>{ui.te.img=id}),tenoimg:()=>{ui.te.img=0},
 // Sizes, packs and colours
 gone:v=>{const[i,o]=v.split(':');by(S.groups,i).one=o==='1'},gall:v=>{S.groups.forEach(g=>{g.one=v==='1'});toast(v==='1'?'هر محصول با همهٔ گزینه‌هایش یک بار دیده می‌شود.':'هر گزینه جداگانه دیده می‌شود.')},gmove:v=>{const[g,id,d]=v.split(':'),l=by(S.groups,g).items;swap(l,l.findIndex(x=>x.id==id),+d)},gout:v=>{const[i,id]=v.split(':'),g=by(S.groups,i);g.items=g.items.filter(x=>x.id!=id);if(!g.items.length){S.groups=S.groups.filter(x=>x!==g);go('#/admin/groups')}},gdel:v=>{if(!confirm('گروه باز شود؟ محصول‌ها حذف نمی‌شوند.'))return false;S.groups=S.groups.filter(g=>g.id!=v);go('#/admin/groups')},gmake:v=>go('#/admin/groups/'+mkGroup(+v,'اندازه').id),
 mmove:v=>{const[p,d]=v.split(':'),[l,i]=mAt(p);swap(l,i,+d)},mon:v=>{const[l,i]=mAt(v);l[i].on=!l[i].on},mdel:v=>{const[l,i]=mAt(v);if(l[i].kids?.length&&!confirm('این مورد و همهٔ زیرمنوهایش حذف شوند؟'))return false;l.splice(i,1)},madd:v=>{if(v==='')S.menu.push({n:'',to:'page:shop',on:true,kids:[]});else S.menu[v].kids.push({n:'',to:S.cats[0]?'cat:'+S.cats[0].id:'page:shop',on:true})},
 mdrop:v=>{if(usedImg(+v)||!confirm('این عکس حذف شود؟'))return false;dropMedia(+v)},
 // Reviews: one star rating per person counts, the newest approved one
 rvok:v=>{const r=by(S.reviews,v);r.ok=!r.ok;if(r.ok&&r.s)S.reviews.forEach(x=>{if(x!==r&&x.uid===r.uid&&sib(r.pid).includes(x.pid))x.s=0});toast(r.ok?'نظر در سایت دیده می‌شود.':'نظر پنهان شد.')},rvdel:v=>{if(!confirm('این نظر حذف شود؟'))return false;S.reviews=S.reviews.filter(r=>r.id!=v)},
 resdel:v=>{if(!confirm('این پاسخ حذف شود؟'))return false;S.results=S.results.filter(r=>r.id!=v)},
 rescsv:()=>{csv('raydent-form',[['زمان','موبایل',...QUIZ.map(q=>q[0])],...S.results.map(r=>[day(r.at),r.ph,...QUIZ.map((q,i)=>q[1].find(o=>o[0]===r.a[i])?.[1])])]);return false},
 stockcsv:()=>{csv('raydent-stock',[['محصول','محل','سری ساخت','انقضا','تعداد','قیمت خرید'],...S.batches.map(b=>[P(b.pid)?.n,place0(b.loc),b.no,b.exp,b.q,P(b.pid)?.cost])]);return false},
 // Product form
 galadd:()=>choose(id=>{if(!ui.pe.imgs.includes(id))ui.pe.imgs.push(id)}),galdel:v=>{ui.pe.imgs.splice(v,1)},galfirst:v=>{ui.pe.imgs.unshift(...ui.pe.imgs.splice(v,1))},spadd:()=>{ui.pe.specs.push(['',''])},spdel:v=>{ui.pe.specs.splice(v,1)},
 // Articles
 newart:()=>go('#/write/'+newArt().id),cover:()=>{const a=edArt();return choose(id=>{wip(a).cover=id})},uncover:()=>{wip(edArt()).cover=0},
 artview:v=>{const a=by(S.arts,v);if(a.state!=='pub'){const w=wip(a);if(!w.t)return toast('اول عنوان مقاله را بنویسید.');commit(a);a.slug=slugFree(a,a.slug)}else ui.prev=a.id;go(aUrl(a))},
 artsend:v=>{const a=by(S.arts,v),w=wip(a);if(!w.t||words(w.body.replace(/<[^>]+>/g,' '))<5)return toast('عنوان و متن مقاله را بنویسید.');commit(a);a.slug=slugFree(a,a.slug);a.state='pend';toast('مقاله برای بررسی فرستاده شد.');go('#/account')},
 artpub:v=>{const a=by(S.arts,v),w=wip(a),old=a.slug,was=a.state==='pub';if(!w.t||words(w.body.replace(/<[^>]+>/g,' '))<5)return toast('عنوان و متن مقاله را بنویسید.');commit(a);a.slug=slugFree(a,a.slug);
  // An old address keeps working after it changes, so links from Google do not break
  a.old=a.old.filter(x=>x!==a.slug);if(was&&old&&old!==a.slug)a.old.push(old);a.at=a.at||Date.now();a.state='pub';toast('مقاله منتشر شد.');go(aUrl(a))},
 artstate:v=>{const[id,s]=v.split(':');by(S.arts,id).state=s;toast('وضعیت مقاله: '+AST[s])},artdel:v=>{const a=by(S.arts,v);if(a.state==='pub'||!confirm('این مقاله حذف شود؟'))return false;S.arts=S.arts.filter(x=>x!==a)},
 as:v=>{S.me=+v||null;ui.otp=null;ui.pe=ui.te=null;const u=me();go(u?.role==='admin'?'#/admin':u?.role==='partner'?'#/partner':'#/')},reset:()=>{if(!confirm('همهٔ تغییرهای آزمایشی این مرورگر پاک شود؟'))return false;wipeMedia();S=seed();openStock();ui={otp:null,sv:[],res:0,treat:'',dlg:'',pe:null,te:null,shot:0,lim:24};go('#/');toast('داده‌های آزمایشی از نو ساخته شد.')}};

const F={search:d=>go('#/shop'+(d.q.trim()?'?q='+enc(d.q.trim()):'')),code:d=>{if(setCode(d.c))go('#/')},phone:d=>{const ph=en(d.ph);if(!/^09\d{9}$/.test(ph))return toast('شماره باید ۱۱ رقم باشد و با 09 شروع شود.');ui.otp={ph,c:String(10000+Math.floor(Math.random()*90000)),n:0}},
 otp:d=>{if(en(d.c)!==ui.otp.c){if(++ui.otp.n>=5){ui.otp=null;return toast('پنج بار اشتباه شد. کد تازه بگیرید.')}return toast('کد درست نیست.')}let u=S.users.find(u=>u.ph===ui.otp.ph);if(!u)S.users.push(u={id:nid(S.users),n:'کاربر '+ui.otp.ph.slice(-4),ph:ui.otp.ph,role:'customer',log:[]});S.me=u.id;ui.otp=null;go(cartN()?'#/cart':'#/account')},
 review:(d,v)=>{const u=me(),t=d.t.trim();if(!u||!t)return;S.reviews.push({id:nid(S.reviews),pid:+v,uid:u.id,s:canRate(u,v)?Math.min(5,+d.s||0):0,t,b:bought(u.id,v),ok:false,at:Date.now(),re:''});toast('نظر شما ثبت شد و بعد از تأیید دیده می‌شود.')},reply:(d,v)=>{by(S.reviews,v).re=d.re.trim();toast('پاسخ ذخیره شد.')},
 keep:d=>{const ph=en(d.ph),r=by(S.results,ui.res);if(!/^09\d{9}$/.test(ph))return toast('شماره باید ۱۱ رقم باشد و با 09 شروع شود.');if(r)r.ph=ph},
 top:d=>{pay(me(),+d.a,'شارژ آزمایشی')},doc:d=>{me().doc={no:d.no,ok:false}},
 pay:d=>{const{pick,ship}=split(),t=sum(pick)+sum(ship)+(ship.length?S.set.ship:0),due=t-(S.use?Math.min(bal(me()),t):0);if(!due)return place(d.ad||'');ui.bank={due,ad:d.ad||''};go('#/bank')},
 pin:d=>{const o=S.orders.find(o=>o.clinic===me().clinic&&o.pin===en(d.pin)&&o.st==='paid'&&!o.picked&&o.lines.some(l=>l.at==='c'));if(!o)return toast('سفارشی با این کد در انتظار تحویل نیست.');o.picked=true;toast('سفارش '+fa(o.id)+' تحویل شد.')},
 payout:d=>{const u=me(),a=+d.a;if(a>bal(u))return toast('مبلغ از موجودی بیشتر است.');pay(u,-a,'درخواست تسویه');S.payouts.push({uid:u.id,a,ok:false});toast('درخواست به مدیر رسید.')},
 product:d=>{const bad=S.products.find(p=>+d['sale'+p.id]&&+d['sale'+p.id]>=+d['price'+p.id]);if(bad)return toast('قیمت با تخفیف «'+bad.n+'» باید کمتر از قیمت باشد.');for(const p of S.products)if('price'+p.id in d)for(const k of['price','sale','cost'])p[k]=num(d[k+p.id]);toast('قیمت‌ها ذخیره شد.')},
 pedit:()=>{const e=ui.pe,isNew=e.id==='new';if(!e.price)return toast('قیمت محصول را وارد کنید.');if(e.sale&&e.sale>=e.price)return toast('قیمت با تخفیف باید کمتر از قیمت باشد.');const{first,stock,id,min,...r}=structuredClone(e);r.specs=r.specs.filter(s=>s[0]&&s[1]);if(isNew){const n=nid(S.products);S.products.push({...r,id:n,stock:0});if(first)mv(n,0,first,'in',{note:'موجودی اولیه'})}else Object.assign(P(id),r);ui.pe=null;toast('محصول ذخیره شد.');go('#/admin/products')},
 tx:(d,k)=>{const n=d.n.trim();if(!n)return;if(S[k].some(x=>norm(x.n)===norm(n)))return toast('این نام از قبل هست.');const x={...term(n,S[k].length),id:nid(S[k])};x.slug=freeSlug(k,x,x.slug);S[k].push(x);toast('«'+n+'» اضافه شد. جزئیاتش را کامل کنید.');go('#/admin/tax/'+k+':'+x.id)},
 term:(d,v)=>{const[k,id]=v.split(':'),x=by(S[k],id),{key,menu,has:h,...t}=structuredClone(ui.te);if(!t.n)return toast('نام را بنویسید.');if(S[k].some(y=>y!==x&&norm(y.n)===norm(t.n)))return toast('این نام از قبل هست.');t.slug=freeSlug(k,x,slugify(t.slug)||slugify(t.n));t.old=x.old.filter(o=>o!==t.slug);if(x.slug!==t.slug)t.old.push(x.slug);Object.assign(x,t);setMenu(PRE[k]+x.id,menu);
  for(const p of S.products){const on=h.includes(p.id);if(k==='treats')p.treats=on?[...new Set([...p.treats,x.id])]:p.treats.filter(i=>i!==x.id);else if(on)p[k==='cats'?'cat':'brand']=x.id}ui.te=null;toast('«'+x.n+'» ذخیره شد.');go('#/admin/tax')},
 gnew:d=>{if(+d.p)go('#/admin/groups/'+mkGroup(+d.p,d.by.trim()).id)},gjoin:(d,v)=>{const l=d.l.trim();if(!+d.p||!l||raw(d.p))return;by(S.groups,v).items.push({id:+d.p,l});toast('محصول به گروه اضافه شد.')},
 gopt:(d,v)=>{const g=by(S.groups,v),l=d.l.trim(),f=P(g.items[0].id),id=nid(S.products);if(!l||!num(d.price))return;const{min,ord,...c}=structuredClone(f);S.products.push({...c,id,n:g.n+'، '+l,price:num(d.price),sale:0,cost:0,stock:0,st:'',sd:'',specs:c.specs.filter(s=>s[0]!==g.by&&!/تعداد|حجم|وزن|ابعاد/.test(s[0]))});if(num(d.q))mv(id,0,num(d.q),'in',{note:'موجودی اولیه'});g.items.push({id,l});toast('گزینهٔ «'+l+'» اضافه شد.')},
 give:(d,v)=>{toast(transfer(+d.p,0,+v,+d.q)?'موجودی به کلینیک منتقل شد.':'موجودی رایدنت کافی نیست.')},
 stin:(d,v)=>{const exp=fromJal(d.exp);if(exp===null)return toast('تاریخ انقضا را به شمسی بنویسید، مثل 1406/02/15.');if(mv(+v,0,+d.q,'in',{no:d.no.trim(),exp,note:d.note.trim()}))toast('ورود کالا ثبت شد.')},
 stfix:(d,v)=>{const loc=+d.loc,h=held(v,loc),q=+d.q;if(d.how==='waste'){if(!mv(+v,loc,-q,'waste',{note:d.note.trim()}))return toast(q?'این تعداد در این محل موجود نیست.':'تعداد را وارد کنید.')}else if(q===h)return toast('موجودی از قبل همین عدد است.');else mv(+v,loc,q-h,'count',{note:d.note.trim()});toast('موجودی اصلاح شد.')},
 stmove:(d,v)=>{if(d.from===d.to)return toast('مبدأ و مقصد یکی است.');toast(transfer(+v,+d.from,+d.to,+d.q)?'انتقال ثبت شد.':'موجودی مبدأ کافی نیست.')},
 rule:(d,v)=>{const[scope,target]=d.s.split(':'),k=S.codes[v];if(d.type!=='fixed'&&+d.share>100)return toast('درصد سهم نمی‌تواند بیشتر از ۱۰۰ باشد.');k.rules=k.rules.filter(r=>!(r.scope===scope&&r.target==target));k.rules.push({scope,target,disc:+d.disc,type:d.type,share:+d.share});toast('قانون ذخیره شد.')},
 newcode:d=>{const c=d.c.toUpperCase();if(S.codes.some(k=>k.code===c))return toast('این کد قبلاً ساخته شده است.');S.codes.push({code:c,clinic:+d.k,on:true,rules:[]});toast('کد ساخته شد. حالا برایش قانون بگذارید.')},
 set:d=>{Object.assign(S.set,{bt:d.bt.trim(),bd:d.bd.trim(),bb:d.bb.trim(),ship:num(d.ship),low:num(d.low)});toast('تنظیمات ذخیره شد.')}};

const mkGroup=(pid,by)=>{const p=P(pid),g={id:nid(S.groups),n:p.n,by:by||'اندازه',one:true,items:[{id:pid,l:''}]};S.groups.push(g);return g};
const freeSlug=(k,x,s)=>{let y=s||k+'-'+x.id,i=2;while(S[k].some(z=>z.id!==x.id&&(z.slug===y||z.old.includes(y))))y=s+'-'+i++;return y};
const gi=e=>{const[g,id]=e.dataset.v.split(':');return by(S.groups,g).items.find(x=>x.id==id)};
const Ch={gn:e=>{if(e.value.trim())by(S.groups,e.dataset.v).n=e.value.trim()},gby:e=>{if(e.value.trim())by(S.groups,e.dataset.v).by=e.value.trim()},gl:e=>{gi(e).l=e.value.trim()},gx:e=>{gi(e).x=e.value},flt:e=>{const f=flt(),k=e.name.replace(/^[sm]star$/,'star');if(k==='brand'||k==='treat')f[k]=e.checked?[...f[k],e.value]:f[k].filter(x=>x!==e.value);else if(k==='min'||k==='max'||k==='star')f[k]=num(e.value);else f[k]=e.checked;setF(f)},sort:e=>setF({...flt(),sort:e.value}),
 as:e=>X.as(e.value),use:e=>{S.use=e.checked},survey:e=>{S.set.survey=e.checked},role:e=>{const u=U(e.dataset.v),[r,c]=e.value.split(':');u.role=r;if(c)u.clinic=+c;else delete u.clinic},
 min:e=>{const p=P(e.dataset.v);if(e.value==='')delete p.min;else p.min=num(e.value)},aq:e=>{const{q}=at(),b=location.hash.split('?')[0];e.value.trim()?q.set('q',e.value.trim()):q.delete('q');history.replaceState(null,'',b+(q.size?'?'+q:''))},pe:()=>{},alt:e=>{M(e.dataset.v).alt=e.value.trim()},tx:e=>{const[k,id]=e.dataset.v.split(':'),n=e.value.trim();if(!n)return;if(S[k].some(x=>x.id!=id&&norm(x.n)===norm(n)))return toast('این نام از قبل هست.');by(S[k],id).n=n},
 mn:e=>{const[l,i]=mAt(e.dataset.v);l[i].n=e.value.trim()},ml:e=>{const[l,i]=mAt(e.dataset.v);l[i].to=e.value},mu:e=>{const[l,i]=mAt(e.dataset.v);if(!safeUrl(e.value))toast('نشانی باید با https:// یا #/ شروع شود.');l[i].to='url:'+e.value.trim()},
 up:e=>{toast('در حال تبدیل عکس‌ها…');upload(e.files).then(l=>{sync();draw();if(l.length)toast(fa(l.length)+' عکس تبدیل و اضافه شد.')});return false}};

// ---- Header menu
// A hidden or still empty type, treatment or brand stays out of the menu until it has something to show
const goodLink=to=>{const l=link(to);return l&&!l.off?l:null};
const tree=()=>S.menu.filter(m=>m.on).map(m=>({m,l:goodLink(m.to),kids:m.kids.filter(k=>k.on).map(k=>({n:k.n,l:goodLink(k.to)})).filter(k=>k.l)})).filter(x=>x.l||x.kids.length);
const shut=()=>document.querySelectorAll('.mi.open').forEach(m=>{m.classList.remove('open');m.querySelector('button')?.setAttribute('aria-expanded','false')});
const same=h=>dec(h)===dec(location.hash)||(h==='#/'&&!location.hash),out=h=>/^https?:/.test(h)?' target="_blank" rel="noopener"':'';
const aTag=(l,n)=>`<a href="${esc(l.h)}"${out(l.h)} ${same(l.h)?'aria-current="page"':''}>${esc(n||l.n)}</a>`;
const bigNav=()=>tree().map(({m,l,kids})=>kids.length?`<div class="mi">${l?`${aTag(l,m.n)}<button data-a="drop" aria-expanded="false" aria-label="زیرمنوی ${esc(m.n||l.n)}">${svg(I.down,18)}</button>`:`<button class="lab" data-a="drop" aria-expanded="false">${esc(m.n)}${svg(I.down,18)}</button>`}<div class="dd ${kids.length>8?'two':''}">${kids.map(k=>aTag(k.l,k.n)).join('')}</div></div>`:aTag(l,m.n)).join('');
const smallNav=()=>tree().map(({m,l,kids})=>kids.length?`<details><summary>${esc(m.n||l?.n)}${svg(I.down,20)}</summary>${l?`<a href="${esc(l.h)}"${out(l.h)}>همهٔ ${esc(m.n||l.n)}</a>`:''}${kids.map(k=>aTag(k.l,k.n)).join('')}</details>`:aTag(l,m.n)).join('');
const TITLE={code:'کد کلینیک',login:'ورود',survey:'فرم انتخاب محصول',cart:'سبد خرید',bank:'پرداخت',done:'سفارش ثبت شد',account:'حساب من',partner:'پنل کلینیک',admin:'پنل مدیریت',write:'ویرایش مقاله'};

let last='';const isShop=r=>Object.values(WAY).includes(r);
function draw(){const{r,v,w,q}=at(),u=me();
 if(r==='c'){setCode(v);save();history.replaceState(null,'','#/');return draw()}
 const here=location.hash.split('?')[0];if(here!==last){ui.shot=0;ui.lim=24;if(r!=='a')ui.prev=0;if(!(r==='admin'&&v==='products'&&w)&&ui.pe){const p=P(ui.pe.id);if(!p||Object.keys(p).every(k=>['stock','min'].includes(k)||JSON.stringify(p[k])===JSON.stringify(ui.pe[k])))ui.pe=null}last=here}if(ui.te&&!(r==='admin'&&v==='tax'&&w===ui.te.key))ui.te=null;
 S.arts.forEach(a=>{if(a.state==='pub'&&a.wip&&!(r==='write'&&v==a.id)&&!changed(a))delete a.wip});
 const f=document.activeElement,k=f?.id&&f.closest('#app')?'#'+CSS.escape(f.id):f?.dataset?.a?`[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v||'')}"]`:'',keep=[...document.querySelectorAll('[data-keep]')].map(e=>[e.dataset.keep,e.scrollTop,e.scrollLeft]),shown=!!$('dialog.dlg[open]');
 const n=cartN(),tab=(h,x,i,t)=>`<a href="#/${h}" ${x===r||(x==='shop'&&isShop(r))?'aria-current="page"':''}>${svg(I[i])}${i==='bag'&&n?`<i>${fa(n)}</i>`:''}<span>${t}</span></a>`,ac=u?'account':'login',c=clinic(),work=['admin','partner','write'].includes(r);
 head(TITLE[r]||'','');
 $('#app').innerHTML=`<header><div class="w top"><button class="ico mm" data-a="dlg" data-v="menu" aria-label="منو">${svg(I.menu)}</button><a href="#/" class="logo"><img src="logo.png" alt="رایدنت" width="150" height="33"></a><form data-f="search" role="search">${svg(I.find,20)}<input name="q" id="q" type="search" placeholder="دنبال چه محصولی هستید؟" aria-label="جستجوی محصول" value="${isShop(r)?esc(q.get('q')):''}"></form><a class="ut cl" href="#/code">کد کلینیک</a><a class="ut" href="#/${ac}">${svg(I.user)}${u?'حساب من':'ورود'}</a><a class="b bag" href="#/cart" aria-label="سبد خرید، ${fa(n)} عدد">${svg(I.bag,22)}<span>سبد خرید</span>${n?`<i>${fa(n)}</i>`:''}</a></div><nav class="w" aria-label="منوی سایت">${bigNav()}</nav></header>
<main>${c&&r!=='home'&&!work?`<p class="w"><span class="strip">${svg(I.pin,20)}خرید از ${esc(c.n)}، کد <b dir="ltr">${esc(S.code)}</b></span></p>`:''}${(Object.hasOwn(V,r)?V[r]:V.home)(v,w)}</main>
<footer><div class="w ft"><div><img src="logo.png" alt="رایدنت" width="150" height="33"><p>فروشگاه بهداشت دهان و دندان</p></div><div><h3>فروشگاه</h3>${vis('cats').filter(c=>count('cats',c.id)).map(c=>`<a href="${catUrl(c)}">${esc(c.n)}</a>`).join('')}</div><div><h3>رایدنت</h3><a href="#/${ac}">${u?'حساب من':'ورود'}</a><a href="#/articles">مقاله‌ها</a>${S.set.survey?`<a href="#/survey">${esc(S.set.bb)}</a>`:''}<a href="#/code">کد کلینیک</a></div><div class="seal">جای نشان اینماد</div></div><p class="w fine">نسخهٔ آزمایشی. سفارش و پرداخت واقعی انجام نمی‌شود.</p></footer>
<nav class="tabbar" aria-label="منوی اصلی">${tab('','home','home','خانه')}${tab('shop','shop','grid','محصولات')}${tab('articles','articles','news','مقاله‌ها')}${tab('cart','cart','bag','سبد')}${tab(ac,ac,'user',u?'حساب':'ورود')}</nav>${ui.dlg==='menu'?dlg('menu','منو',`<nav class="mnav">${smallNav()}</nav>`):''}`;
 document.body.classList.toggle('buying',!!$('.stick'));document.body.classList.toggle('work',work);
 $('#demo').innerHTML='<label>آزمایشی، نمایش به‌عنوان <select data-c="as">'+[[0,'مهمان'],[4,'مشتری'],[3,'پزشک تازه'],[5,'پزشک تأییدشده'],[2,'کلینیک'],[1,'مدیر']].map(([i,n])=>opt(i,n,S.me||0)).join('')+'</select></label><button data-a="reset">شروع از نو</button>';
 const d=$('dialog.dlg');if(d){if(shown)d.classList.add('still');d.showModal()}else ui.dlg='';
 keep.forEach(([k,t,l])=>{const e=$(`[data-keep="${k}"]`);if(e){e.scrollTop=t;e.scrollLeft=l}});
 const tb=$('.adm .tabs'),tn=tb?.querySelector('.on');if(tn&&tb.scrollWidth>tb.clientWidth){const x=tb.getBoundingClientRect(),y=tn.getBoundingClientRect();tb.scrollLeft+=y.left+y.width/2-x.left-x.width/2}
 if(k)($(k)||(f.dataset.a==='add'&&$(`[data-a="add"][data-v="${f.dataset.v}"]`)))?.focus?.({preventScroll:true});last=location.hash.split('?')[0];save()}

// While the pointer is down, wait with redrawing. Otherwise leaving a field to press a button would swallow the click.
let down=false,late=false;const calm=()=>{down=false;if(late)setTimeout(()=>{if(late){late=false;sync();draw()}},0)};
addEventListener('pointerdown',()=>{down=true},true);addEventListener('pointerup',calm,true);addEventListener('pointercancel',calm,true);
const run=(f,...a)=>{sync();if(f?.(...a)!==false){late=false;draw()}};
document.addEventListener('click',e=>{if(!e.target.closest('.mi'))shut();const l=e.target.closest('dialog.dlg a[href]');if(l){l.closest('dialog').close();ui.dlg='';return}if(e.target.matches('dialog.dlg')&&e.target.id){ui.dlg='';return draw()}
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;run(X[b.dataset.a],b.dataset.v,b)});
// After a menu choice the list closes, even with the mouse still on it. It opens again once the mouse has left.
document.addEventListener('click',e=>{if(e.target.closest('.dd a'))document.body.classList.add('picked')});document.addEventListener('pointerover',e=>{if(!e.target.closest('header nav'))document.body.classList.remove('picked')});
document.addEventListener('close',e=>{if(e.target.id&&e.target.id===ui.dlg)ui.dlg=''},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;run(F[f.dataset.f],Object.fromEntries(new FormData(f)),f.dataset.v)});
document.addEventListener('change',e=>{const k=e.target.dataset.c;if(!k)return;sync();if(Ch[k](e.target)===false)return;if(down)late=true;else draw()});
// Soft cross-fade between pages, skipped when the visitor prefers less motion
let seen=location.hash;
// Changing the size on a product page keeps the place on the page
const pid=h=>h.match(/^#\/p\/(\d+)/)?.[1];
addEventListener('hashchange',()=>{sync();ui.dlg='';const p=location.hash.split('?')[0]===seen.split('?')[0]||(pid(seen)&&sib(pid(seen)).includes(+pid(location.hash)));seen=location.hash;const f=()=>{draw();if(!p)scrollTo(0,0)};if(p||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return f();const t=document.startViewTransition(f);t.ready.catch(()=>{});t.finished.catch(()=>{})});
loadMedia().then(draw);
