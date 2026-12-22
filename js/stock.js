'use strict';
// The only place that changes stock. loc 0 is Raydent, any other number is a clinic.
// Each change is logged, and the batch that expires first leaves first.
const LOW=10,SOON=90,WHY={in:'ورود کالا',count:'اصلاح شمارش',waste:'ضایعات',sale:'فروش آنلاین',cash:'فروش حضوری',back:'مرجوعی',move:'انتقال'};
const held=(pid,loc)=>loc?C(loc)?.stock[pid]||0:P(pid)?.stock||0,place0=loc=>loc?C(loc)?.n||'کلینیک':'رایدنت';
const lots=(pid,loc)=>S.batches.filter(b=>b.pid==pid&&b.q>0&&(loc===undefined||b.loc==loc)).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1);
const daysTo=e=>e?Math.ceil((new Date(e+'T00:00')-Date.now())/864e5):Infinity,soon=b=>daysTo(b.exp)<=SOON,isLow=p=>p.on&&p.stock<=(p.min??LOW);
function mv(pid,loc,q,why,o={}){q=Math.round(q);if(!q||held(pid,loc)+q<0)return null;let parts=[];
 if(q<0){let n=-q;for(const b of lots(pid,loc)){const k=Math.min(n,b.q);b.q-=k;n-=k;parts.push({no:b.no,exp:b.exp,q:k});if(!n)break}if(n)parts.push({no:'',exp:'',q:n})}
 else{parts=o.parts||[{no:o.no||'',exp:o.exp||'',q}];for(const x of parts){const b=S.batches.find(b=>b.pid==pid&&b.loc==loc&&b.no===x.no&&b.exp===x.exp);if(b)b.q+=x.q;else S.batches.push({id:nid(S.batches),pid:+pid,loc:+loc,no:x.no,exp:x.exp,q:x.q})}}
 if(loc){const s=C(loc).stock;s[pid]=(s[pid]||0)+q}else P(pid).stock+=q;
 S.moves.push({id:nid(S.moves),at:Date.now(),pid:+pid,loc:+loc,q,left:held(pid,loc),why,uid:S.me,note:o.note||''});S.batches=S.batches.filter(b=>b.q>0);return parts}
const transfer=(pid,from,to,q,note='')=>{const parts=mv(pid,from,-q,'move',{note:note||'به '+place0(to)});if(parts)mv(pid,to,q,'move',{parts,note:note||'از '+place0(from)});return!!parts};
// Opening stock for the sample shop
const openStock=()=>{S.batches=[];S.moves=[];const d=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
 for(const p of S.products){const q=p.stock,near=p.id===4?20:0;p.stock=0;p.min=p.id===6?50:LOW;if(near)mv(p.id,0,near,'in',{no:'A-040',exp:d(45),note:'موجودی اولیه'});mv(p.id,0,q-near,'in',{no:'A-10'+p.id,exp:[1,4,7,9].includes(p.id)?d(540):'',note:'موجودی اولیه'})}
 for(const c of S.clinics)for(const[i,q]of Object.entries(c.stock)){c.stock[i]=0;mv(+i,c.id,q,'in',{no:'A-10'+i,exp:[1,4,7,9].includes(+i)?d(540):'',note:'موجودی اولیه'})}};
if(!S.batches)openStock();
