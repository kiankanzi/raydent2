'use strict';
const add=(id,q=1)=>{const h=S.cart[id]||0,m=held(id,0)+(clinic()?.stock[id]||0);if(h+q>m){toast('بیشتر از این موجود نیست.');return false}S.cart[id]=h+q;return true};
// A form that cannot be accepted says why next to the field, puts the cursor there and keeps everything typed
let frm=null;const unfail=e=>{if(!e.getAttribute?.('aria-invalid'))return;e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby');document.getElementById('err-'+e.name)?.remove()};
const warn=t=>{toast(t);return false},fail=(n,m,f=frm)=>{const q=f?.elements[n],e=q&&!q.tagName?q[0]:q;if(!e)return warn(m);unfail(e);const s=document.createElement('span');s.className='err';s.id='err-'+n;s.setAttribute('role','alert');s.textContent=m;const w=e.closest('.in');w?w.after(s):e.after(s);e.setAttribute('aria-invalid','true');e.setAttribute('aria-describedby',s.id);e.focus();return false};
const setCode=c=>{const k=S.codes.find(x=>x.on&&x.code.toUpperCase()===en(c).toUpperCase());if(!k)return false;S.code=k.code;toast('کد '+k.code+' فعال شد.');return true};
// The shipping price is worked out again here from the address and the method. A price sent by the page is never used.
function place(){const u=me(),{pick,ship}=split(),k=code(),c=clinic(),sh=shipNow();
 if(sh.need&&!(sh.q&&sh.to.line)){toast('نشانی و روش ارسال را انتخاب کنید.');return go('#/cart')}
 if(ship.some(l=>l.q>l.p.stock)){toast('موجودی تغییر کرده است. سبد را بازبینی کنید.');return go('#/cart')}
 const post=sh.p,total=sum(pick)+sum(ship)+post,w=S.use?Math.min(bal(u),total):0,id=S.n++,why={note:'سفارش '+fa0(id)};
 const ln=(l,at)=>({id:l.p.id,n:l.p.n,q:l.q,price:price(l.p),cost:l.p.cost,comm:comm(l.p),at,parts:mv(l.p.id,at==='c'?c.id:0,-l.q,'sale',why)}),lines=[...pick.map(l=>ln(l,'c')),...ship.map(l=>ln(l,'r'))];
 const o={id,uid:u.id,lines,total,post,way:sh.q?{id:sh.q.w.id,n:sh.q.w.n,p:sh.q.p,cod:sh.q.w.cod,km:sh.q.km,kg:sh.q.kg}:null,adr:sh.need?{...sh.to}:null,code:k?.code||'',clinic:c?.id||0,comm:lines.reduce((a,l)=>a+l.comm*l.q,0),pin:String(10000+Math.floor(Math.random()*90000)),st:'paid',picked:false,track:'',at:Date.now()};
 if(w)pay(u,-w,'خرید سفارش '+fa0(id));S.orders.push(o);S.cart={};ui.bank=null;save();go('#/done/'+id)}
const partnerOf=id=>S.users.find(u=>u.role==='partner'&&u.clinic===id);
const csv=(name,rows)=>{const c=x=>{x=String(x??'');if(/^[=+\-@\t]/.test(x))x="'"+x;return'"'+x.replace(/"/g,'""')+'"'},a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(c).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const swap=(l,i,d)=>{const j=i+d;if(l[j])[l[i],l[j]]=[l[j],l[i]]};
const mAt=v=>{const[i,j]=v.split('.');return j===undefined?[S.menu,+i]:[S.menu[i].kids,+j]};
const edArt=()=>by(S.arts,$('form[data-sync=art]')?.dataset.v);
const choose=f=>{pick(id=>{sync();f(id);draw()});return false};

const X={more:()=>{ui.lim+=24},add:v=>{add(v)},less:v=>{if(--S.cart[v]<1)delete S.cart[v]},clear:()=>{S.code=null},swap:v=>{const[a,b]=v.split(':'),l=split().ship.find(x=>x.p.id==a),q=Math.min(l.q,clinic().stock[b]-(S.cart[b]||0));S.cart[a]-=q;if(!S.cart[a])delete S.cart[a];S.cart[b]=(S.cart[b]||0)+q;toast('محصول کلینیک جایگزین شد.')},
 dlg:v=>{ui.dlg=v},close:()=>{ui.dlg=''},drop:(v,b)=>{const m=b.parentElement,o=!m.classList.contains('open');shut();m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);return false},
 unf:v=>{const f=flt(),[k,i]=v.split(':');if(i)f[k]=f[k].filter(x=>x!==i);else f[k]=typeof f[k]==='boolean'?false:'';setF(f)},clearf:()=>{const f=flt();setF({cat:f.cat,brand:[],treat:[],sort:f.sort})},
 shot:v=>{ui.shot=+v},again:()=>{panelBad=false},jump:v=>{document.getElementById(v)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return false},
 ...QX,...SX,...HX,
 otpback:()=>{ui.otp=null},logout:()=>{S.me=null;go('#/')},tab:v=>go('#/admin/'+v),
 bankok:()=>place(),bankno:()=>{ui.bank=null;toast('پرداخت انجام نشد. سبد شما محفوظ است.');go('#/cart')},
 cash:v=>{const c=C(me().clinic),p=P(v),k=S.codes.find(x=>x.clinic===c.id&&x.on);if(!mv(p.id,c.id,-1,'cash'))return;const sum=base(p),share=Math.min(sum,k?comm(p,{...k,rules:k.rules.map(r=>({...r,disc:0}))}):0);c.debt+=sum-share;S.cash.push({at:Date.now(),clinic:c.id,pid:p.id,n:p.n,q:1,sum,share});toast('فروش حضوری ثبت شد.')},
 settle:v=>{const o=by(S.orders,v);if(o.st!=='paid')return;const u=partnerOf(o.clinic);if(o.comm&&!u)return toast('اول در بخش کلینیک‌ها برای این کلینیک یک مسئول تعیین کنید.');o.st='done';if(!o.uid)bare(o);if(o.comm)pay(u,o.comm,'سهم سفارش '+fa0(o.id));toast('سفارش تکمیل شد.')},
 refund:v=>{const o=by(S.orders,v);if(o.st!=='paid')return;o.st='back';const u=U(o.uid);if(u)pay(u,o.total,'برگشت سفارش '+fa0(o.id));else bare(o);o.lines.forEach(l=>mv(l.id,l.at==='c'?o.clinic:0,l.q,'back',{parts:l.parts,note:'سفارش '+fa0(o.id)}));toast(u?'مبلغ به کیف پول و کالا به انبار برگشت.':'کالا به انبار برگشت. این مشتری حذف شده و کیف پولی ندارد.')},
 // Shipping methods
 wadd:()=>{const w={id:nid(S.ship.ways),...wayBlank()};S.ship.ways.push(w);ui.way=w.id},wdel:v=>{if(!confirm('این روش ارسال حذف شود؟'))return false;S.ship.ways=S.ship.ways.filter(w=>w.id!=v)},wmove:v=>{const[i,d]=v.split(':');swap(S.ship.ways,S.ship.ways.findIndex(w=>w.id==i),+d)},won:v=>{const w=by(S.ship.ways,v);w.on=!w.on},wsel:v=>{ui.way=+v},
 wtadd:v=>{const w=by(S.ship.ways,v),L=w.tiers.at(-1);w.tiers.push({to:L?L.to*2:10,p:L?L.p:0})},wtdel:v=>{const[i,j]=v.split(':');by(S.ship.ways,i).tiers.splice(j,1)},shipok:()=>{S.ship.ok=true},
 wfrom:()=>{askPlace('from',S.ship.from,({prov,city,lat,lng,exact})=>{S.ship.from={prov,city,lat,lng,exact}});return false},
 // Home page parts
 hmove:v=>{const[i,d]=v.split(':');swap(S.home,S.home.findIndex(h=>h.id==i),+d)},hon:v=>{const h=by(S.home,v);h.on=!h.on},hdel:v=>{if(!confirm('این ردیف حذف شود؟'))return false;S.home=S.home.filter(h=>h.id!=v)},hadd:()=>{S.home.push({id:nid(S.home),k:'row',on:true,t:'',src:'new',n:10,ids:[]})},heroimg:()=>choose(id=>{S.hero.img=id}),
 fqadd:()=>{S.faq.push(['پرسش تازه','پاسخ'])},fqdel:v=>{S.faq.splice(v,1)},fqmove:v=>{const[i,d]=v.split(':');swap(S.faq,+i,+d)},chk:v=>{P(v).chk='';if(ui.pe?.id==v)ui.pe.chk='';toast('یادداشت بررسی برداشته شد.')},
 debt:v=>{C(v).debt=0},paid:v=>{Object.assign(S.payouts[v],{ok:true,done:Date.now()});toast('تسویه ثبت شد.')},codeon:v=>{S.codes[v].on=!S.codes[v].on},delrule:v=>{const[i,j]=v.split(':');S.codes[i].rules.splice(j,1)},gift:v=>{pay(U(v),50000,'اصلاح مدیر')},
 // Categories, brands, treatments and the header menu
 txmove:v=>{const[k,id,d]=v.split(':');swap(S[k],S[k].findIndex(x=>x.id==id),+d)},txdel:v=>{const[k,id]=v.split(':');if(TX[k][2](+id)||!confirm('این مورد حذف شود؟'))return false;setMenu(PRE[k]+id,false);S[k]=S[k].filter(x=>x.id!=id)},teimg:()=>choose(id=>{ui.te.img=id}),tenoimg:()=>{ui.te.img=0},
 // Sizes, packs and colours
 gone:v=>{const[i,o]=v.split(':');by(S.groups,i).one=o==='1'},gall:v=>{S.groups.forEach(g=>{g.one=v==='1'});toast(v==='1'?'هر محصول با همهٔ گزینه‌هایش یک بار دیده می‌شود.':'هر گزینه جداگانه دیده می‌شود.')},gmove:v=>{const[g,id,d]=v.split(':'),l=by(S.groups,g).items;swap(l,l.findIndex(x=>x.id==id),+d)},gout:v=>{const[i,id]=v.split(':'),g=by(S.groups,i);g.items=g.items.filter(x=>x.id!=id);if(!g.items.length){S.groups=S.groups.filter(x=>x!==g);go('#/admin/groups')}},gdel:v=>{if(!confirm('گروه باز شود؟ محصول‌ها حذف نمی‌شوند.'))return false;S.groups=S.groups.filter(g=>g.id!=v);go('#/admin/groups')},gmake:v=>go('#/admin/groups/'+mkGroup(+v,'اندازه').id),
 mmove:v=>{const[p,d]=v.split(':'),[l,i]=mAt(p);swap(l,i,+d)},mon:v=>{const[l,i]=mAt(v);l[i].on=!l[i].on},mdel:v=>{const[l,i]=mAt(v);if(l[i].kids?.length&&!confirm('این مورد و همهٔ زیرمنوهایش حذف شوند؟'))return false;l.splice(i,1)},madd:v=>{if(v==='')S.menu.push({n:'',to:'page:shop',on:true,kids:[]});else S.menu[v].kids.push({n:'',to:S.cats[0]?'cat:'+S.cats[0].id:'page:shop',on:true})},
 mdrop:v=>{if(usedImg(+v)||!confirm('این عکس حذف شود؟'))return false;dropMedia(+v)},
 // Reviews: one star rating per person counts, the newest approved one
 rvok:v=>{const r=by(S.reviews,v);r.ok=!r.ok;if(r.ok&&r.s)S.reviews.forEach(x=>{if(x!==r&&x.uid===r.uid&&sib(r.pid).includes(x.pid))x.s=0});toast(r.ok?'نظر در سایت دیده می‌شود.':'نظر پنهان شد.')},rvdel:v=>{if(!confirm('این نظر حذف شود؟'))return false;S.reviews=S.reviews.filter(r=>r.id!=v)},
 resdel:v=>{if(!confirm('این پاسخ حذف شود؟'))return false;S.results=S.results.filter(r=>r.id!=v)},
 rescsv:()=>{csv('raydent-form',[['زمان','موبایل',...QUIZ.map(q=>q.q())],...S.results.map(r=>[day(r.at),r.ph,...QUIZ.map(q=>qText(q,r.a[q.k],r.a))])]);return false},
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
 as:v=>{S.me=+v||null;ui.otp=null;ui.pe=ui.te=ui.ue=ui.pg=null;const u=me();go(u?.role==='admin'?'#/admin':u?.role==='partner'?'#/partner':'#/')},reset:()=>{if(!confirm('همهٔ تغییرهای آزمایشی این مرورگر پاک شود؟'))return false;wipeMedia();S=seed();openStock();ui=uiNew();go('#/');toast('داده‌های آزمایشی از نو ساخته شد.')}};

const F={track:(d,v)=>{by(S.orders,v).track=d.t.trim();toast('ارسال ثبت شد و مشتری کد رهگیری را می‌بیند.')},search:d=>go('#/shop'+(d.q.trim()?'?q='+enc(d.q.trim()):'')),code:d=>{if(!setCode(d.c))return fail('c','این کد پیدا نشد یا فعال نیست.');go('#/')},phone:d=>{const ph=en(d.ph);if(!/^09\d{9}$/.test(ph))return fail('ph','شماره باید ۱۱ رقم باشد و با 09 شروع شود.');ui.otp={ph,c:String(10000+Math.floor(Math.random()*90000)),n:0}},
 otp:d=>{if(en(d.c)!==ui.otp.c){if(++ui.otp.n>=5){ui.otp=null;return toast('پنج بار اشتباه شد. کد تازه بگیرید.')}return fail('c','کد درست نیست.')}let u=S.users.find(u=>u.ph===ui.otp.ph);if(!u)S.users.push(u={id:nid(S.users),n:'کاربر '+ui.otp.ph.slice(-4),ph:ui.otp.ph,role:'customer',log:[]});S.me=u.id;ui.otp=null;go(cartN()?'#/cart':'#/account')},
 review:(d,v)=>{const u=me(),t=d.t.trim();if(!u||!t)return;S.reviews.push({id:nid(S.reviews),pid:+v,uid:u.id,s:canRate(u,v)?Math.min(5,+d.s||0):0,t,b:bought(u.id,v),ok:false,at:Date.now(),re:''});toast('نظر شما ثبت شد و بعد از تأیید دیده می‌شود.')},reply:(d,v)=>{by(S.reviews,v).re=d.re.trim();toast('پاسخ ذخیره شد.')},
 keep:d=>{const ph=en(d.ph);if(!/^09\d{9}$/.test(ph))return fail('ph','شماره باید ۱۱ رقم باشد و با 09 شروع شود.');qSave();by(S.results,S.quiz.id).ph=ph},
 top:d=>{pay(me(),+d.a,'شارژ آزمایشی')},
 pay:()=>{const{pick,ship}=split(),sh=shipNow();if(sh.need&&!(sh.q&&sh.to.line)){if(!sh.to?.line)return X.adrnew();$('#shipto')?.scrollIntoView({block:'center'});return warn('برای این نشانی روش ارسالی نداریم. نشانی دیگری انتخاب کنید.')}const t=sum(pick)+sum(ship)+sh.p,due=t-(S.use?Math.min(bal(me()),t):0);if(!due)return place();ui.bank={due};go('#/bank')},
 pin:d=>{const o=S.orders.find(o=>o.clinic===me().clinic&&o.pin===en(d.pin)&&o.st==='paid'&&!o.picked&&o.lines.some(l=>l.at==='c'));if(!o)return fail('pin','سفارشی با این کد در انتظار تحویل نیست.');o.picked=true;toast('سفارش '+fa0(o.id)+' تحویل شد.')},
 payout:d=>{const u=me(),a=+d.a;if(a>bal(u))return fail('a','مبلغ از موجودی بیشتر است.');pay(u,-a,'درخواست تسویه');S.payouts.push({uid:u.id,clinic:u.clinic,a,ok:false,at:Date.now()});toast('درخواست به مدیر رسید.')},
 product:d=>{const bad=S.products.find(p=>+d['sale'+p.id]&&+d['sale'+p.id]>=+d['price'+p.id]);if(bad)return fail('sale'+bad.id,'باید کمتر از قیمت باشد.');for(const p of S.products)if('price'+p.id in d)for(const k of['price','sale','cost'])p[k]=num(d[k+p.id]);toast('قیمت‌ها ذخیره شد.')},
 pedit:()=>{const e=ui.pe,isNew=e.id==='new';if(!e.price)return fail('price','قیمت محصول را وارد کنید.');if(e.sale&&e.sale>=e.price)return fail('sale','باید کمتر از قیمت باشد.');const a=e.ana,o=isNew?blankAna():P(e.id).ana;if(a.on&&!a.by)return fail('aby','دندان‌پزشک این تحلیل را انتخاب کنید.');if(a.on&&words(plain(a.body))<5)return warn('متن تحلیل دندان‌پزشک را بنویسید.');if(['by','t','body','on'].some(k=>a[k]!==o[k]))e.ana={...a,at:Date.now(),set:S.me};const{first,stock,id,min,...r}=structuredClone(e);r.specs=r.specs.filter(s=>s[0]&&s[1]);if(isNew){const n=nid(S.products);S.products.push({...r,id:n,stock:0});if(first)mv(n,0,first,'in',{note:'موجودی اولیه'})}else Object.assign(P(id),r);ui.pe=null;toast('محصول ذخیره شد.');go('#/admin/products')},
 tx:(d,k)=>{const n=d.n.trim();if(!n)return;if(S[k].some(x=>norm(x.n)===norm(n)))return fail('n','این نام از قبل هست.');const x={...term(n,S[k].length),id:nid(S[k])};x.slug=freeSlug(k,x,x.slug);S[k].push(x);toast('«'+n+'» اضافه شد. جزئیاتش را کامل کنید.');go('#/admin/tax/'+k+':'+x.id)},
 term:(d,v)=>{const[k,id]=v.split(':'),x=by(S[k],id),{key,menu,has:h,...t}=structuredClone(ui.te);if(!t.n)return fail('n','نام را بنویسید.');if(S[k].some(y=>y!==x&&norm(y.n)===norm(t.n)))return fail('n','این نام از قبل هست.');t.slug=freeSlug(k,x,slugify(t.slug)||slugify(t.n));t.old=x.old.filter(o=>o!==t.slug);if(x.slug!==t.slug)t.old.push(x.slug);Object.assign(x,t);setMenu(PRE[k]+x.id,menu);
  for(const p of S.products){const on=h.includes(p.id);if(k==='treats')p.treats=on?[...new Set([...p.treats,x.id])]:p.treats.filter(i=>i!==x.id);else if(on)p[k==='cats'?'cat':'brand']=x.id}ui.te=null;toast('«'+x.n+'» ذخیره شد.');go('#/admin/tax')},
 gnew:d=>{if(!+d.p)return fail('p','محصول را انتخاب کنید.');go('#/admin/groups/'+mkGroup(+d.p,d.by.trim()).id)},gjoin:(d,v)=>{const l=d.l.trim();if(!+d.p)return fail('p','محصول را انتخاب کنید.');if(!l||raw(d.p))return;by(S.groups,v).items.push({id:+d.p,l});toast('محصول به گروه اضافه شد.')},
 gopt:(d,v)=>{const g=by(S.groups,v),l=d.l.trim(),f=P(g.items[0].id),id=nid(S.products);if(!l||!num(d.price))return;const{min,ord,...c}=structuredClone(f);S.products.push({...c,id,n:g.n+'، '+l,price:num(d.price),sale:0,cost:0,stock:0,st:'',sd:'',specs:c.specs.filter(s=>s[0]!==g.by&&!/تعداد|حجم|وزن|ابعاد/.test(s[0]))});if(num(d.q))mv(id,0,num(d.q),'in',{note:'موجودی اولیه'});g.items.push({id,l});toast('گزینهٔ «'+l+'» اضافه شد.')},
 give:(d,v)=>{if(!+d.p)return fail('p','محصول را انتخاب کنید.');if(!transfer(+d.p,0,+v,+d.q))return fail('q','موجودی رایدنت کافی نیست.');toast('موجودی به کلینیک منتقل شد.')},
 stin:(d,v)=>{const exp=fromJal(d.exp);if(exp===null)return fail('exp','تاریخ شمسی بنویسید، مثل 1406/02/15.');if(mv(+v,0,+d.q,'in',{no:d.no.trim(),exp,note:d.note.trim()}))toast('ورود کالا ثبت شد.')},
 stfix:(d,v)=>{const loc=+d.loc,h=held(v,loc),q=+d.q;if(d.how==='waste'){if(!mv(+v,loc,-q,'waste',{note:d.note.trim()}))return fail('q',q?'این تعداد در این محل موجود نیست.':'تعداد را وارد کنید.')}else if(q===h)return fail('q','موجودی از قبل همین عدد است.');else mv(+v,loc,q-h,'count',{note:d.note.trim()});toast('موجودی اصلاح شد.')},
 stmove:(d,v)=>{if(d.from===d.to)return fail('to','مبدأ و مقصد یکی است.');if(!transfer(+v,+d.from,+d.to,+d.q))return fail('q','موجودی مبدأ کافی نیست.');toast('انتقال ثبت شد.')},
 rule:(d,v)=>{const[scope,target]=d.s.split(':'),k=S.codes[v];if(d.type!=='fixed'&&+d.share>100)return fail('share','درصد نمی‌تواند بیشتر از ۱۰۰ باشد.');const l=scope==='product'?new FormData(frm).getAll('ps'):[target];if(!l.length)return fail('ps','محصول را انتخاب کنید.');for(const t of l){k.rules=k.rules.filter(r=>!(r.scope===scope&&r.target==t));k.rules.push({scope,target:t,disc:+d.disc,type:d.type,share:+d.share})}toast('قانون ذخیره شد.')},
 newcode:d=>{const c=d.c.toUpperCase();if(S.codes.some(k=>k.code===c))return fail('c','این کد قبلاً ساخته شده است.');S.codes.push({code:c,clinic:+d.k,on:true,rules:[]});toast('کد ساخته شد. حالا برایش قانون بگذارید.')},
 hero:d=>{Object.assign(S.hero,{t:d.t.trim(),d:d.d.trim(),b:d.b.trim(),to:d.to});toast('بالای صفحهٔ اصلی ذخیره شد.')},
 set:d=>{Object.assign(S.set,{bt:d.bt.trim(),bd:d.bd.trim(),bb:d.bb.trim(),low:num(d.low)});toast('تنظیمات ذخیره شد.')}};

const mkGroup=(pid,by)=>{const p=P(pid),g={id:nid(S.groups),n:p.n,by:by||'اندازه',one:true,items:[{id:pid,l:''}]};S.groups.push(g);return g};
const freeSlug=(k,x,s)=>{let y=s||k+'-'+x.id,i=2;while(S[k].some(z=>z.id!==x.id&&(z.slug===y||z.old.includes(y))))y=s+'-'+i++;return y};
const gi=e=>{const[g,id]=e.dataset.v.split(':');return by(S.groups,g).items.find(x=>x.id==id)};
const setWay=(e,ok)=>{const[i,k]=e.dataset.v.split(':'),w=by(S.ship.ways,i),v=en(e.value);if(k==='n'){if(v)w.n=v}else if(k==='d')w.d=v;else if(k==='cod')w.cod=v==='1';else w[k]=v===''?(k==='kg0'?0:''):k==='kg0'?Math.max(0,+v||0):num(v)};
const Ch={...SC,wy:e=>setWay(e),wt:e=>{const[i,j,k]=e.dataset.v.split(':'),w=by(S.ship.ways,i);w.tiers[j][k]=num(e.value);if(k==='to')w.tiers.sort((a,b)=>a.to-b.to)},wa:e=>{const w=by(S.ship.ways,e.dataset.v);w.areas=e.checked?[...w.areas,e.value]:w.areas.filter(x=>x!==e.value)},
 sg:e=>{const k=e.name,v=en(e.value);if(k==='road')S.ship.road=Math.min(3,Math.max(1,+v||1));else if(k==='g')S.ship.g=Math.max(1,num(v));else{S.ship.map[k]=v;RM.el=null}},ts:e=>{const t=ui.test,k=e.name;if(k==='prov'){t.prov=e.value;t.city=''}else if(k==='city')t.city=e.value;else t[k]=k==='kg'?Math.max(0,+en(e.value)||0):num(e.value)},
 ht:e=>{by(S.home,e.dataset.v).t=e.value.trim()},hr:e=>{const h=by(S.home,e.dataset.v),k=e.name;if(k==='src')h.src=e.value;else h[k]=num(e.value)},hi:e=>{const h=by(S.home,e.dataset.v),i=+e.value;h.ids=e.checked?[...(h.ids||[]),i]:h.ids.filter(x=>x!==i)},fq:e=>{const[i,k]=e.dataset.v.split(':');if(e.value.trim())S.faq[i][k]=e.value.trim()},gn:e=>{if(e.value.trim())by(S.groups,e.dataset.v).n=e.value.trim()},gby:e=>{if(e.value.trim())by(S.groups,e.dataset.v).by=e.value.trim()},gl:e=>{gi(e).l=e.value.trim()},gx:e=>{gi(e).x=e.value},flt:e=>{const f=flt(),k=e.name.replace(/^[sm]star$/,'star');if(k==='brand'||k==='treat')f[k]=e.checked?[...f[k],e.value]:f[k].filter(x=>x!==e.value);else if(k==='min'||k==='max'||k==='star')f[k]=num(e.value);else f[k]=e.checked;setF(f)},sort:e=>setF({...flt(),sort:e.value}),
 as:e=>X.as(e.value),use:e=>{S.use=e.checked},survey:e=>{S.set.survey=e.checked},qin:e=>{S.quiz.off[e.dataset.v]=!e.checked},role:e=>{const u=U(e.dataset.v),[r,c]=e.value.split(':');u.role=r;if(c)u.clinic=+c;else delete u.clinic},
 min:e=>{const p=P(e.dataset.v);if(e.value==='')delete p.min;else p.min=num(e.value)},aq:e=>{const{q}=at(),b=location.hash.split('?')[0];e.value.trim()?q.set('q',e.value.trim()):q.delete('q');history.replaceState(null,'',b+(q.size?'?'+q:''))},pe:()=>{},alt:e=>{M(e.dataset.v).alt=e.value.trim()},tx:e=>{const[k,id]=e.dataset.v.split(':'),n=e.value.trim();if(!n)return;if(S[k].some(x=>x.id!=id&&norm(x.n)===norm(n)))return toast('این نام از قبل هست.');by(S[k],id).n=n},
 mn:e=>{const[l,i]=mAt(e.dataset.v);l[i].n=e.value.trim()},ml:e=>{const[l,i]=mAt(e.dataset.v);l[i].to=e.value},mu:e=>{const[l,i]=mAt(e.dataset.v);if(!safeUrl(e.value))toast('نشانی باید با https:// یا #/ شروع شود.');l[i].to='url:'+e.value.trim()},
 up:e=>{const d=e.closest('.drop');d?.classList.add('busy');toast('در حال تبدیل عکس‌ها…',true);upload(e.files).then(l=>{sync();draw();if(l.length)toast(fa(l.length)+' عکس تبدیل و اضافه شد.')});return false}};

// ---- Header menu
// A hidden or still empty type, treatment or brand stays out of the menu until it has something to show
const goodLink=to=>{const l=link(to);return l&&!l.off?l:null};
const tree=()=>S.menu.filter(m=>m.on).map(m=>({m,l:goodLink(m.to),kids:m.kids.filter(k=>k.on).map(k=>({n:k.n,l:goodLink(k.to)})).filter(k=>k.l)})).filter(x=>x.l||x.kids.length);
const shut=()=>document.querySelectorAll('.mi.open').forEach(m=>{m.classList.remove('open');m.querySelector('button')?.setAttribute('aria-expanded','false')});
const same=h=>dec(h)===dec(location.hash)||(h==='#/'&&!location.hash),out=h=>/^https?:/.test(h)?' target="_blank" rel="noopener"':'';
const aTag=(l,n)=>`<a href="${esc(l.h)}"${out(l.h)} ${same(l.h)?'aria-current="page"':''}>${esc(n||l.n)}</a>`;
const bigNav=()=>tree().map(({m,l,kids})=>kids.length?`<div class="mi">${l?`${aTag(l,m.n)}<button data-a="drop" aria-expanded="false" aria-label="زیرمنوی ${esc(m.n||l.n)}">${svg(I.down,18)}</button>`:`<button class="lab" data-a="drop" aria-expanded="false">${esc(m.n)}${svg(I.down,18)}</button>`}<div class="dd ${kids.length>8?'two':''}">${kids.map(k=>aTag(k.l,k.n)).join('')}</div></div>`:aTag(l,m.n)).join('');
const smallNav=()=>tree().map(({m,l,kids})=>kids.length?`<details><summary>${esc(m.n||l?.n)}${svg(I.down,20)}</summary>${l?`<a href="${esc(l.h)}"${out(l.h)}>همهٔ ${esc(m.n||l.n)}</a>`:''}${kids.map(k=>aTag(k.l,k.n)).join('')}</details>`:aTag(l,m.n)).join('');
const TITLE={login:'ورود',cart:'سبد خرید',bank:'پرداخت',done:'سفارش ثبت شد',account:'حساب من',partner:'پنل کلینیک',admin:'پنل مدیریت',write:'ویرایش مقاله'};
// The panels are downloaded only by the people who open them
const JS={admin:['cms','clinic','admin'],partner:['clinic'],write:['cms']},got=new Set();let coming=null,panelBad=false;const lazy=r=>Object.hasOwn(JS,r)&&JS[r].some(x=>!got.has(x));
const getPanel=r=>coming||(coming=Promise.all(JS[r].filter(x=>!got.has(x)).map(x=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`js/${x}.js`;s.async=false;s.onload=()=>{got.add(x);ok()};s.onerror=()=>{s.remove();no()};document.head.append(s)}))).catch(()=>{panelBad=true}).then(()=>{coming=null;if(Object.hasOwn(JS,at().r))draw()}));

let last='';const isShop=r=>Object.values(WAY).includes(r);
// After a side sheet closes, the focus goes back to the button that opened it
const opener=id=>$(`[data-a="dlg"][data-v="${id}"]`)?.focus({preventScroll:true});
// The number on the cart jumps when it changes, so the eye finds it
let had=null;const bump=n=>{if(had!==null&&n>had)document.querySelectorAll('.bag i,.tabbar i').forEach(e=>e.classList.add('pop'));had=n};
function draw(){const{r,v,w,q}=at(),u=me();
 if(r==='c'){setCode(v);save();history.replaceState(null,'','#/');return draw()}
 const here=location.hash.split('?')[0];if(here!==last){ui.shot=0;ui.lim=24;if(r!=='a')ui.prev=0;if(!(r==='admin'&&v==='products'&&w)&&ui.pe){const p=P(ui.pe.id);if(!p||Object.keys(p).every(k=>['stock','min'].includes(k)||JSON.stringify(p[k])===JSON.stringify(ui.pe[k])))ui.pe=null}last=here}if(ui.te&&!(r==='admin'&&v==='tax'&&w===ui.te.key))ui.te=null;
 S.arts.forEach(a=>{if(a.state==='pub'&&a.wip&&!(r==='write'&&v==a.id)&&!changed(a))delete a.wip});
 const f=document.activeElement,k=f?.id&&f.closest('#app')?'#'+CSS.escape(f.id):f?.dataset?.a?`[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v||'')}"]`:'',keep=[...document.querySelectorAll('[data-keep]')].map(e=>[e.dataset.keep,e.scrollTop,e.scrollLeft]),shown=$('dialog.dlg[open]')?.id||'';if(lazy(r)&&!panelBad)getPanel(r);
 const n=cartN(),tab=(h,x,i,t)=>`<a href="#/${h}" ${x===r||(x==='shop'&&isShop(r))?'aria-current="page"':''}>${svg(I[i])}${i==='bag'&&n?`<i>${fa(n)}</i>`:''}<span>${t}</span></a>`,ac=u?'account':'login',c=clinic(),work=['admin','partner','write'].includes(r);
 if(r==='survey')pageHead('survey');else head(TITLE[r]||'','',{noindex:!!TITLE[r]});
 $('#app').innerHTML=`<a class="skip" href="#main">رفتن به محتوای صفحه</a><header><div class="w top"><button class="ico mm" data-a="dlg" data-v="menu" aria-label="منو">${svg(I.menu)}</button><a href="#/" class="logo"><img src="images/logo.webp" alt="رایدنت، صفحهٔ اصلی" width="150" height="33"></a><form data-f="search" role="search">${svg(I.find,20)}<input name="q" id="q" type="search" placeholder="دنبال چه محصولی هستید؟" aria-label="جستجوی محصول" value="${isShop(r)?esc(q.get('q')):''}"></form><a class="ut cl" href="#/code">کد کلینیک</a><a class="ut" href="#/${ac}">${svg(I.user)}${u?'حساب من':'ورود'}</a><a class="b bag" href="#/cart" aria-label="سبد خرید، ${fa(n)} عدد">${svg(I.bag,22)}<span>سبد خرید</span>${n?`<i>${fa(n)}</i>`:''}</a></div><nav class="w" aria-label="منوی سایت">${bigNav()}</nav></header>
<main id="main" tabindex="-1">${c&&r!=='home'&&!work?`<p class="w"><span class="strip">${svg(I.pin,20)}خرید از ${esc(c.n)}، کد <b dir="ltr">${esc(S.code)}</b></span></p>`:''}${lazy(r)?`<section class="w sec"><h1 class="vh">پنل</h1>${panelBad?'<div class="empty" role="alert"><h2>پنل باز نشد</h2><p>اینترنت را بررسی کنید.</p><button data-a="again">دوباره امتحان کن</button></div>':wait('در حال باز کردن پنل…')}</section>`:(Object.hasOwn(V,r)?V[r]:V.home)(v,w)}</main>
<footer><div class="w ft"><div><img src="images/logo-light.webp" alt="رایدنت" width="150" height="33" loading="lazy"><p>فروشگاه بهداشت دهان و دندان</p></div><div><h2>فروشگاه</h2>${vis('cats').filter(c=>count('cats',c.id)).map(c=>`<a href="${catUrl(c)}">${esc(c.n)}</a>`).join('')}</div><div><h2>رایدنت</h2><a href="#/${ac}">${u?'حساب من':'ورود'}</a><a href="#/articles">مقاله‌ها</a>${S.set.survey?`<a href="#/survey">${esc(S.set.bb)}</a>`:''}<a href="#/code">کد کلینیک</a></div><div class="seal">جای نشان اینماد</div></div><p class="w fine">نسخهٔ آزمایشی. سفارش و پرداخت واقعی انجام نمی‌شود.</p></footer>
<nav class="tabbar" aria-label="منوی اصلی">${tab('','home','home','خانه')}${tab('shop','shop','grid','محصولات')}${tab('articles','articles','news','مقاله‌ها')}${tab('cart','cart','bag','سبد')}${tab(ac,ac,'user',u?'حساب':'ورود')}</nav>${ui.dlg==='menu'?dlg('menu','منو',`<nav class="mnav">${smallNav()}</nav>`):''}`;
 document.body.classList.toggle('buying',!!$('.stick'));document.body.classList.toggle('work',work);
 $('#demo').innerHTML='<label>آزمایشی، نمایش به‌عنوان <select data-c="as">'+[[0,'مهمان'],[4,'مشتری'],[5,'دندان‌پزشک'],[2,'کلینیک'],[1,'مدیر'],...(S.me&&![1,2,4,5].includes(S.me)?[[S.me,u?.n]]:[])].filter(([i])=>!i||U(i)).map(([i,n])=>opt(i,n,S.me||0)).join('')+'</select></label><button data-a="reset">شروع از نو</button>';
 const d=$('#app dialog.dlg');if(d){if(shown===d.id)d.classList.add('still');d.showModal()}else{ui.dlg='';if(shown)opener(shown)}
 keep.forEach(([k,t,l])=>{const e=$(`[data-keep="${k}"]`);if(e){e.scrollTop=t;e.scrollLeft=l}});
 const tb=$('.adm .tabs'),tn=tb?.querySelector('.on');if(tn&&tb.scrollWidth>tb.clientWidth){const x=tb.getBoundingClientRect(),y=tn.getBoundingClientRect();tb.scrollLeft+=y.left+y.width/2-x.left-x.width/2}
 if(k)($(k)||(f.dataset.a==='add'&&$(`[data-a="add"][data-v="${f.dataset.v}"]`)))?.focus?.({preventScroll:true});qAfter(r==='survey');rails();spy();slow();if(typeof hollow!=='undefined')hollow();document.querySelectorAll('.ptabs [aria-current],.chips [aria-current]').forEach(e=>{const p=e.parentElement,a=e.getBoundingClientRect(),b=p.getBoundingClientRect();if(a.left<b.left)p.scrollLeft-=b.left-a.left+24;else if(a.right>b.right)p.scrollLeft+=a.right-b.right+24});ringMap();bump(n);last=location.hash.split('?')[0];save()}

// Reading an article: the contents list marks the part that is on the screen
let eye;const spy=()=>{eye?.disconnect();const b=[...document.querySelectorAll('.toc button')],h=b.map(x=>document.getElementById(x.dataset.v));if(!b.length)return;
 eye=new IntersectionObserver(()=>{const n=h.findLastIndex(x=>x&&x.getBoundingClientRect().top<innerHeight*.35);b.forEach((x,i)=>i===n?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'))},{rootMargin:'0px 0px -65% 0px'});h.forEach(x=>x&&eye.observe(x))};

// While the pointer is down, wait with redrawing. Otherwise leaving a field to press a button would swallow the click.
let down=false,late=false;const calm=()=>{down=false;if(late)setTimeout(()=>{if(late){late=false;sync();draw()}},0)};
addEventListener('pointerdown',()=>{down=true},true);addEventListener('pointerup',calm,true);addEventListener('pointercancel',calm,true);
const run=(f,...a)=>{sync();if(f?.(...a)!==false){late=false;draw()}};
// Lists rearrange themselves softly: products that stay glide to their new place
const GLIDE=['unf','clearf','need'],soft=()=>document.startViewTransition&&!still();
const glide=f=>{if(!soft())return f();const tag=()=>document.querySelectorAll('.shop .card').forEach((c,i)=>{const b=c.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)c.style.viewTransitionName='c'+(c.querySelector('a')?.hash.match(/\d+/)?.[0]||'x'+i)});tag();const t=document.startViewTransition(()=>{f();tag()});t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>document.querySelectorAll('.card[style]').forEach(c=>c.style.viewTransitionName=''))};
document.addEventListener('click',e=>{if(e.target.closest('.skip')){e.preventDefault();return $('main').focus()}if(!e.target.closest('.mi'))shut();const l=e.target.closest('dialog.dlg a[href]');if(l){l.closest('dialog').close();ui.dlg='';return}if(e.target.matches('dialog.dlg')&&e.target.id){ui.dlg='';return draw()}
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const go=()=>run(X[b.dataset.a],b.dataset.v,b);GLIDE.includes(b.dataset.a)&&!$('dialog.dlg[open]')?glide(go):go()});
// After a menu choice the list closes, even with the mouse still on it. It opens again once the mouse has left.
document.addEventListener('click',e=>{if(e.target.closest('.dd a'))document.body.classList.add('picked')});document.addEventListener('pointerover',e=>{if(!e.target.closest('header nav'))document.body.classList.remove('picked')});
document.addEventListener('close',e=>{if(e.target.id&&e.target.id===ui.dlg){ui.dlg='';opener(e.target.id)}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
document.addEventListener('submit',e=>{e.preventDefault();const f=frm=e.target;run(F[f.dataset.f],Object.fromEntries(new FormData(f)),f.dataset.v)});
document.addEventListener('change',e=>{const k=e.target.dataset.c;if(!k)return;sync();if(Ch[k](e.target)===false)return;if(down)late=true;else if((k==='flt'||k==='sort')&&!$('dialog.dlg[open]'))glide(draw);else draw()});
document.addEventListener('input',e=>unfail(e.target));
// The browser's own messages come in the browser's language and hide behind the top bar: say it in Persian under the first wrong field
document.addEventListener('invalid',e=>{e.preventDefault();const t=e.target,f=t.form,v=t.validity;if(!f||f.querySelector(':invalid:not(fieldset)')!==t)return;for(let d=t.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
const m=v.valueMissing?(t.type==='checkbox'||t.type==='radio'||t.tagName==='SELECT'?'یکی را انتخاب کنید.':'این مورد را پر کنید.'):v.rangeUnderflow?`کمترین مقدار ${fa(t.min)} است.`:v.rangeOverflow?`بیشترین مقدار ${fa(t.max)} است.`:v.badInput?'فقط عدد بنویسید.':v.stepMismatch?'عدد بدون اعشار بنویسید.':t.dataset.bad||'این مورد درست نیست.';if(t.name)fail(t.name,m,f);else warn(m)},true);
// ---- Going from page to page
// A soft cross-fade. The photo of a product travels from the list to its page and back. All of it is skipped when the visitor prefers less motion.
let seen=location.hash,fwd=false;const spots=new Map(),pid=h=>h.match(/^#\/p\/(\d+)/)?.[1];
if('scrollRestoration'in history)history.scrollRestoration='manual';
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#/"]'))fwd=true},true);
// The place on a page is remembered, so "back" returns to the same product in the list
addEventListener('scroll',()=>{if(location.hash===seen)spots.set(seen,{y:scrollY,lim:ui.lim})},{passive:true});
const tileOf=i=>i&&[...document.querySelectorAll(`main .card a[href="#/p/${i}"]>.tile,main .card a[href^="#/p/${i}/"]>.tile`)].find(t=>{const b=t.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight});
addEventListener('hashchange',()=>{sync();ui.dlg='';const from=seen,to=location.hash,back=!fwd&&spots.get(to);fwd=false;
 // Changing the size on a product page keeps the place on the page
 const same=to.split('?')[0]===from.split('?')[0]||(pid(from)&&sib(pid(from)).includes(+pid(to))),quiz=[from,to].every(h=>h.startsWith('#/survey'));seen=to;
 const f=()=>{draw();if(same)return;if(back){ui.lim=back.lim;if(back.lim>24)draw()}scrollTo(0,back?back.y:0);if(!to.startsWith('#/survey')){const h=$('main h1')||$('main');h.tabIndex=-1;h.focus({preventScroll:true})}};
 if(same||quiz||!soft())return f();
 const a=pid(to)?tileOf(pid(to)):$('.shot>.tile');if(a)a.style.viewTransitionName='photo';
 const t=document.startViewTransition(()=>{f();const b=pid(to)?$('.shot>.tile'):tileOf(pid(from));if(a&&b)b.style.viewTransitionName='photo'});t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>document.querySelectorAll('.tile').forEach(x=>x.style.viewTransitionName=''))});
draw();loadMedia().then(n=>{if(n||$('.noimg.load'))draw()});
