'use strict';
// Downloaded only by people who write or manage: choosing products and photos, the text editor and the SEO checks.

// ---- Dialogs for choosing. They sit outside the page, so opening one never disturbs an unfinished form.
const sheet=(title,cls='')=>{const d=document.createElement('dialog');d.className='dlg wideDlg '+cls;d.setAttribute('aria-label',title);document.body.append(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});return d};
const sheetHead=t=>`<div class="dh"><h2>${esc(t)}</h2><button type="button" class="ico" data-x aria-label="بستن">${svg(I.x)}</button></div>`;
const FWD='<path d="m9 6 6 6-6 6"/>',BWD='<path d="m15 6-6 6 6 6"/>',TICK='<path d="m5 12.500 4.500 4.500L19 7.500"/>';
// Options of one product stay next to each other in admin lists
const tidy=l=>{const seen=new Set(),o=[];for(const p of l){if(seen.has(p.id))continue;for(const i of sib(p.id)){const x=l.find(y=>y.id===i);if(x&&!seen.has(i)){seen.add(i);o.push(x)}}}return o};

// Products are chosen by their photo. on: chosen now. only: which ones are offered. lock: cannot be taken off. tag: a line under the name.
function pickP({title='انتخاب محصول',on=[],many=false,only=()=>true,lock=()=>false,tag=()=>''},done){
 const sel=new Set(on.map(Number)),all=tidy(S.products.filter(p=>only(p)||sel.has(p.id)).sort((a,b)=>sel.has(b.id)-sel.has(a.id))),cats=S.cats.filter(c=>all.some(p=>p.cat===c.id)),d=sheet(title,'pickDlg');let q='',cat=0;
 d.innerHTML=`${sheetHead(title)}<div class="pfil"><label class="srch">${svg(I.find,20)}<input type="search" placeholder="نام، کد، بارکد، برند یا نوع" aria-label="جستجوی محصول" ${matchMedia('(pointer:fine)').matches?'autofocus':''}></label>${cats.length>1?`<div class="chips">${[{id:0,n:'همه'},...cats].map(c=>`<button type="button" data-cat="${c.id}" aria-pressed="${!c.id}">${esc(c.n)}</button>`).join('')}</div>`:''}</div>
<div class="lib plib">${all.map(p=>{const t=tag(p);return`<button type="button" data-id="${p.id}" aria-pressed="${sel.has(p.id)}" ${lock(p)?'disabled':''}>${art(p,'170px')}<b>${esc(p.n)}</b><small>${[p.code&&fa0(p.code),esc(by(S.brands,p.brand)?.n),esc(t)].filter(Boolean).join('، ')}</small>${p.on?'':'<span class="wait">پنهان</span>'}<i class="tk">${svg(TICK,18)}</i></button>`}).join('')}<p class="none" hidden>محصولی پیدا نشد.</p></div>${many?'<div class="df"><button type="button" data-ok></button><button type="button" class="t" data-x>انصراف</button></div>':''}`;
 const tiles=[...d.querySelectorAll('[data-id]')],ok=d.querySelector('[data-ok]'),
 count=()=>{if(ok)ok.textContent=sel.size?`ثبت ${fa(sel.size)} محصول`:'ثبت بدون محصول'},
 filter=()=>{let n=0;const m=ky(q)?seek(q,all).m:null;SM.clear();for(const t of tiles){const p=P(t.dataset.id),y=(!cat||p.cat===cat)&&(!m||m.has(p.id));t.hidden=!y;n+=y}d.querySelector('.none').hidden=n>0};
 count();d.addEventListener('input',e=>{q=e.target.value;filter()});
 d.addEventListener('click',e=>{const c=e.target.closest('[data-cat]'),t=e.target.closest('[data-id]');
  if(c){cat=+c.dataset.cat;d.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===c));filter();d.querySelector('.lib').scrollTop=0}
  else if(t){const id=+t.dataset.id;if(!many){d.close();return done([id])}sel.has(id)?sel.delete(id):sel.add(id);t.setAttribute('aria-pressed',sel.has(id));count()}
  else if(e.target.closest('[data-ok]')){d.close();done([...sel])}});
 d.showModal();slow()}

// Every place where products are chosen. n: field name, c: change handler, sort: the order matters.
const kindOf=v=>v.split(':'),FIELD={
 rel:{many:1,sort:1,title:'محصولات مرتبط',only:p=>p.id!==ui.pe?.id},
 swap:{title:'جایگزین در کلینیک',none:'هم‌نوع، خودکار',only:p=>p.id!==ui.pe?.id},
 prods:{many:1,sort:1,title:'محصولات مرتبط',only:p=>p.on},
 has:{many:1,title:'محصول‌ها',lock:(p,v)=>{const[k,id]=kindOf(v);return k!=='treats'&&uses[k](p,+id)},tag:(p,v)=>{const k=kindOf(v)[0];return k==='treats'?'':by(S[k],k==='cats'?p.cat:p.brand)?.n}},
 hand:{many:1,sort:1,c:'hp',title:'محصول‌های این ردیف',only:p=>p.on},
 give:{n:'p',title:'محصول',only:p=>p.stock>0,tag:p=>'موجودی '+fa(p.stock)},
 gnew:{n:'p',title:'محصول',only:p=>!raw(p.id)},
 gjoin:{n:'p',title:'محصول',only:p=>!raw(p.id)},
 rule:{n:'ps',many:1,title:'محصول‌ها'}};
const pTile=(p,o,v)=>{const b=(m,i,l,x='')=>`<button type="button" class="ico" data-m="${m}" aria-label="${l}، ${esc(p.n)}" ${x}>${svg(i,18)}</button>`;return`<div class="pt" data-id="${p.id}"><input type="hidden" name="${o.n}" value="${p.id}">${art(p,'130px')}<b title="${esc(p.n)}">${esc(p.n)}</b>${o.many&&!o.lock?.(p,v)?`<div class="mb">${o.sort?b(-1,FWD,'جلوتر'):''}${b('x',I.x,'حذف')}${o.sort?b(1,BWD,'عقب‌تر'):''}</div>`:''}</div>`};
const pf=(k,ids,v='')=>{const o={n:k,...FIELD[k]},l=ids.map(P).filter(Boolean);return`<div class="pf ${o.many?'many':'one'}" data-pf="${k}" data-v="${esc(v)}" ${o.c?`data-c="${o.c}"`:''} role="group" aria-label="${o.title}">${l.map(p=>pTile(p,o,v)).join('')}${!l.length&&o.none?`<span class="mute">${o.none}</span>`:''}<button type="button" class="q pfa" name="${o.n}" id="pf-${k}${esc(v).replace(/\W/g,'-')}">${svg(I.grid,20)}${l.length?o.many?'افزودن یا تغییر':'تغییر':'انتخاب محصول'}</button>${!o.many&&l.length&&o.none?'<button type="button" class="t" data-m="x">حذف</button>':''}</div>`};
const pfIds=w=>[...w.querySelectorAll('input[type=hidden]')].map(x=>+x.value);
document.addEventListener('click',e=>{const b=e.target.closest('[data-pf] button');if(!b)return;const w=b.closest('[data-pf]'),k=w.dataset.pf,v=w.dataset.v,o=FIELD[k],ids=pfIds(w),m=b.dataset.m,
 put=l=>{const n=dom(pf(k,l,v)).content.firstElementChild;w.replaceWith(n);n.querySelector('.pfa').focus({preventScroll:true});slow();for(const t of['input','change'])n.dispatchEvent(new Event(t,{bubbles:true}))};
 if(!m)return pickP({title:o.title,many:o.many,on:ids,only:o.only,lock:p=>o.lock?.(p,v),tag:p=>o.tag?.(p,v)||''},put);
 const i=ids.indexOf(+b.closest('.pt')?.dataset.id);if(m==='x')ids.splice(Math.max(0,i),1);else swap(ids,i,+m);put(ids)});

// Asks before something is removed for good, and says what goes with it. b: the button, or empty when it is not possible yet. x: extra choices.
function sure({t,l=[],x='',b},done){const d=sheet(t,'sureDlg');d.innerHTML=`${sheetHead(t)}<div class="db"><ul>${l.filter(Boolean).map(y=>`<li>${esc(y)}</li>`).join('')}</ul>${x}</div><div class="df">${b?`<button type="button" class="red" data-ok>${esc(b)}</button>`:''}<button type="button" class="${b?'t':'q'}" data-x>${b?'انصراف':'باشد'}</button></div>`;d.querySelector('[data-ok]')?.addEventListener('click',()=>{d.close();done(d);save()});d.showModal();d.querySelector('.df [data-x]').focus()}

// One photo from the library, or a new one
function pick(done){const d=sheet('انتخاب عکس'),show=()=>{d.innerHTML=`${sheetHead('انتخاب عکس')}<label class="drop">${svg(I.img,28)}<b>افزودن عکس تازه</b><span class="mute">به‌صورت خودکار به WebP و چند اندازه تبدیل می‌شود.</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label><div class="lib">${S.media.slice().reverse().map(m=>`<button type="button" data-m="${m.id}" aria-label="${esc(m.alt||m.n)}">${img(m.id,'140px','',{name:m.n})}</button>`).join('')}</div>`;slow()};
 const end=id=>{d.close();if(id)done(id)};show();d.showModal();
 d.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m)end(+m.dataset.m)});
 d.addEventListener('change',async e=>{e.stopPropagation();const f=e.target.files;if(!f?.length)return;d.querySelector('.drop').classList.add('busy');d.querySelector('.drop b').textContent='در حال تبدیل…';const[id]=await upload(f);id?end(id):show()})}
// A chosen photo with its description for Google and for blind visitors
const altIn=(id,ph='')=>id&&M(id)?`<label>توضیح عکس<input data-c="alt" id="al${id}" data-v="${id}" value="${esc(M(id).alt)}" maxlength="160" placeholder="${esc(ph)}"></label>`:'';
const photo=(id,set,un,ph)=>`${id?img(id,'320px','')+altIn(id,ph):''}<div class="row"><button type="button" class="q" data-a="${set}">${id?'تغییر عکس':'انتخاب عکس'}</button>${id&&un?`<button type="button" class="t" data-a="${un}">حذف</button>`:''}</div>`;

// ---- Text editor. A page can hold several, each in its own .edw box.
const pinned=d=>{const p=P(d.dataset.p);d.contentEditable='false';d.innerHTML=p?`${art(p,'64px')}<span><b>${esc(p.n)}</b><small>${fa(price(p))} تومان</small></span>`:''};
const editable=body=>{const t=dom(clean(body));t.content.querySelectorAll('img').forEach(i=>i.outerHTML=img(i.dataset.m,'700px',i.alt,{x:` data-m="${+i.dataset.m}"`}));t.content.querySelectorAll('[data-p]').forEach(pinned);return t.innerHTML||'<p><br></p>'};
const E=(c,t,l)=>`<button type="button" data-e="${c}" title="${l}" aria-label="${l}">${t}</button>`;
const edBox=(id,html,l,o={})=>`<div class="edw ${o.lite?'lite':''}"><div class="tools" role="toolbar" aria-label="ابزار نوشتن، ${l}">${E('p','متن','متن معمولی')}${E('h2','تیتر','تیتر')}${o.lite?'':E('h3','زیرتیتر','زیرتیتر')}<i></i>${E('bold','<b aria-hidden="true">B</b>','پررنگ')}${E('italic','<em aria-hidden="true">I</em>','مورب')}<i></i>${E('ul',svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',20),'فهرست')}${E('ol',svg('<path d="M10 6h11M10 12h11M10 18h11M4 4.500 5.500 4v4.500M3.500 15.500c.5-1.300 3-1.200 2.700.3-.2 1-2.700 2.700-2.700 2.700h3"/>',20),'فهرست شماره‌دار')}${E('quote','<span aria-hidden="true">«»</span>','نقل‌قول')}<i></i>${E('link',svg('<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',20),'لینک')}${E('img',svg(I.img,20),'عکس')}${o.lite?'':E('prod',svg(I.bag,20)+'محصول','افزودن محصول')}<i></i>${E('undo',svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',20),'برگرداندن')}${E('redo',svg(I.back,20),'انجام دوباره')}</div>
<div class="sbar lbar" hidden><button type="button" class="q" data-e="lprod">${svg(I.grid,20)}لینک به محصول</button><select data-ec="lk" aria-label="لینک به صفحه‌های سایت">${opt('','صفحه‌های سایت')}${Object.values(KIND).map(k=>vis(k).map(c=>opt(tUrl(k,c),c.n)).join('')).join('')}${pub().map(x=>opt(aUrl(x),x.t)).join('')}</select><input class="lurl" dir="ltr" placeholder="https://" aria-label="نشانی لینک"><button type="button" data-e="dolink">ثبت لینک</button><button type="button" class="q" data-e="unlink">حذف لینک</button></div>
<div class="sbar abar" hidden><label>توضیح عکس برای گوگل و نابینایان<input class="aalt" maxlength="160" placeholder="در عکس چه دیده می‌شود؟"></label><label>زیرنویس، اختیاری<input class="acap" maxlength="160"></label><button type="button" class="q" data-e="delimg">حذف عکس</button></div>
<div class="sbar pbar" hidden><button type="button" class="q" data-e="chprod">${svg(I.grid,20)}محصول دیگر</button><button type="button" class="q" data-e="delprod">حذف محصول از متن</button></div>
<div id="${id}" class="ed prose" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${l}" data-ph="${o.ph||''}">${editable(html)}</div></div>`;
let cur=null,imgNow=null,pinNow=null;
const box=()=>cur?.closest('.edw'),bar=(c,on)=>{const b=box()?.querySelector('.'+c);if(b)b.hidden=!on;return b},ex=(c,v)=>{document.execCommand('styleWithCSS',false,false);document.execCommand(c,false,v)};
const back=()=>{const s=getSelection(),r=cur._r;cur.focus({preventScroll:true});s.removeAllRanges();if(r&&cur.contains(r.startContainer))s.addRange(r);else{const n=document.createRange();n.selectNodeContents(cur);n.collapse(false);s.addRange(n)}};
// The buttons show the style of the text the cursor is in
const marks=()=>{const on={bold:document.queryCommandState('bold'),italic:document.queryCommandState('italic')},n=getSelection().anchorNode,b=(n?.nodeType===1?n:n?.parentElement)?.closest('h2,h3,li,blockquote,p')?.nodeName;on.h2=b==='H2';on.h3=b==='H3';on.p=b==='P';on.quote=!!n?.parentElement?.closest('blockquote');box()?.querySelectorAll('.tools [data-e]').forEach(x=>x.dataset.e in on?x.setAttribute('aria-pressed',on[x.dataset.e]):0)};
document.addEventListener('focusin',e=>{const x=e.target.closest('.edw');if(x)cur=x.querySelector('.ed')});
document.addEventListener('selectionchange',()=>{const s=getSelection(),n=s.anchorNode,x=(n?.nodeType===1?n:n?.parentElement)?.closest('.ed');if(x&&s.rangeCount){cur=x;x._r=s.getRangeAt(0).cloneRange();marks()}});
const putImg=id=>{const m=M(id);if(!m||!cur?.isConnected)return;back();ex('insertHTML',`<figure>${img(id,'700px',m.alt,{x:` data-m="${id}"`})}</figure><p><br></p>`);typed()};
const putProds=l=>{back();ex('insertHTML',l.map(i=>`<div data-p="${+i}" contenteditable="false">${esc(P(i).n)}</div>`).join('')+'<p><br></p>');cur.querySelectorAll('[data-p]').forEach(pinned);slow();typed()};
const openAlt=i=>{cur=i.closest('.ed');imgNow=i;const b=bar('abar',true),c=i.closest('figure');b.querySelector('.aalt').value=i.alt;b.querySelector('.acap').value=c?.querySelector('figcaption')?.textContent||'';b.querySelector('.acap').disabled=!c;b.querySelector('.aalt').focus({preventScroll:true})};
const EX={p:()=>ex('formatBlock','P'),h2:()=>ex('formatBlock','H2'),h3:()=>ex('formatBlock','H3'),quote:()=>ex('formatBlock','BLOCKQUOTE'),bold:()=>ex('bold'),italic:()=>ex('italic'),ul:()=>ex('insertUnorderedList'),ol:()=>ex('insertOrderedList'),undo:()=>ex('undo'),redo:()=>ex('redo'),unlink:()=>{ex('unlink');bar('lbar',false)},
 dolink:()=>{const i=box().querySelector('.lurl'),u=safeUrl(i.value);if(!u)return toast('نشانی باید با https:// یا #/ شروع شود.');if(getSelection().isCollapsed)ex('insertHTML',`<a href="${esc(u)}">${esc(i.dataset.n||u)}</a>`);else ex('createLink',u);bar('lbar',false);i.value='';i.dataset.n=''}};
document.addEventListener('mousedown',e=>{if(e.target.closest('.tools button,.sbar button'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('.edw [data-e]');if(b){cur=b.closest('.edw').querySelector('.ed');const k=b.dataset.e,lu=box().querySelector('.lurl');
  if(k==='link'){const l=bar('lbar',box().querySelector('.lbar').hidden);if(!l.hidden)lu.focus();return}
  if(k==='img')return pick(putImg);if(k==='prod')return pickP({title:'افزودن محصول به متن',many:true,only:p=>p.on},l=>l.length&&putProds(l));
  if(k==='lprod')return pickP({title:'لینک به کدام محصول؟',only:p=>p.on},([i])=>{lu.value=pUrl(P(i));lu.dataset.n=P(i).n});
  if(k==='delimg'){(imgNow?.closest('figure')||imgNow)?.remove();bar('abar',false);return typed()}
  if(k==='delprod'){pinNow?.remove();bar('pbar',false);return typed()}
  if(k==='chprod'){const n=pinNow;return pickP({title:'محصول دیگر',on:[n.dataset.p],only:p=>p.on},([i])=>{n.dataset.p=i;pinned(n);slow();typed()})}
  back();EX[k]();marks();return typed()}
 const x=e.target.closest('.edw');if(!x)return;const d=e.target.closest('.ed'),pin=e.target.closest('.ed [data-p]');if(e.target.closest('.ed a'))e.preventDefault();
 if(d){cur=d;bar('abar',false);bar('pbar',!!pin);x.querySelectorAll('.now').forEach(n=>n.classList.remove('now'));pinNow=pin;if(pin)pin.classList.add('now');else if(e.target.matches('img'))openAlt(e.target)}});
document.addEventListener('input',e=>{const t=e.target,c=t.classList;if(c.contains('aalt')&&imgNow)imgNow.alt=t.value;
 if(c.contains('acap')&&imgNow){const g=imgNow.closest('figure');let n=g.querySelector('figcaption');if(!t.value.trim())n?.remove();else{if(!n)g.append(n=document.createElement('figcaption'));n.textContent=t.value}}
 if(c.contains('lurl'))t.dataset.n='';else if(t.closest('form[data-sync]'))typed()});
document.addEventListener('change',e=>{if(e.target.dataset?.ec==='lk'){const u=e.target.closest('.sbar').querySelector('.lurl');u.value=e.target.value;u.dataset.n=e.target.selectedOptions[0].text}});
const files=async l=>{l=[...l].filter(f=>f.type.startsWith('image/'));if(!l.length)return;toast('در حال تبدیل عکس‌ها…',true);const ids=await upload(l);ids.forEach(putImg);if(ids.length)toast(fa(ids.length)+' عکس اضافه شد.')};
const inEd=e=>{const d=e.target.closest?.('.ed');if(d)cur=d;return d};
document.addEventListener('paste',e=>{if(!inEd(e))return;e.preventDefault();const d=e.clipboardData;if(d.files.length)return files(d.files);const h=d.getData('text/html');ex('insertHTML',h?clean(h):d.getData('text/plain').split(/\n+/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join(''));typed()});
document.addEventListener('dragover',e=>{if(inEd(e))e.preventDefault()});
document.addEventListener('drop',e=>{if(inEd(e)&&e.dataTransfer.files.length){e.preventDefault();files(e.dataTransfer.files)}});

// ---- SEO. Everything with a page of its own is read in one shape: T title, D description, B text, I main photo, H heading, u address.
const TERM={T:w=>w.st||w.n,D:w=>w.sd||w.d||plain(w.over).slice(0,150),own:w=>w.sd||w.d,H:w=>w.n,B:w=>w.over,I:w=>w.img,cov:'@teimg',min:40},SK={
 art:{n:'مقاله',T:w=>w.st||w.t,D:w=>w.sd||w.ex,own:w=>w.sd||w.ex,H:w=>w.t,B:w=>w.body,I:w=>w.cover,cov:'@cover',min:300,u:'a'},
 prod:{n:'محصول',T:w=>w.st||w.n,D:w=>w.sd||plain(w.over).slice(0,150),own:w=>w.sd,H:w=>w.n,B:w=>w.over,I:w=>w.imgs[0],cov:'@galadd',min:60,u:'p'},
 cats:{...TERM,n:'نوع محصول',u:'shop'},brands:{...TERM,n:'برند',u:'brand'},treats:{...TERM,n:'درمان',u:'treat'},
 page:{n:'صفحه',T:w=>w.st||PG[w.id][1],D:w=>w.sd||PG[w.id][2],own:()=>1,H:w=>PG[w.id][0],I:()=>0}};
const pages=()=>Object.keys(PG).map(id=>({id,...S.seo.pages[id]}));
const seoAll=()=>[...pages().map(w=>({k:'page',w,h:'#/admin/seo/'+w.id,on:true})),...S.arts.map(a=>({k:'art',w:{...a,...a.wip},h:'#/write/'+a.id,on:a.state==='pub'})),...S.products.map(w=>({k:'prod',w,h:'#/admin/products/'+w.id,on:w.on})),...Object.values(KIND).flatMap(k=>S[k].map(w=>({k,w,h:`#/admin/tax/${k}:${w.id}`,on:w.on})))];
// Google cuts a title by its width on the screen, not by a number of letters
const TW=580,pen=document.createElement('canvas').getContext('2d'),wide=s=>{pen.font='20px Arial';return pen.measureText(s).width},cut=(s,w)=>{if(wide(s)<=w)return s;while(s&&wide(s+'…')>w)s=s.slice(0,-1);return s.trim()+'…'};
const squash=s=>norm(s).replace(/ /g,''),VAGUE=/^(اینجا|این جا|کلیک|کلیک کنید|(روی )?(اینجا|این جا) (را )?کلیک کنید|لینک|ادامه|ادامه مطلب|بیشتر|here|click here)$/;
// Each check: lv (3 important, 1 good to have), ok, t (what to say) and at (where to go to fix it)
function seoList(k,w,all=seoAll()){const d=SK[k],o=[],c=dom(d.B?.(w)).content,kw=squash(w.kw),inn=s=>!!kw&&squash(s).includes(kw),T=d.T(w)||'',D=d.D(w)||'',txt=[...c.children].map(x=>x.textContent).join(' '),n=words(txt),hs=[...c.querySelectorAll('h2,h3')],ps=[...c.querySelectorAll('p,li')].filter(x=>x.textContent.trim()),im=[...c.querySelectorAll('img')],as=[...c.querySelectorAll('a')],
 add=(lv,ok,yes,no,at='',tip='')=>o.push({lv,ok:!!ok,t:ok?yes:no,at,tip:ok?'':tip}),kin=k==='prod'?sib(w.id):[w.id],
 same=f=>{const v=norm(f(k,w)),x=v&&all.find(x=>!(x.k===k&&kin.includes(x.w.id))&&norm(f(x.k,x.w))===v);return x&&SK[x.k].H(x.w)};
 add(3,kw,'کلمهٔ کلیدی دارد','کلمهٔ کلیدی اصلی را بنویسید','kw','همان عبارتی که مشتری در گوگل می‌نویسد.');
 if(!kw)o.miss=5;else{const twin=same((_,x)=>x.kw),m=n?squash(txt).split(kw).length-1:0;
  add(2,!twin,'کلمهٔ کلیدی فقط برای همین صفحه است',`کلمهٔ کلیدی با «${twin}» یکی است`,'kw','دو صفحه با یک کلمه در گوگل رقیب هم می‌شوند.');
  add(3,inn(T),'کلمهٔ کلیدی در عنوان گوگل هست','کلمهٔ کلیدی را در عنوان گوگل بیاورید','st');
  add(1,inn(D),'کلمهٔ کلیدی در توضیح گوگل هست','کلمهٔ کلیدی را در توضیح گوگل بیاورید','sd');
  if(n){add(2,inn(ps[0]?.textContent),'کلمهٔ کلیدی در ابتدای متن هست','کلمهٔ کلیدی را در پاراگراف اول بیاورید','body');
   if(hs.length)add(1,hs.some(h=>inn(h.textContent)),'کلمهٔ کلیدی در یکی از تیترها هست','کلمهٔ کلیدی را در یکی از تیترها بیاورید','body')}
  if(n>=50)add(1,m<=Math.max(3,n*.03),`کلمهٔ کلیدی ${fa(m)} بار در متن آمده`,`کلمهٔ کلیدی ${fa(m)} بار آمده و زیاد است`,'body','چند مورد را با هم‌معنی آن عوض کنید.');
  if(d.u)add(1,inn(w.slug),'کلمهٔ کلیدی در نشانی صفحه هست','کلمهٔ کلیدی را در نشانی صفحه بیاورید','slug')}
 const tw=wide(T),tt=same((y,x)=>SK[y].T(x));
 add(3,T.length>=15&&tw<=TW,'عنوان گوگل کامل دیده می‌شود',T.length<15?'عنوان گوگل کوتاه است':'آخر عنوان در گوگل بریده می‌شود','st',T.length<15?'با برند، نوع یا کاربرد کاملش کنید.':`حدود ${fa(Math.ceil((tw-TW)/tw*T.length))} حرف کوتاه‌ترش کنید.`);
 if(T)add(2,!tt,'عنوان گوگل تکراری نیست',`عنوان گوگل با «${tt}» یکی است`,'st');
 if(!d.own(w))add(2,false,'','توضیح گوگل را بنویسید','sd','اگر خالی بماند، ابتدای متن نشان داده می‌شود.');
 else add(2,D.length>=70&&D.length<=155,'توضیح گوگل اندازه است',D.length<70?`توضیح گوگل کوتاه است، ${fa(D.length)} حرف`:'آخر توضیح در گوگل بریده می‌شود','sd','بین ۷۰ تا ۱۵۵ حرف بنویسید.');
 if(d.u)add(1,w.slug&&w.slug.length<=60,'نشانی صفحه کوتاه است',w.slug?'نشانی صفحه را کوتاه کنید':'نشانی صفحه را بنویسید','slug');
 if(d.B){add(2,n>=d.min,`متن ${fa(n)} کلمه است`,n?`متن فقط ${fa(n)} کلمه است`:'متن را بنویسید','body',`برای ${d.n} دست‌کم ${fa(d.min)} کلمه بنویسید.`);
  if(n>150||k==='art')add(2,c.querySelectorAll('h2').length>=(k==='art'?2:1),'متن تیتر دارد','متن را با تیتر بخش‌بندی کنید','body');
  if(hs[0])add(1,hs[0].nodeName==='H2','ترتیب تیترها درست است','پیش از زیرتیتر یک تیتر بگذارید','h:0');
  let run=0,far=false;for(const x of c.children){if(/^H/.test(x.nodeName))run=0;else run+=words(x.textContent);if(run>300)far=true}if(far)add(1,false,'','یک بخش بیش از ۳۰۰ کلمه بدون تیتر است','body','با یک زیرتیتر به دو بخش تقسیمش کنید.');
  if(n>=50){const lp=ps.map((x,i)=>words(x.textContent)>110?i:-1).filter(i=>i>=0),se=txt.split(/[.!؟?؛]+\s|\n/).filter(x=>x.trim()),ls=se.filter(x=>words(x)>30).length;
   add(1,!lp.length,'پاراگراف‌ها کوتاه‌اند',`${fa(lp.length)} پاراگراف خیلی بلند است`,'p:'+lp[0],'هر پاراگراف را زیر ۱۰۰ کلمه نگه دارید.');add(1,ls<=se.length/4,'جمله‌ها کوتاه‌اند',`${fa(ls)} جمله خیلی بلند است`,'body','هر جمله را زیر ۳۰ کلمه نگه دارید.')}
  const main=d.I(w),pic=k==='prod'?w.imgs.filter(i=>M(i)):main?[main]:[],na=pic.filter(i=>!M(i)?.alt),ni=im.findIndex(i=>!i.alt.trim());
  add(2,main,'عکس دارد','یک عکس اصلی بگذارید',d.cov);if(pic.length)add(2,!na.length,'عکس اصلی توضیح دارد',k==='prod'?`${fa(na.length)} عکس محصول توضیح ندارد`:'توضیح عکس اصلی را بنویسید','#al'+na[0],'در یک جمله بگویید در عکس چه دیده می‌شود.');
  if(im.length)add(3,ni<0,'عکس‌های متن توضیح دارند',`${fa(im.filter(i=>!i.alt.trim()).length)} عکس در متن توضیح ندارد`,'img:'+ni);
  const va=as.findIndex(a=>VAGUE.test(norm(a.textContent))||/^https?:/.test(a.textContent.trim()));if(as.length)add(1,va<0,'متن لینک‌ها گویاست',`متن لینک «${as[va]?.textContent.trim().slice(0,24)}» گویا نیست`,'a:'+va,'بنویسید لینک به کجا می‌رود.')}
 if(k==='art'){add(2,c.querySelector('a[href^="#/"],a[href^="/"],[data-p]'),'به صفحه‌ای از سایت لینک دارد','به یک محصول یا مقالهٔ مرتبط لینک بدهید','body');add(1,as.some(a=>/^https?:/.test(a.getAttribute('href'))),'به منبع بیرونی لینک دارد','به یک منبع معتبر لینک بدهید','body','در مطلب سلامت، منبع به اعتماد خواننده و گوگل کمک می‌کند.');
  add(2,isDoc(U(w.by))||isDoc(U(w.rev)),'دندان‌پزشک نوشته یا بازبینی کرده','یک دندان‌پزشک را برای بازبینی انتخاب کنید','rev');add(1,w.prods.length,'محصول مرتبط دارد','محصول مرتبط انتخاب کنید','prods')}
 if(k==='prod'){add(1,w.treats.length,'درمان مرتبط دارد','درمان مرتبط را انتخاب کنید','treats');add(1,w.specs.filter(s=>s[0]&&s[1]).length>1,'مشخصات دارد','ابعاد، وزن یا مشخصات را بنویسید','sv')}
 return o}
const score=l=>Math.round(l.reduce((s,x)=>s+(x.ok?x.lv:0),0)/((l.reduce((s,x)=>s+x.lv,0)+(l.miss||0))||1)*100),grade=n=>n>=80?['good','خوب']:n>=50?['mid','متوسط']:['low','ضعیف'],todoOf=l=>l.filter(x=>!x.ok).sort((a,b)=>b.lv-a.lv);
const scoreBar=s=>{const[c,t]=grade(s);return`<div class="scr ${c}"><b>${fa(s)}</b><span>از ۱۰۰، ${t}</span><i><em style="width:${s}%"></em></i></div>`};
const fixLi=x=>`<li class="lv${x.lv}"><button type="button" data-a="seoat" data-v="${x.at}"><span class="vh">${x.lv>1?'مهم: ':''}</span><b>${esc(x.t)}</b>${x.tip?`<small>${esc(x.tip)}</small>`:''}</button></li>`;
const seoPanel=(k,w,l)=>{const bad=todoOf(l),good=l.filter(x=>x.ok),list=a=>`<ul class="fix">${a.map(fixLi).join('')}</ul>`;return`${scoreBar(score(l))}${w.noindex?'<p class="note">این صفحه در گوگل نمایش داده نمی‌شود.</p>':''}${bad.length?list(bad.slice(0,4)):'<p class="alln">همهٔ موارد کامل است.</p>'}${bad.length>4?`<details class="more2" data-o="b"><summary>${PLUS}${fa(bad.length-4)} مورد دیگر</summary>${list(bad.slice(4))}</details>`:''}${good.length?`<details class="more2" data-o="g"><summary>${PLUS}${fa(good.length)} مورد درست</summary><ul class="checks">${good.map(x=>`<li>${svg(TICK,18)}${esc(x.t)}</li>`).join('')}</ul></details>`:''}`};
const snippet=(k,w)=>{const d=SK[k],T=d.T(w)||'عنوان صفحه',full=T+(k==='page'&&w.id==='home'?'':' | '+S.seo.site.n);return`<small dir="ltr">raydent.ir${d.u?' › '+d.u:''}${esc(w.slug?' › '+w.slug:k==='page'&&w.id!=='home'?' › '+w.id:'')}</small><b>${esc(cut(full,TW))}</b><p>${esc((s=>s.length>158?s.slice(0,157).trim()+'…':s)(d.D(w)||'توضیح صفحه این‌جا دیده می‌شود.'))}</p>`};
const lenBar=(f,v)=>{const p=f==='st'?wide(v)/TW:v.length/155,ok=f==='st'?v.length>=15&&p<=1:v.length>=70&&p<=1;return`<i><em class="${ok?'':'out'}" style="width:${Math.min(100,p*100)}%"></em></i>${fa(v.length)} حرف${ok?'':p>1?'، بلند است':'، کوتاه است'}`};
const seoBox=(k,w,o={})=>`<fieldset class="seobox" id="seobox"><legend>سئو</legend><div id="seo">${seoPanel(k,w,seoList(k,w))}</div>
<label>کلمهٔ کلیدی اصلی<input name="kw" value="${esc(w.kw)}" maxlength="60"></label>
<div><label>عنوان در گوگل<input name="st" value="${esc(w.st)}" placeholder="${o.pt||'اگر خالی باشد، نام بالا'}" maxlength="120" aria-describedby="len-st"></label><small class="len" id="len-st">${lenBar('st',SK[k].T(w)||'')}</small></div>
<div><label>توضیح در گوگل<textarea name="sd" rows="3" placeholder="${o.pd||'اگر خالی باشد، ابتدای متن'}" maxlength="300" aria-describedby="len-sd">${esc(w.sd)}</textarea></label><small class="len" id="len-sd">${lenBar('sd',SK[k].D(w)||'')}</small></div>
${SK[k].u?`<label>نشانی صفحه<input name="slug" value="${esc(w.slug)}" maxlength="80"></label>${k==='page'?'':'<p class="mute">اگر عوضش کنید، نشانی قبلی هم کار می‌کند.</p>'}`:''}
<h2 class="h3">در گوگل</h2><div class="snip" id="snip">${snippet(k,w)}</div>
<details class="more2" ${w.simg||w.noindex?'open':''}><summary>${PLUS}تنظیمات بیشتر</summary><p>عکس هنگام فرستادن لینک</p><p class="mute">در تلگرام، واتساپ و شبکه‌های اجتماعی. ${w.simg?'':'اگر انتخاب نکنید، عکس اصلی صفحه می‌آید.'}</p>${w.simg?img(w.simg,'320px',''):''}<div class="row"><button type="button" class="q" data-a="simg">${w.simg?'تغییر عکس':'انتخاب عکس'}</button>${w.simg?'<button type="button" class="t" data-a="simgno">حذف</button>':''}</div>${o.lock?'':`<label class="c"><input type="checkbox" name="noindex" ${w.noindex?'checked':''}><span>در گوگل نمایش داده نشود</span></label>`}</details></fieldset>`;
const chip=(k,w)=>{const s=score(seoList(k,w));return`<button type="button" class="scb ${grade(s)[0]}" id="scb" data-a="jump" data-v="seobox">سئو <b>${fa(s)}</b></button>`};
// What the open form is about
const seoNow=()=>{const f=$('form[data-sync]');if(!f)return;switch(f.dataset.sync){case'art':{const a=by(S.arts,f.dataset.v);return a&&['art',wip(a)]}case'pe':return ui.pe&&['prod',ui.pe];case'te':return ui.te&&[ui.te.key.split(':')[0],ui.te];case'pg':return ui.pg&&['page',ui.pg]}};
// Everything typed is read, checked and shown again a moment later. Articles are also saved as a draft.
let tk;const hollow=()=>{const h=$('.etop')?.offsetHeight;if(h)document.body.style.setProperty('--et',h+'px');document.querySelectorAll('.ed').forEach(e=>e.classList.toggle('mt',!e.textContent.trim()&&!e.querySelector('img,[data-p],li')))};
const seoLive=()=>{const x=seoNow();if(!x||!$('#seo'))return;const[k,w]=x,l=seoList(k,w),s=score(l),h=$('#seo'),was=[...h.querySelectorAll('details[open]')].map(d=>d.dataset.o),at=document.activeElement?.closest?.('#seo [data-a]')?.dataset.v;h.innerHTML=seoPanel(k,w,l);was.forEach(o=>{const d=h.querySelector(`[data-o="${o}"]`);if(d)d.open=true});if(at)h.querySelector(`[data-v="${CSS.escape(at)}"]`)?.focus();
 $('#snip').innerHTML=snippet(k,w);$('#len-st').innerHTML=lenBar('st',SK[k].T(w)||'');$('#len-sd').innerHTML=lenBar('sd',SK[k].D(w)||'');const c=$('#scb');if(c){c.className='scb '+grade(s)[0];c.innerHTML=`سئو <b>${fa(s)}</b>`}};
const typed=()=>{hollow();const f=$('form[data-sync]'),s=$('#saved');if(!f)return;const art=f.dataset.sync==='art';if(s)s.textContent=art?'در حال ذخیره…':'تغییر ذخیره‌نشده دارید';clearTimeout(tk);tk=setTimeout(()=>{if(!f.isConnected)return;sync();if(art)save();seoLive();const w=seoNow()?.[1];if(f.slug&&w&&document.activeElement!==f.slug)f.slug.value=w.slug;if(s&&art)s.textContent='پیش‌نویس ذخیره شد'},450)};
const readSeo=(w,d)=>{for(const k of['kw','st','sd'])w[k]=String(d.get(k)||'').trim();if(document.querySelector('[name=noindex]'))w.noindex=d.has('noindex')};
Object.assign(X,{simg:()=>choose(id=>{seoNow()[1].simg=id}),simgno:()=>{seoNow()[1].simg=0},
 // Takes the writer to the thing a check is about
 seoat:v=>{const f=$('form[data-sync]'),[t,i]=v.split(':'),ed=$('#ed');let e;if(ed&&['img','p','a','h'].includes(t)){e=[...ed.querySelectorAll({img:'img[data-m]',p:'p,li',a:'a',h:'h2,h3'}[t])].filter(x=>t==='img'||x.textContent.trim())[+i];if(e){e.scrollIntoView({block:'center'});if(t==='img')openAlt(e);else{e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),1600)}return false}}
  if(t==='body')e=ed;else if(t[0]==='@')e=f.querySelector(`[data-a="${t.slice(1)}"]`);else if(t[0]==='#')e=document.getElementById(t.slice(1));else{e=f.elements[t];if(e&&!e.tagName)e=[...e].find(x=>x.type!=='hidden')}
  if(e){const d=e.closest('details');if(d)d.open=true;e.scrollIntoView({block:'center'});e.focus({preventScroll:true})}return false}});

// ---- Article page
V.write=id=>{const a=by(S.arts,id);if(!a||!canEdit(a))return no('ویرایش مقاله');const w=wip(a),ad=me().role==='admin';
return`<section class="w sec"><h1 class="vh">ویرایش مقاله</h1><form data-sync="art" data-v="${a.id}" data-f="none" class="edit"><div class="etop"><a class="lk" href="${ad?'#/admin/articles':'#/account'}">بازگشت</a><span class="mute" id="saved" role="status">${AST[a.state]}</span><div class="row">${chip('art',w)}<button type="button" class="q" data-a="artview" data-v="${a.id}">پیش‌نمایش</button>${ad?`${a.state==='pend'?`<button type="button" class="q" data-a="artstate" data-v="${a.id}:draft">برگرداندن به نویسنده</button>`:''}${a.state==='pub'?`<button type="button" class="q" data-a="artstate" data-v="${a.id}:draft">لغو انتشار</button>`:''}<button type="button" data-a="artpub" data-v="${a.id}">${a.state==='pub'?'انتشار تغییرها':'انتشار'}</button>`:`<button type="button" data-a="artsend" data-v="${a.id}">فرستادن برای بررسی</button>`}</div></div>
<div class="ebody"><div><label class="vh" for="et">عنوان</label><textarea id="et" name="t" rows="1" class="etitle" placeholder="عنوان مقاله">${esc(w.t)}</textarea><label class="vh" for="ex">خلاصه</label><textarea id="ex" name="ex" rows="2" class="elead" placeholder="خلاصهٔ مقاله در یک یا دو جمله">${esc(w.ex)}</textarea>
${edBox('ed',w.body,'متن مقاله',{ph:'متن مقاله را این‌جا بنویسید. عکس را می‌توانید به داخل متن بکشید.'})}
<fieldset class="gap"><legend>محصولات مرتبط</legend>${pf('prods',w.prods)}<p class="mute">پایین مقاله، با عکس و قیمت دیده می‌شوند.</p></fieldset></div>
<aside data-keep="aside">${seoBox('art',w,{pt:'اگر خالی باشد، عنوان مقاله',pd:'اگر خالی باشد، خلاصهٔ مقاله',lock:!ad})}<fieldset><legend>عکس اصلی</legend>${photo(w.cover,'cover','uncover',w.t)}</fieldset>
${ad?`<fieldset><legend>نویسنده</legend><label>نام نویسنده<select name="by">${S.users.filter(u=>u.role==='admin'||isDoc(u)||u.id===w.by).map(u=>opt(u.id,u.n,w.by)).join('')}</select></label><label>بازبینی دندان‌پزشک<select name="rev">${opt(0,'ندارد',w.rev)}${docs().map(u=>opt(u.id,u.n,w.rev)).join('')}</select></label></fieldset>`:''}
<fieldset><legend>درمان‌های مرتبط</legend>${S.treats.map(x=>`<label class="c"><input type="checkbox" name="treats" value="${x.id}" ${w.treats.includes(x.id)?'checked':''}><span>${esc(x.n)}</span></label>`).join('')}</fieldset></aside></div></form></section>`};
SY.art=f=>{const a=by(S.arts,f.dataset.v),d=new FormData(f);if(!a)return;const w=wip(a),ad=me()?.role==='admin';readSeo(w,d);for(const k of['t','ex'])w[k]=String(d.get(k)||'').trim();const sl=slugify(d.get('slug'));if(sl!==w.slug)w.auto=false;w.slug=w.auto?slugify(w.t):sl;for(const k of['treats','prods'])w[k]=d.getAll(k).map(Number);if(ad){w.by=+d.get('by');w.rev=+d.get('rev')}w.body=clean($('#ed').innerHTML)};
