'use strict';
// The only place that changes stock. loc 0 is Raydent, any other number is a clinic.
// Each change is logged, and the batch that expires first leaves first.
const SOON=90,WHY={in:'ورود کالا',count:'اصلاح شمارش',waste:'ضایعات',sale:'فروش آنلاین',cash:'فروش حضوری',back:'مرجوعی',free:'آزاد شدن رزرو',move:'انتقال'};
const held=(pid,loc)=>loc?C(loc)?.stock[pid]||0:P(pid)?.stock||0,place0=loc=>loc?cName(loc):'رایدنت';
const lots=(pid,loc)=>S.batches.filter(b=>b.pid==pid&&b.q>0&&(loc===undefined||b.loc==loc)).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1);
const daysTo=e=>e?Math.ceil((new Date(e+'T00:00')-Date.now())/864e5):Infinity,soon=b=>daysTo(b.exp)<=SOON,isLow=p=>p.on&&p.stock<=(p.min??S.set.low);
function mv(pid,loc,q,why,o={}){q=Math.round(q);if(!q||held(pid,loc)+q<0)return null;let parts=[];
 if(q<0){let n=-q;for(const b of lots(pid,loc)){const k=Math.min(n,b.q);b.q-=k;n-=k;parts.push({no:b.no,exp:b.exp,q:k});if(!n)break}if(n)parts.push({no:'',exp:'',q:n})}
 else{parts=o.parts||[{no:o.no||'',exp:o.exp||'',q}];for(const x of parts){const b=S.batches.find(b=>b.pid==pid&&b.loc==loc&&b.no===x.no&&b.exp===x.exp);if(b)b.q+=x.q;else S.batches.push({id:nid(S.batches),pid:+pid,loc:+loc,no:x.no,exp:x.exp,q:x.q})}}
 if(loc){const s=C(loc).stock;s[pid]=(s[pid]||0)+q}else P(pid).stock+=q;
 S.moves.push({id:nid(S.moves),at:Date.now(),pid:+pid,loc:+loc,q,left:held(pid,loc),why,uid:S.me,note:o.note||''});S.batches=S.batches.filter(b=>b.q>0);return parts}
const transfer=(pid,from,to,q,note='')=>{const parts=mv(pid,from,-q,'move',{note:note||'به '+place0(to)});if(parts)mv(pid,to,q,'move',{parts,note:note||'از '+place0(from)});return!!parts};
// Opening stock: the old shop's numbers. The two sample clinics get a few of those same units, so the totals still match.
const openStock=()=>{S.batches=[];S.moves=[];for(const p of S.products){const q=p.stock;p.stock=0;mv(p.id,0,q,'in',{note:'موجودی سایت قبلی'})}
 for(const c of S.clinics){const s=c.stock;c.stock={};for(const[i,q]of Object.entries(s))transfer(+i,0,c.id,q)}};
if(!S.batches)openStock();
