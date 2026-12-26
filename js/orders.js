'use strict';
// Orders. Raydent sends an order without a clinic code to the customer's address (line.at 'r').
// With a clinic code everything is handed over in that clinic (line.at 'c') and each line has its own state (line.s),
// because the clinic can give some items now and others later:
//   ok: set aside in the clinic for this patient. wait: the clinic does not have it. req: the clinic asked Raydent for it.
//   sent: on its way to the clinic. got: the patient has it. back: refunded.
// line.from is the place its units were taken from (0 Raydent, or the clinic), or null when nothing could be set aside yet.
const ST={paid:'پرداخت‌شده',done:'تکمیل‌شده',back:'مرجوع‌شده'};
const LS={ok:'آمادهٔ تحویل',wait:'در انتظار کالا',req:'درخواست‌شده از رایدنت',sent:'در راه کلینیک',got:'تحویل شد',back:'مرجوع شد'};
const LATE=['wait','req','sent'],nth=o=>'سفارش '+fa0(o.id),shareOf=l=>l.reduce((a,x)=>a+x.comm*x.q,0),paidFor=l=>l.reduce((a,x)=>a+x.price*x.q,0);
const soldL=o=>o.st==='back'?[]:o.lines.filter(l=>l.s!=='back'),openL=o=>o.st==='paid'?o.lines.filter(l=>l.at==='c'&&!['got','back'].includes(l.s)):[];
// Lines whose share can be paid now. An item handed over does not wait for the others in the same order.
const dueL=o=>o.st==='paid'?o.lines.filter(l=>!l.paid&&l.s!=='back'&&(l.at==='r'||l.s==='got')):[],backL=o=>o.st==='paid'?o.lines.filter(l=>!l.paid&&l.s!=='back'):[];
const ostate=o=>{const k=o.lines.filter(l=>l.at==='c'&&l.s!=='back'),n=s=>k.filter(l=>s.includes(l.s)).length;if(o.st!=='paid'||!k.length)return[o.st,ST[o.st]];return n(['got'])===k.length?['done','تحویل کامل شد']:n(['got'])?['paid','بخشی تحویل شد']:n(['ok'])===k.length?['ok','آمادهٔ تحویل']:n(['ok'])?['paid','بخشی آماده است']:['paid','در انتظار کالا']};
// Taking units for a line, and giving them back
const setAside=(o,l,loc)=>{const p=mv(l.id,loc,-l.q,'sale',{note:nth(o)});l.from=p?loc:null;l.parts=p||[];return!!p};
const letGo=(o,l,loc=l.from,why='free')=>{if(l.from!==null)mv(l.id,loc,l.q,why,{parts:l.parts,note:nth(o)});l.from=null;l.parts=[]};
// Splits a line, so that part of it can be handed over. The line itself keeps the first k units.
const cutLine=(o,l,k)=>{if(k>=l.q)return;const n={...l,q:l.q-k,parts:[]},keep=[];let left=k;for(const x of l.parts){const t=Math.min(left,x.q);if(t)keep.push({...x,q:t});if(x.q>t)n.parts.push({...x,q:x.q-t});left-=t}l.q=k;l.parts=keep;o.lines.splice(o.lines.indexOf(l)+1,0,n);return n};
// The code changes after every visit, so one visit cannot confirm the next
const newPin=o=>{let p;do p=String(10000+Math.floor(Math.random()*90000));while(S.orders.some(x=>x!==o&&x.clinic===o.clinic&&x.pin===p&&x.st==='paid'));return o.pin=p};
const sms=(o,t)=>(o.sms??=[]).push({at:Date.now(),t:'رایدنت: '+t});
const isReady=(o,l)=>{l.s='ok';sms(o,`«${l.n}» در ${cName(o.clinic)} آمادهٔ تحویل است. کد تحویل: ${o.pin}`)};
// The clinic does not have an item it should have: its count is corrected and the item is set aside at Raydent instead
const lack=(o,l)=>{const loc=l.from;if(loc!==null){letGo(o,l);mv(l.id,loc,-l.q,'count',{note:'در کلینیک نبود، '+nth(o)})}l.s='wait';setAside(o,l,0)};
const finish=o=>{if(o.lines.every(l=>l.s==='back'))o.st='back';else if(o.lines.every(l=>l.paid||l.s==='back'))o.st='done';if(o.st!=='paid'&&!o.uid)bare(o)};
const lineAt=v=>{const[i,j]=String(v).split(':'),o=by(S.orders,i);return[o,o?.lines[j]]},myOrder=v=>{const o=by(S.orders,v),u=me();return u?.role==='partner'&&o?.clinic===u.clinic?o:null};
const boss=()=>me()?.role==='admin';

// What a patient can take instead: the admin's own choice, another size, then the closest item of the same type that the clinic has.
// Items for children, orthodontic wires or implants are never offered in place of something else, and the other way round.
const alts=p=>{const c=clinic();if(!c)return[];const sp=x=>x.need.filter(n=>ONLY.includes(n)),ok=x=>x?.on&&x.id!==p.id&&(c.stock[x.id]||0)>(S.cart[x.id]||0),same=x=>{const a=sp(p),b=sp(x);return p.treats.includes(1)===x.treats.includes(1)&&(a.some(n=>b.includes(n))||(!a.length||p.need.includes('daily'))&&(!b.length||x.need.includes('daily')))},near=x=>(x.brand===p.brand)+2*x.treats.filter(t=>p.treats.includes(t)).length+2*x.need.filter(n=>p.need.includes(n)).length-Math.abs(price(x)-price(p))/Math.max(price(x),price(p),1);
 return[...new Set([P(p.swap),...sib(p.id).map(P),...S.products.filter(x=>x.cat===p.cat&&same(x)).sort((a,b)=>near(b)-near(a))])].filter(ok).slice(0,3)};

// ---- One order, as its customer and the admin (ad) see it
const LC={...LS,wait:'هنوز به کلینیک نرسیده',req:'هنوز به کلینیک نرسیده'};
const lineTag=(o,l,w=LS)=>l.at==='r'?`<span class="mute">${l.s==='back'?LS.back:o.track?'ارسال شد':'در انتظار ارسال'}</span>`:`<span class="ls ${l.s}">${w[l.s]}${l.s==='got'&&l.gat?'، '+day(l.gat):''}</span>`;
const place1=c=>`${c?.adr?` نشانی: ${esc(c.adr)}`:''}${c?.tel?` تلفن: <bdi>${esc(c.tel)}</bdi>`:''}`;
function orderCard(o,ad){const R=o.lines.filter(l=>l.at==='r'),w=o.way,live1=o.st==='paid',rdy=openL(o).some(l=>l.s==='ok'),late=openL(o).some(l=>LATE.includes(l.s)),[tc,tn]=ostate(o),due=dueL(o),bk=o.lines.filter(l=>l.s==='back'),sl=soldL(o),last=o.sms?.at(-1);
return`<article class="box w1 ord"><div class="row sp"><h3>${nth(o)}</h3><span class="tag ${tc}">${tn}</span><b class="am">${fa(o.total)} <small>تومان</small></b></div>
${ad?`<p class="mute">${o.at?day(o.at)+'، ':''}${esc(who(o.uid))}${o.clinic?`، ${esc(cName(o.clinic))} (${esc(o.code)})، سهم کلینیک ${fa(shareOf(sl))}${sl.some(l=>l.paid)&&live1?` که ${fa(shareOf(sl.filter(l=>l.paid)))} آن پرداخت شده`:''}، ${sl.every(l=>l.cost)?`سود پس از سهم ${fa(sl.reduce((s,l)=>s+(l.price-l.cost)*l.q,0)-shareOf(sl))}`:'سود نامشخص، چون قیمت خرید ثبت نشده'}`:''}</p>`:o.at?`<p class="mute">${day(o.at)}</p>`:''}
${!ad&&rdy?`<div class="pinb"><span>کد تحویل در ${esc(cName(o.clinic))}</span><b dir="ltr">${o.pin}</b>${place1(C(o.clinic))?`<p class="mute">${place1(C(o.clinic))}</p>`:''}</div>`:''}
${o.lines.map((l,i)=>`<div class="ln"><span><bdi>${esc(l.n)}</bdi> ×&nbsp;${fa(l.q)}${ad?` <small class="mute">${[codeOf(P(l.id)),l.parts?.some(x=>x.no)&&`سری ${l.parts.filter(x=>x.no).map(x=>`<bdi>${esc(x.no)}</bdi>`).join('، ')}`,l.paid&&live1&&'سهم پرداخت شد'].filter(Boolean).join('، ')}</small>`:''}</span><span class="lr">${lineTag(o,l,ad?LS:LC)}${ad&&live1&&['wait','req'].includes(l.s)?`<button class="q" data-a="lsend" data-v="${o.id}:${i}" aria-label="${esc(l.n)} به کلینیک فرستاده شد">فرستاده شد</button>`:''}</span></div>`).join('')}
${!ad&&late?'<p class="mute">وقتی به کلینیک برسد، با پیامک خبر می‌دهیم و همان‌جا تحویل می‌گیرید. مبلغ آن را پرداخته‌اید.</p>':''}${bk.length&&o.st!=='back'?`<p class="mute">${fa(paidFor(bk))} تومان به کیف پول برگشت.</p>`:''}${last&&o.st==='paid'?`<p class="smsb"><b>پیامک آزمایشی، ${day(last.at)}</b>${esc(last.t)}</p>`:''}
${R.length?`<div class="sent2">${svg(I.truck)}<div><b>${w?esc(w.n)+(w.cod?'، هزینه هنگام تحویل':w.p?`، ${fa(w.p)} تومان`:'، رایگان'):'ارسال از رایدنت'}</b>${o.adr?`<p>${esc(adrLine(o.adr))}${o.adr.zip?`، کد پستی ${fa0(o.adr.zip)}`:''}</p>${ad&&o.adr.n?`<p class="mute">${esc(o.adr.n)}، ${fa0(o.adr.ph)}${w?`، ${fa(w.km)} کیلومتر، ${fa1(w.kg)} کیلوگرم`:''}</p>`:''}`:o.ad?`<p>${esc(o.ad)}</p>`:''}${o.track?`<p>کد رهگیری: <bdi>${esc(o.track)}</bdi></p>`:''}</div>${ad&&o.adr?.lat?`<button class="q" data-a="omap" data-v="${o.id}">روی نقشه</button>`:''}</div>`:''}
${ad&&live1?`${R.some(l=>l.s!=='back')&&!o.track?`<form data-f="track" data-v="${o.id}" class="row tr"><label class="f1">کد رهگیری<input name="t" dir="ltr" maxlength="40" required></label><button>ثبت ارسال</button></form>`:''}<div class="row">${due.length?`<button class="q" data-a="settle" data-v="${o.id}">${o.clinic?`پایان مهلت مرجوعی، پرداخت سهم ${sl.length>due.length?fa(due.length)+' محصول: ':''}${fa(shareOf(due))} تومان`:'پایان مهلت مرجوعی'}</button>`:''}${backL(o).length?`<button class="q" data-a="refund" data-v="${o.id}">مرجوع به کیف پول</button>`:''}</div>`:''}</article>`}
const orders=(a,ad)=>a.length?a.slice().reverse().map(o=>orderCard(o,ad)).join(''):'<p class="mute">هنوز سفارشی ثبت نشده است.</p>';

const OX={
// The clinic asks Raydent for an item, confirms that it arrived, or uses its own stock for it
ask:v=>{const[o,l]=lineAt(v);if(!myOrder(o?.id)||l?.s!=='wait')return;l.s='req';l.rat=Date.now();toast('درخواست به رایدنت رسید.')},
came:v=>{const[o,l]=lineAt(v);if(!myOrder(o?.id)||l?.s!=='sent')return;isReady(o,l);toast('پیامک آماده بودن برای بیمار فرستاده شد.')},
mine:v=>{const[o,l]=lineAt(v);if(!myOrder(o?.id)||!['wait','req'].includes(l?.s))return;const h=held(l.id,o.clinic);if(!h)return toast('موجودی کلینیک کافی نیست.');cutLine(o,l,h);letGo(o,l);setAside(o,l,o.clinic);isReady(o,l);toast('از موجودی کلینیک کنار گذاشته شد و بیمار پیامک گرفت.')},
// Raydent sends it, asked or not
lsend:v=>{const[o,l]=lineAt(v);if(!boss()||!['wait','req'].includes(l?.s))return;if(l.from===null&&!setAside(o,l,0))return toast('موجودی رایدنت کافی نیست. اول ورود کالا را ثبت کنید.');l.s='sent';l.sat=Date.now();toast('ثبت شد. کلینیک بعد از رسیدن، آن را تأیید می‌کند.')},
lsendall:v=>{if(!boss())return;let n=0,x=0;for(const{o,l}of needL(C(v)))if(l.s==='req'){if(l.from===null&&!setAside(o,l,0)){x++;continue}l.s='sent';l.sat=Date.now();n++}toast(fa(n)+' درخواست فرستاده شد.'+(x?` برای ${fa(x)} درخواست، موجودی رایدنت کافی نیست.`:''))},
settle:v=>{const o=by(S.orders,v),l=dueL(o),s=shareOf(l),u=partnerOf(o.clinic);if(!boss()||!l.length)return;if(s&&!u)return toast('اول در بخش کلینیک‌ها برای این کلینیک یک مسئول تعیین کنید.');l.forEach(x=>{x.paid=true});finish(o);if(s)pay(u,s,`سهم ${nth(o)}${o.st==='done'&&l.length===soldL(o).length?'':`، ${fa(l.length)} محصول`}`);toast(o.st==='done'?'سفارش تکمیل شد.':'سهم محصول‌های تحویل‌شده پرداخت شد.')},
// Any part of an order can be refunded, always to the wallet. The items go back to where they are now.
refund:v=>{const o=by(S.orders,v),L=backL(o),u=U(o.uid);if(!boss()||!L.length)return false;const all=L.length===o.lines.length;
 sure({t:`مرجوع کردن ${nth(o)}`,l:[u?`مبلغ به کیف پول ${u.n} برمی‌گردد.`:'این مشتری حذف شده و کیف پولی ندارد. فقط کالا به انبار برمی‌گردد.',all&&o.post&&`اگر همهٔ محصول‌ها را انتخاب کنید، ${fa(o.post)} تومان هزینهٔ ارسال هم برمی‌گردد.`],x:`<fieldset><legend>کدام محصول‌ها؟</legend>${L.map(l=>`<label class="c"><input type="checkbox" name="rl" value="${o.lines.indexOf(l)}" checked><span>${esc(l.n)} ×&nbsp;${fa(l.q)}<br><span class="mute">${fa(l.price*l.q)} تومان${l.at==='c'?'، '+LS[l.s]:''}</span></span></label>`).join('')}</fieldset>`,b:'برگشت مبلغ'},d=>{const R=[...d.querySelectorAll('[name=rl]:checked')].map(x=>o.lines[x.value]);if(!R.length)return toast('محصولی انتخاب نشد.');
  for(const l of R){letGo(o,l,l.at==='r'||['wait','req'].includes(l.s)?0:o.clinic,'back');l.s='back'}const sum=paidFor(R)+(o.lines.every(l=>l.s==='back')?o.post||0:0);if(u)pay(u,sum,'برگشت '+nth(o)+(R.length<o.lines.length?`، ${fa(R.length)} محصول`:''));finish(o);toast(u?fa(sum)+' تومان به کیف پول برگشت.':'کالا به انبار برگشت.');draw()});return false}};

const OF={
// The patient's code opens the order it belongs to
pin:d=>{const c=me()?.clinic,o=me()?.role==='partner'&&S.orders.find(o=>o.clinic===c&&o.pin===en(d.pin)&&openL(o).some(l=>l.s==='ok'));if(!o)return fail('pin','سفارش آماده‌ای با این کد نیست.');ui.dv={id:o.id,pin:o.pin};go('#/partner/orders/'+o.id)},
deliver:(d,v)=>{const o=myOrder(v),give=[],miss=[];if(!o)return false;o.lines.forEach((l,i)=>{if(l.s!=='ok'||l.at!=='c')return;const a=d['l'+i];if(a==='got')give.push([l,Math.min(l.q,Math.max(1,num(d['q'+i]||l.q)))]);else if(a==='wait')miss.push(l)});
 if(!give.length&&!miss.length)return warn('محصول آماده‌ای برای تحویل نیست.');if(give.length&&en(d.pin)!==o.pin)return fail('pin',d.pin.trim()?'کد درست نیست. کد تحویل را از بیمار بگیرید.':'کد تحویل بیمار را وارد کنید.');
 for(const[l,k]of give){const r=cutLine(o,l,k);if(r)miss.push(r);l.s='got';l.gat=Date.now()}miss.forEach(l=>lack(o,l));ui.dv=null;const n=openL(o).length;if(!n){toast(nth(o)+' کامل تحویل شد و بسته شد.');return go('#/partner/orders')}
 if(give.length){newPin(o);if(openL(o).some(l=>l.s==='ok'))sms(o,`کد تحویل تازه برای بقیهٔ ${nth(o)}: ${o.pin}`)}toast(give.length?`${fa(give.length)} محصول تحویل شد و ${fa(n)} محصول در انتظار ماند.`:`${fa(miss.length)} محصول در انتظار ماند.`)}};

// Items that clinics are waiting for: the ones they asked for first
const RANK={req:0,wait:1,sent:2},needL=c=>S.orders.filter(o=>o.st==='paid'&&o.clinic&&(!c||o.clinic===c.id)).flatMap(o=>o.lines.map((l,i)=>({o,l,i}))).filter(x=>x.l.at==='c'&&LATE.includes(x.l.s)).sort((a,b)=>RANK[a.l.s]-RANK[b.l.s]||a.o.at-b.o.at);
