'use strict';
// ---- Safe article HTML. Everything typed or pasted passes through clean() before it is saved or shown.
const KEEP=new Set(['P','H2','H3','STRONG','EM','UL','OL','LI','BLOCKQUOTE','A','BR','HR','FIGURE','FIGCAPTION','IMG','TABLE','THEAD','TBODY','TR','TH','TD']),DROP=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','BUTTON','TEXTAREA','SELECT','SVG','MATH','NOSCRIPT','TEMPLATE','META','LINK','TITLE','VIDEO','AUDIO']),SWAP={B:'STRONG',I:'EM',H1:'H2',H4:'H3',H5:'H3',H6:'H3',DIV:'P'};
function clean(html){const src=document.createElement('template'),out=document.createElement('div');src.innerHTML=String(html||'');
 const walk=(from,to)=>{for(const n of from.childNodes){if(n.nodeType===3){to.append(n.data.replace(/\u00a0/g,' '));continue}if(n.nodeType!==1)continue;const T=n.nodeName.toUpperCase();if(DROP.has(T))continue;
  if(T==='DIV'&&/^\d+$/.test(n.dataset.p||'')){if(P(n.dataset.p)){const d=document.createElement('div');d.dataset.p=n.dataset.p;to.append(d)}continue}
  const t=SWAP[T]||T,nested=t==='P'&&to.closest?.('p,li,h2,h3,figcaption');if(!KEEP.has(t)||nested||(t==='P'&&n.querySelector('p,h1,h2,h3,ul,ol,figure,div,blockquote,table'))){walk(n,to);continue}
  if(t==='IMG'){if(!M(n.dataset.m))continue;const i=document.createElement('img');i.dataset.m=n.dataset.m;i.alt=n.getAttribute('alt')||'';to.append(i);continue}
  const e=document.createElement(t);if(t==='A'){const h=safeUrl(n.getAttribute('href'));if(!h){walk(n,to);continue}e.setAttribute('href',h)}walk(n,e);if(['P','H2','H3','LI','STRONG','EM','A','BLOCKQUOTE','FIGURE'].includes(t)&&!e.textContent.trim()&&!e.querySelector('img'))continue;to.append(e)}};
 walk(src.content,out);
 // Loose text at the top level gets its own paragraph
 let p=null;for(const n of[...out.childNodes]){const inline=n.nodeType===3||['STRONG','EM','A','BR'].includes(n.nodeName);if(!inline){p=null;continue}if(!p){if(n.nodeType===3&&!n.data.trim()){n.remove();continue}p=document.createElement('p');n.before(p)}p.append(n)}
 return out.innerHTML}
const words=t=>(t.match(/[\p{L}\p{N}]+/gu)||[]).length;
// "down" is for texts that sit under a heading of their own, so their headings go one level lower
function render(body,down){const t=document.createElement('template');t.innerHTML=clean(body);const c=t.content,toc=[],n=words(c.textContent);
 c.querySelectorAll('h2').forEach((h,i)=>{h.id='h'+i;toc.push([h.id,h.textContent])});
 c.querySelectorAll('img').forEach(i=>i.outerHTML=img(i.dataset.m,'(max-width:760px) 92vw, 720px',i.alt));
 c.querySelectorAll('a').forEach(a=>{if(/^https?:/i.test(a.getAttribute('href'))){a.target='_blank';a.rel='noopener'}});
 c.querySelectorAll('[data-p]').forEach(d=>{const p=P(d.dataset.p);d.outerHTML=p?.on?`<aside class="pin">${art(p,'96px')}<div><a href="${pUrl(p)}">${esc(p.n)}</a>${cost(p)}</div>${buy(p,'افزودن')}</aside>`:''});
 c.querySelectorAll('table').forEach(x=>{const w=document.createElement('div');w.className='sc';w.tabIndex=0;w.setAttribute('role','group');w.setAttribute('aria-label','جدول');x.replaceWith(w);w.append(x)});
 if(down)for(const[a,b]of[['h3','h4'],['h2','h3']])c.querySelectorAll(a).forEach(h=>{const e=document.createElement(b);e.append(...h.childNodes);h.replaceWith(e)});
 return{html:t.innerHTML,toc,words:n}}
// ---- What search engines and link previews read on each page
const SITE='https://raydent.ir',path=()=>location.hash.replace(/^#/,'').split('?')[0]||'/',full=h=>SITE+(h||'#/').replace(/^#/,''),picUrl=id=>{const m=M(id);return m?m.url||`${SITE}/${m.src||'media/'+[slugify(m.n),m.id].filter(Boolean).join('-')}-${m.ws.at(-1)}.webp`:''};
// Fixed pages: name in the admin panel, and the title and description they have until the admin writes others
const PG={home:['صفحهٔ اصلی','رایدنت، فروشگاه بهداشت دهان و دندان','مسواک، خمیر دندان، نخ دندان، دهانشویه و لوازم مراقبت از لثه، ارتودنسی و ایمپلنت در فروشگاه رایدنت.'],shop:['همهٔ محصولات','همهٔ محصولات','همهٔ محصولات رایدنت با فیلتر نوع، برند، درمان و قیمت.'],articles:['مقاله‌ها','مقاله‌ها','راهنمای مراقبت از دهان و دندان از رایدنت و دندان‌پزشکان.'],survey:['فرم انتخاب محصول','فرم انتخاب محصول','با حداکثر ۶ پرسش کوتاه، محصول مناسب هر مرحله از مراقبت روزانه را پیدا کنید.'],code:['کد کلینیک','کد کلینیک','کد دندان‌پزشک یا کلینیک خود را وارد کنید و محصولات و تخفیف همان کلینیک را ببینید.']};
function head(t,d,o={}){const X=S.seo.site,title=t?t+(o.whole?'':' | '+X.n):PG.home[1],desc=d||PG.home[2];document.title=title;const set=(sel,tag,at)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(tag);document.head.append(e)}for(const k in at)e.setAttribute(k,at[k]);return e},m=(k,v,c)=>set(`meta[${k}="${v}"]`,'meta',{[k]:v,content:c||''}),url=SITE+encodeURI(dec(o.url?o.url.replace(/^#/,''):path()));
 m('name','description',desc);m('property','og:title',title);m('property','og:description',desc);m('property','og:type',o.type||'website');m('property','og:url',url);m('property','og:site_name',X.n);m('property','og:locale','fa_IR');m('property','og:image',picUrl(o.img)||picUrl(X.img)||picUrl(S.hero.img));m('name','twitter:card','summary_large_image');if(X.gv)m('name','google-site-verification',X.gv);set('link[rel=canonical]','link',{rel:'canonical',href:url});
 // The prototype itself must stay out of Google, so this only notes what the real shop will say
 document.documentElement.dataset.index=o.noindex?'no':'yes';
 const l=[].concat(o.ld||[]);set('script[type="application/ld+json"]','script',{type:'application/ld+json'}).textContent=l.length?JSON.stringify({'@context':'https://schema.org',...(l.length>1?{'@graph':l}:l[0])}):''}
const trail=l=>({'@type':'BreadcrumbList',itemListElement:l.map(([n,h],i)=>({'@type':'ListItem',position:i+1,name:n,item:full(h)}))});
const pageHead=k=>{const p=S.seo.pages[k],X=S.seo.site;head(p.st||PG[k][1],p.sd||PG[k][2],{img:p.simg,noindex:p.noindex,whole:k==='home',ld:k==='home'?{'@type':'Organization',name:X.n,url:SITE,logo:SITE+'/images/logo.webp',...(X.tel?{telephone:X.tel}:{}),...(X.ig?{sameAs:[X.ig]}:{})}:0})};
const termHead=(k,x)=>head(x.st||x.n,x.sd||x.d||plain(x.over).slice(0,150),{img:x.simg||x.img,noindex:x.noindex,url:tUrl(k,x),ld:trail([['فروشگاه','#/shop'],[x.n,tUrl(k,x)]])});
const productHead=(p,n)=>{const c=by(S.cats,p.cat),d=plain(p.over);head(p.st||p.n,p.sd||d.slice(0,150)||p.n,{type:'product',img:p.simg||p.imgs[0],noindex:p.noindex,url:pUrl(p),ld:[{'@type':'Product',name:p.n,sku:p.code||String(p.id),image:p.imgs.map(picUrl).filter(Boolean),url:full(pUrl(p)),...(G(p.id)?{isVariantOf:{'@type':'ProductGroup',name:G(p.id).n}}:{}),description:d||p.n,category:c?.n,brand:{'@type':'Brand',name:by(S.brands,p.brand)?.n},offers:{'@type':'Offer',priceCurrency:'IRR',price:price(p)*10,availability:'https://schema.org/'+(p.stock?'InStock':'OutOfStock')},...(n?{aggregateRating:{'@type':'AggregateRating',ratingValue:+avg(p.id).toFixed(1),reviewCount:n}}:{})},trail([['فروشگاه','#/shop'],...(c?[[c.n,catUrl(c)]]:[]),[p.n,pUrl(p)]])]})};
const articleHead=a=>head(a.st||a.t,a.sd||a.ex,{type:'article',img:a.simg||a.cover,noindex:a.noindex,url:aUrl(a),ld:[{'@type':'Article',headline:a.t,description:a.sd||a.ex,image:[picUrl(a.cover)].filter(Boolean),inLanguage:'fa',datePublished:new Date(a.at||Date.now()).toISOString(),dateModified:new Date(a.up||Date.now()).toISOString(),author:{'@type':'Person',name:U(a.by)?.n,...(U(a.by)?.doc?.sp?{jobTitle:U(a.by).doc.sp}:{})},publisher:{'@type':'Organization',name:S.seo.site.n}},trail([['مقاله‌ها','#/articles'],[a.t,aUrl(a)]])]});

// ---- Articles: a published article is changed in a draft (wip), which visitors see only after it is published again
const AST={draft:'پیش‌نویس',pend:'در انتظار بررسی',pub:'منتشرشده'},AF=['t','ex','body','cover','slug','st','sd','kw','simg','treats','prods','by','rev','noindex'];
const canEdit=a=>{const u=me();return u?.role==='admin'||(isDoc(u)&&a.by===u.id&&a.state!=='pub')};
const wip=a=>(a.wip&&(a.wip.id=a.id),a.wip)||(a.wip={id:a.id,...Object.fromEntries(AF.map(k=>[k,structuredClone(a[k])])),auto:!a.slug});
const newArt=()=>{const a={id:nid(S.arts),t:'',ex:'',body:'',cover:0,slug:'',...blankSeo(),treats:[],prods:[],by:S.me,rev:0,state:'draft',at:0,up:0,old:[]};S.arts.push(a);return a};
const commit=a=>{const w=wip(a);for(const k of AF)a[k]=w[k];a.up=Date.now();delete a.wip};
const changed=a=>!!a.wip&&AF.some(k=>JSON.stringify(a[k])!==JSON.stringify(a.wip[k]));
const slugFree=(a,s)=>{let x=s||'article-'+a.id,i=2;while(S.arts.some(b=>b!==a&&(b.slug===x||b.old.includes(x))))x=(s||'article')+'-'+i++;return x};
// Reading unfinished forms, so a redraw never loses what was typed. The readers are in js/cms.js and js/admin.js.
const SY={},sync=()=>{const f=$('form[data-sync]');if(f)SY[f.dataset.sync]?.(f)};
