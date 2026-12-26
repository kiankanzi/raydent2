'use strict';
// Search. A visitor can type a name, a product code, a barcode, a brand, a type, a treatment or a detail such as a size,
// with Persian or English letters and digits. Small typing mistakes and a forgotten keyboard language are put right.
const ky=s=>norm(en(s)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[آأإ]/g,'ا').replace(/[ةۀ]/g,'ه').replace(/ى/g,'ی').replace(/ؤ/g,'و').replace(/ئ/g,'ی').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const STOP=new Set(['کد','بارکد','محصول','محصولات','خرید','قیمت','برای','از','با','و','code']);
// "oral b" is one word here, because products write it as OralB, Oral-B and Oral B
const toks=q=>{const a=ky(q).split(' ').filter(Boolean),b=a.filter(w=>!STOP.has(w)),o=[];for(const w of b.length?b:a)/^[a-z]$/.test(w)&&/^[a-z]+$/.test(o.at(-1)||'')?o[o.length-1]+=w:o.push(w);return o};
const field=(w,l)=>{const t=' '+ky(l.filter(Boolean).join(' '))+' ';return[w,t,t.replace(/ /g,'')]},names=x=>x?[x.n,x.en,x.aka]:[];
let IX=new Map(),SM=new Map();const newSeek=()=>{IX=new Map();SM=new Map()};
// What is known about a product, the most telling part first
const ix=p=>{let x=IX.get(p.id);if(!x){const g=raw(p.id);x={code:ky(p.code),bar:ky(p.bar).replace(/^0+/,''),f:[field(30,[p.n,g?.n,g?.items.find(i=>i.id===p.id)?.l]),field(24,names(by(S.brands,p.brand))),field(20,names(by(S.cats,p.cat))),field(14,p.treats.flatMap(t=>names(by(S.treats,t)))),field(8,[...p.need.map(k=>NEED[k]),...p.specs.flat()])],get text(){return this.t??=' '+ky(plain(p.over))+' '}};IX.set(p.id,x)}return x};
const inF=([k,t,s],w)=>t.includes(` ${w} `)?k*1.2:w.length>1&&t.includes(' '+w)?k:w.length>2&&t.includes(w)?k*.6:w.length>3&&s.includes(w)?k*.5:0;
const word=(x,w)=>{const z=w.replace(/^0+/,'');return Math.max(!/^\d{4,}$/.test(w)?0:x.code===w?1000:x.code.startsWith(w)?600:w.length>5&&x.bar&&x.bar.includes(z)?x.bar===z?1000:700:0,...x.f.map(f=>inF(f,w)))};
const fitOf=(p,q,deep)=>{const w=toks(q),x=ix(p);let s=0;if(!w.length)return 0;for(const t of w){const b=word(x,t)||(deep&&x.text.includes(t.length>2?t:` ${t} `)?1:0);if(!b)return 0;s+=b}return s+(x.f[0][1].includes(' '+ky(q))?15:0)};
// The nearest known word: one wrong, missing, extra or swapped letter, two in a long word. Numbers are never guessed.
const apart=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]};
const mend=(q,all)=>{const n=new Map();for(const p of all)for(const[,t]of ix(p).f)for(const w of t.split(' '))if(w.length>2)n.set(w,(n.get(w)||0)+1);const o=toks(q).map(w=>{if(/^\d+$/.test(w)||all.some(p=>word(ix(p),w)))return w;const max=w.length>6?2:w.length>3?1:0;let b=[max+1,0,''];for(const[v,c]of n){if(Math.abs(v.length-w.length)>max)continue;const d=apart(w,v);if(d<b[0]||(d===b[0]&&d<=max&&c>b[1]))b=[d,c,v]}return b[2]});return o.every(Boolean)?o.join(' '):''};
// The same keys on the other keyboard language: "ls,h;" is «مسواک»
const KEYS=[..."qwertyuiop[]asdfghjkl;'zxcvbnm,\\"].map((k,i)=>[k,[...'ضصثقفغعهخحجچشسیبلاتنمکگظطزرذدپوپ'][i]]),L2P=new Map(KEYS),P2L=new Map(KEYS.map(([a,b])=>[b,a]).reverse());
const other=q=>{const s=norm(q),m=/[a-z]/.test(s)?L2P:P2L;return[...s].map(c=>m.get(c)||c).join('')};
// m: product id and how well it fits. how: '' found, 'text' only in the descriptions, 'fix' found after putting the words right, 'none'.
const seek=(q,all)=>{const k=(all?'a:':'v:')+q;if(SM.has(k))return SM.get(k);const l=all||live(),go=(x,deep)=>{const m=new Map();if(x)for(const p of l){const s=fitOf(p,x,deep);if(s)m.set(p.id,s)}return m};let r;
 for(const[x,deep,how]of[[q,0,''],[q,1,'text'],[()=>mend(q,l),0,'fix'],[()=>other(q),0,'fix']]){const y=typeof x==='function'?x():x,m=go(y,deep);if(m.size){r={m,q:y,how};break}}
 SM.set(k,r||={m:new Map(),q,how:'none'});return r};
// Brands, types and treatments with this name
const places=q=>{const w=toks(q);return!w.length?[]:[['cats','نوع'],['brands','برند'],['treats','درمان']].flatMap(([k,t])=>vis(k).filter(x=>count(k,x.id)).map(x=>{const f=field(1,names(x));return[Math.min(...w.map(y=>inF(f,y))),k,t,x]})).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,4)};
// A code match comes first. With a clinic code active, what that clinic has comes next.
const nearBy=p=>clinic()?.stock[p.id]>0,bestFirst=m=>(a,b)=>(m.get(b.id)>=600)-(m.get(a.id)>=600)||!!nearBy(b)-!!nearBy(a)||!!has(b)-!!has(a)||m.get(b.id)-m.get(a.id)||newer(a,b);
const codeOf=p=>p?.code?`کد ${fa0(p.code)}`:'';

// ---- Suggestions under the search field while typing
let sgi=-1;const sugBox=()=>$('#sug'),sugOff=()=>{const b=sugBox();if(!b)return;b.hidden=true;b.innerHTML='';sgi=-1;const q=$('#q');q?.setAttribute('aria-expanded','false');q?.removeAttribute('aria-activedescendant')};
function suggest(){const f=$('#q'),b=sugBox(),q=f.value.trim();if(ky(q).length<2)return sugOff();
 const r=seek(q),l=fold(live().filter(p=>r.m.has(p.id)).sort(bestFirst(r.m)),1),pl=places(r.how==='fix'?r.q:q),ar=r.how==='text'?[]:pub().filter(a=>{const x=field(1,[a.t]);return toks(r.q).every(w=>inF(x,w))}).slice(0,2);let n=0;const o=(h,c,t)=>`<a role="option" tabindex="-1" id="sg${n++}" href="${h}" class="${c}" aria-selected="false">${t}</a>`;
 b.innerHTML=!l.length&&!pl.length&&!ar.length?`<p class="sgn">چیزی پیدا نشد. نام، کد محصول، برند یا نوع را امتحان کنید.</p>`:`${r.how==='fix'?`<p class="sgn">نتیجه برای «${esc(r.q)}»</p>`:''}${pl.length?`<div role="group" aria-label="نوع، برند و درمان" class="sgp">${pl.map(([,k,t,x])=>o(tUrl(k,x),'sgc',`<span class="mute">${t}</span> ${esc(x.n)}`)).join('')}</div>`:''}${l.length?`<div role="group" aria-label="محصول‌ها">${l.slice(0,5).map(p=>o(pUrl(p),'sgr',`<span class="thm">${art(p,'48px')}</span><span class="f1"><b>${esc(G(p.id)?.n||p.n)}</b><small>${[codeOf(p),nearBy(p)?`<i class="here">در کلینیک</i>`:has(p)?'':'ناموجود'].filter(Boolean).join('، ')}</small></span><span class="sgm">${fa(price(p))} <small>تومان</small></span>`)).join('')}</div>`:''}${ar.length?`<div role="group" aria-label="مقاله‌ها">${ar.map(a=>o(aUrl(a),'sgr',`<span class="sgi">${svg(I.news,22)}</span><span class="f1"><b>${esc(a.t)}</b><small>مقاله</small></span>`)).join('')}</div>`:''}${l.length>5?o('#/shop?q='+enc(q),'sga',`دیدن هر ${fa(l.length)} نتیجه`):''}`;
 b.hidden=false;sgi=-1;f.setAttribute('aria-expanded','true');f.removeAttribute('aria-activedescendant');slow();$('#sgs').textContent=l.length?fa(l.length)+' محصول پیدا شد':'چیزی پیدا نشد'}
document.addEventListener('input',e=>{if(e.target.id==='q')suggest()});
document.addEventListener('focusin',e=>{if(e.target.id==='q'){if(e.target.value.trim()&&e.target.value!==at().q.get('q'))suggest()}else if(!e.target.closest?.('header form'))sugOff()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header form'))sugOff()});
document.addEventListener('keydown',e=>{if(e.target.id!=='q')return;const l=[...sugBox().querySelectorAll('[role=option]')];if(e.key==='Escape'&&!sugBox().hidden){e.preventDefault();sugOff()}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&l.length){e.preventDefault();sgi=(sgi+(e.key==='ArrowDown'?1:l.length+(sgi<0?1:0)-1)+l.length)%l.length;l.forEach((x,i)=>x.setAttribute('aria-selected',i===sgi));l[sgi].scrollIntoView({block:'nearest'});e.target.setAttribute('aria-activedescendant',l[sgi].id)}else if(e.key==='Enter'&&sgi>=0&&l[sgi]){e.preventDefault();l[sgi].click()}});
document.addEventListener('click',e=>{if(e.target.closest('#sug a')){sugOff();$('#q')?.blur()}});
