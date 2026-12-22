'use strict';
// Every upload becomes several WebP files. The browser then downloads only the size its screen needs.
const WIDTHS=[320,640,960,1280,1920],URLS={},M=id=>by(S.media,id);
const svg=(d,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={find:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',bag:'<path d="M5 8h14l1 12H4zM8.500 8a3.500 3.500 0 0 1 7 0"/>',home:'<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4z"/>',grid:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',news:'<path d="M5 4h11v16H7a2 2 0 0 1-2-2zM16 9h3v9a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',truck:'<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>',back:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',pin:'<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4 3 2.500 4-4.500 4 4"/>'};
// Photos still kept by the old shop. If one cannot be loaded, a plain tile with the brand name takes its place.
const DEAD=new Set(),blankImg=t=>`<span class="noimg">${t?`<b>${esc(t)}</b>`:svg(I.img,32)}</span>`;
document.addEventListener('error',e=>{const i=e.target;if(i.nodeName==='IMG'&&i.dataset.u!==undefined){DEAD.add(i.src);i.outerHTML=blankImg(i.dataset.u)}},true);
const img=(id,sizes,alt,o={})=>{const m=M(id);if(m?.url)return DEAD.has(m.url)?blankImg(o.name):`<img src="${esc(m.url)}" alt="${esc(alt??m.alt)}" ${o.now?'fetchpriority="high"':'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" width="640" height="640" data-u="${esc(o.name||'')}"${o.x||''}>`;const f=w=>m.src?`${m.src}-${w}.webp`:URLS[m.id+':'+w];if(!m||!f(m.ws[0]))return m&&!kept?'<span class="noimg load"></span>':blankImg(o.name);return`<img src="${f(m.ws[Math.min(1,m.ws.length-1)])}" srcset="${m.ws.map(w=>f(w)+' '+w+'w').join(', ')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt??m.alt)}" ${o.now?'fetchpriority="high"':'loading="lazy"'} decoding="async"${o.x||''}>`};

// Waiting for something: the smile of the logo with a line of text
const wait=t=>`<div class="wt" role="status"><i class="smw" aria-hidden="true"></i><span>${t}</span></div>`;
// A photo that has not arrived after a moment shows the smile until it does, then fades in
let lw;const slow=()=>{clearTimeout(lw);lw=setTimeout(()=>document.querySelectorAll('main img,dialog img').forEach(i=>{if(!i.complete&&!i.closest('.map'))i.classList.add('load')}),250)};
document.addEventListener('load',e=>{const i=e.target,c=i.classList;if(i.nodeName!=='IMG')return;if(c.contains('load')){c.remove('load');c.add('in')}if(c.contains('leaflet-tile'))i.closest('.map')?.classList.remove('wtg')},true);

// Until the uploaded photos have been read from the browser's storage, their places wait too
let kept=false;let db;const idb=new Promise(r=>{try{const q=indexedDB.open('raydent-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('b');q.onsuccess=()=>r(db=q.result);q.onerror=()=>r(null)}catch{r(null)}});
const store=(mode,f)=>idb.then(d=>d&&new Promise((r,j)=>{const t=d.transaction('b',mode),q=f(t.objectStore('b'));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j(t.error)}));
const loadMedia=async()=>{try{const[k,v]=await Promise.all([store('readonly',s=>s.getAllKeys()),store('readonly',s=>s.getAll())]);(k||[]).forEach((x,i)=>URLS[x]=URL.createObjectURL(v[i]));return(k||[]).length}catch{return 0}finally{kept=true}};
const dropMedia=id=>{const m=M(id);S.media=S.media.filter(x=>x!==m);(m.ws||[]).forEach(w=>{const k=m.id+':'+w;URL.revokeObjectURL(URLS[k]);delete URLS[k];store('readwrite',s=>s.delete(k)).catch(()=>{})})};
const wipeMedia=()=>{Object.keys(URLS).forEach(k=>{URL.revokeObjectURL(URLS[k]);delete URLS[k]});store('readwrite',s=>s.clear()).catch(()=>{})};
async function upload(files){const ids=[];for(const f of files){
 if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)){toast('فقط عکس JPG، PNG، WebP یا AVIF پذیرفته می‌شود.');continue}
 if(f.size>20e6){toast('حجم هر عکس باید کمتر از ۲۰ مگابایت باشد.');continue}
 let b;try{b=await createImageBitmap(f)}catch{toast('این عکس باز نشد. فایل دیگری را امتحان کنید.');continue}
 const id=nid(S.media),ws=[...new Set([...WIDTHS.filter(w=>w<b.width),Math.min(b.width,1920)])],kb=[];let type='webp';
 try{for(const w of ws){const c=document.createElement('canvas');c.width=w;c.height=Math.max(1,Math.round(b.height*w/b.width));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,w,c.height);
  let o=await new Promise(r=>c.toBlob(r,'image/webp',.82));if(o?.type!=='image/webp'){type='jpeg';o=await new Promise(r=>c.toBlob(r,'image/jpeg',.85))}
  if(!o)throw 0;kb.push(o.size);URLS[id+':'+w]=URL.createObjectURL(o);await store('readwrite',s=>s.put(o,id+':'+w)).catch(()=>toast('عکس فقط تا بستن این صفحه می‌ماند، چون حافظهٔ مرورگر پر است.'))}
 S.media.push({id,n:f.name.replace(/\.[^.]+$/,'').slice(0,80),alt:'',w:b.width,h:b.height,ws,kb,from:f.size,type,at:Date.now()});ids.push(id)}catch{ws.forEach(w=>delete URLS[id+':'+w]);toast('تبدیل این عکس انجام نشد.')}
 b.close()}save();return ids}

// Image picker. It sits outside the page, so opening it never disturbs an unfinished form.
function pick(done){const d=document.createElement('dialog');d.className='dlg wideDlg';d.setAttribute('aria-label','انتخاب عکس');const show=()=>{d.innerHTML=`<div class="dh"><h2>انتخاب عکس</h2><button type="button" class="ico" data-x aria-label="بستن">${svg(I.x)}</button></div><label class="drop">${svg(I.img,28)}<b>افزودن عکس تازه</b><span class="mute">به‌صورت خودکار به WebP و چند اندازه تبدیل می‌شود.</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label><div class="lib">${S.media.slice().reverse().map(m=>`<button type="button" data-m="${m.id}" aria-label="${esc(m.alt||m.n)}">${img(m.id,"140px","",{name:m.n})}</button>`).join('')}</div>`;slow()};
 const end=id=>{d.close();d.remove();if(id)done(id)};show();document.body.append(d);d.showModal();
 d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m)end(+m.dataset.m);else if(e.target===d||e.target.closest('[data-x]'))end()});
 d.addEventListener('change',async e=>{e.stopPropagation();const f=e.target.files;if(!f?.length)return;d.querySelector('.drop').classList.add('busy');d.querySelector('.drop b').textContent='در حال تبدیل…';const[id]=await upload(f);id?end(id):show()})}
