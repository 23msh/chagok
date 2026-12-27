{
'use strict';
/* ---------- 도구 ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RMQ=matchMedia('(prefers-reduced-motion: reduce)');const rm=()=>RMQ.matches;
const SVGT=new Set(['svg','g','rect','path','line','text','circle','polyline','polygon','title','defs','mask']);
function el(t,a,...kids){
  const e=SVGT.has(t)?document.createElementNS('http://www.w3.org/2000/svg',t):document.createElement(t);
  if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;
    if(k==='text')e.textContent=v;
    else if(k==='style'&&typeof v==='object'){for(const [sk,sv] of Object.entries(v))sk.startsWith('--')?e.style.setProperty(sk,sv):e.style[sk]=sv}
    else if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);
    else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9)){if(c==null||c===false)continue;e.append(c instanceof Node?c:String(c))}
  return e}
const clear=n=>{n.replaceChildren();return n};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// 아이콘은 무료 세트 Lucide(ISC 라이선스) 하나에서만 골라 써요
const ICON={flip:'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',search:'M21 21l-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',cal:'M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18',expand:'M15 3h6v6M21 3l-7 7M3 21l7-7M9 21H3v-6',dots:'M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',grip:'M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',close:'M18 6 6 18M6 6l12 12',chev:'M6 9l6 6 6-6',check:'M20 6 9 17l-5-5',sun:'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'};
const icon=(n,cls='')=>el('svg',{viewBox:'0 0 24 24',width:20,height:20,class:'ic '+cls,'aria-hidden':'true'},el('path',{d:ICON[n]}));
const nf=new Intl.NumberFormat('ko-KR');
const won=n=>(n<0?'-':'')+'₩'+nf.format(Math.round(Math.abs(n)));
const trim=x=>x.replace(/\.0$/,'');
function short(n,compact){const a=Math.abs(n),s=n<0?'-':'';
  if(a>=1e8)return s+'₩'+trim((a/1e8).toFixed(1))+'억';
  if(a>=1e6)return s+'₩'+nf.format(Math.round(a/1e4))+'만';
  if(compact&&a>=1e4)return s+'₩'+trim((a/1e4).toFixed(1))+'만';
  return won(n)}
const axS=v=>short(v,true).replace('₩','');
const pct=(x,d=1)=>trim((x*100).toFixed(d))+'%';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d||1)};
const TODAY=new Date();TODAY.setHours(0,0,0,0);const TODAYS=ymd(TODAY);
const WD=['일','월','화','수','목','금','토'];
const PAY=10;
function periodOf(s){let [y,m,d]=s.split('-').map(Number);if(d<PAY){m--;if(m<1){m=12;y--}}return `${y}-${pad(m)}`}
const pStart=k=>{const [y,m]=k.split('-').map(Number);return new Date(y,m-1,PAY)};
const pEnd=k=>{const [y,m]=k.split('-').map(Number);return new Date(y,m,PAY-1)};
const pDays=k=>Math.round((pEnd(k)-pStart(k))/864e5)+1;
function addP(k,n){let [y,m]=k.split('-').map(Number);m+=n;y+=Math.floor((m-1)/12);m=((m-1)%12+12)%12+1;return `${y}-${pad(m)}`}
function pRange(a,b){const r=[];for(let k=a;k<=b&&r.length<600;k=addP(k,1))r.push(k);return r}
const pLabel=k=>+k.slice(5)+'월';
const pLabelY=k=>`${k.slice(2,4)}년 ${+k.slice(5)}월`;
const pSpan=k=>{const s=pStart(k),e=pEnd(k);return `${s.getMonth()+1}.${s.getDate()}~${e.getMonth()+1}.${e.getDate()}`};
const CUR=periodOf(TODAYS);
const dayOff=s=>Math.round((pd(s)-pStart(periodOf(s)))/864e5);
const calMonth=k=>{const d=pStart(k);return `${d.getFullYear()}년 ${d.getMonth()+1}월`};

/* ---------- 상태 ---------- */
const KEY='gagyebu.v3',OLDKEY='gagyebu.v2';
const START='2026-12-19',START_P='2026-12',DEF_END='2027-08-08',END_MAX='2030-12-31';
let END_D=DEF_END,END_P=periodOf(DEF_END),MAXD=DEF_END;
const PRE_SPENT=650000-549125; // 12월 19일 전에 이미 쓴 돈
const DEF_SET={budget:150000,salary:650000,saveAmt:500000,startSave:1400000,goal:5000000,cats:['식비','교통','외출비'],memo:'적금 계좌 메모를 적어 두세요',auto:true,theme:'',endDate:DEF_END};
let uidN=0;const nid=()=>Date.now().toString(36)+(uidN++).toString(36)+Math.random().toString(36).slice(2,6);
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);if(o&&Array.isArray(o.tx))return o}}catch(e){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify({...S,tx:S.tx.map(t=>{if(!t.del)return t;const c={...t};delete c.del;return c})}))}catch(e){}}
function freshState(set){return{v:3,set:set||{...DEF_SET,cats:[...DEF_SET.cats]},tx:[
    {id:nid(),date:'2026-12-10',type:'in',amt:650000,cat:'',memo:'12월 월급',auto:1,c:1},
    {id:nid(),date:'2026-12-18',type:'out',amt:PRE_SPENT,cat:'',memo:'12월 19일 전 소비 (₩650,000 → ₩549,125)',pre:1,c:2}],
  notes:[],auto:{[START_P]:1},goalHit:false}}
function migrate(){try{const r=localStorage.getItem(OLDKEY);if(!r)return null;const o=JSON.parse(r);if(!o||!Array.isArray(o.tx))return null;
  const n=freshState(),os=o.set||{};for(const k of ['budget','salary','saveAmt','startSave','goal','memo','theme','auto'])if(os[k]!=null)n.set[k]=os[k];
  if(Array.isArray(os.cats)&&os.cats.length)n.set.cats=os.cats.map(String).slice(0,8);if(Array.isArray(o.notes))n.notes=o.notes;
  o.tx.forEach((t,i)=>{if(!t||t.auto||(t.type!=='in'&&t.type!=='out')||!(t.amt>0)||typeof t.date!=='string')return;n.tx.push({id:String(t.id||nid()),date:t.date,type:t.type,amt:Math.round(t.amt),cat:t.cat||'',memo:String(t.memo||''),c:10+i})});return n}catch(e){return null}}
let S=load();if(S)S.tx.forEach(t=>{delete t.archived});
if(!S){S=migrate()||freshState();save()}
S.set={...DEF_SET,...S.set};
const okEnd=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=START&&d<=END_MAX;
function setEnd(){if(!okEnd(S.set.endDate))S.set.endDate=DEF_END;END_D=S.set.endDate;END_P=periodOf(END_D);if(END_P<START_P)END_P=START_P;MAXD=END_D}
setEnd();
const mdY=s=>{const d=pd(s);return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`},md=s=>{const d=pd(s);return `${d.getMonth()+1}월 ${d.getDate()}일`};S.notes=S.notes||[];S.auto=S.auto||{};S.tx.forEach((t,i)=>{if(t.c==null)t.c=i});
// 월급 = 자동 기록된 월급 또는 메모에 '월급'이 들어간 수입. 그 밖의 수입은 그 달 생활비 예산에 더해요.
const isSalary=t=>t.type==='in'&&(!!t.auto||/월급/.test(t.memo||''));
function extraIn(p){let x=0;for(const t of (IDX.get(p)||[]))if(t.type==='in'&&!isSalary(t))x+=t.amt;return x}
const budgetOf=p=>S.set.budget+(p?extraIn(p):0);
function runAuto(){if(!S.set.auto)return 0;let n=0;
  for(const p of pRange(START_P,CUR>END_P?END_P:CUR)){if(S.auto[p])continue;const d=ymd(pStart(p));if(d>TODAYS)continue;
    S.tx.push({id:nid(),date:d,type:'in',amt:S.set.salary,cat:'',memo:`${+p.slice(5)}월 월급`,auto:1,c:Date.now()+n});
    S.auto[p]=1;n++}
  if(n)save();return n}

/* ---------- 집계 ---------- */
let IDX=new Map();
const live=t=>!t.del;
function index(){const m=new Map();for(const t of S.tx){if(!live(t))continue;const p=periodOf(t.date);let a=m.get(p);if(!a)m.set(p,a=[]);a.push(t)}IDX=m}
const txOf=p=>IDX.get(p)||[];
const PRE='기록 전';
const catOf=t=>t.pre?PRE:t.cat&&S.set.cats.includes(t.cat)?t.cat:'미분류';
const DIMS=['cat'],DIMN={cat:'카테고리'};
const dimVal=t=>catOf(t);
const skey=t=>t.date+'|'+String(t.c||0).padStart(15,'0');
const F={range:[START_P,END_P],cross:{cat:new Set},drill:null,tab:'cat',pct:false,assetPct:false,hidden:new Set,q:'',sort:{k:'date',d:-1},type:'all',uncat:false,view:'list',limit:40};
function crossOk(t,ex){for(const d of DIMS){if(d===ex)continue;const s=F.cross[d];if(s.size&&!s.has(dimVal(t,d)))return false}return true}
const crossOn=()=>DIMS.some(d=>F.cross[d].size);
// i = 수입, o = 소비, s = 남은 돈(수입 − 소비 = 저축)
function agg(p,cut=99,cross=false){let i=0,o=0,oa=0;for(const t of txOf(p)){if(cut<99&&dayOff(t.date)>cut)continue;if(t.type==='in')i+=t.amt;else if(t.type==='out'){oa+=t.amt;if(cross&&!crossOk(t))continue;o+=t.amt}}return{i,o,s:i-oa}}
// 순자산 = 기존 자산 + 지금까지 모은 돈(수입 − 소비)
function bal(p,cut=99){const base=+S.set.startSave||0;let add=0;for(const [k,arr] of IDX){if(k>p)continue;for(const t of arr){if(k===p&&cut<99&&dayOff(t.date)>cut)continue;if(t.type==='in')add+=t.amt;else if(t.type==='out')add-=t.amt}}return{base,add,net:base+add}}
const allPeriods=()=>pRange(START_P,END_P);
const defRange=()=>[START_P,END_P];
const rangeKeys=()=>pRange(F.range[0],F.range[1]);
const refP=()=>F.drill||(CUR>END_P?END_P:CUR<START_P?START_P:CUR);
function clampRange(){F.range=[START_P,END_P];if(F.drill&&!allPeriods().includes(F.drill))F.drill=null}
const hasUncat=()=>S.tx.some(t=>live(t)&&t.type==='out'&&catOf(t)==='미분류');
const hasPre=()=>S.tx.some(t=>live(t)&&t.type==='out'&&t.pre);
function seriesOf(){const a=[...S.set.cats];if(hasUncat())a.push('미분류');if(hasPre())a.push(PRE);return a}
function colorOf(dim,v){if(v===PRE)return'var(--s7)';if(v==='미분류')return'var(--s0)';const i=S.set.cats.indexOf(v);return i<0||i>6?'var(--s0)':`var(--s${i+1})`}
function nice(v){if(!(v>0))return 1;const e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function arc(cx,cy,r0,r1,a0,a1){a1=a0+Math.min(a1-a0,Math.PI*2-1e-4);const L=a1-a0>Math.PI?1:0,p=(r,a)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)];const [x0,y0]=p(r1,a0),[x1,y1]=p(r1,a1),[x2,y2]=p(r0,a1),[x3,y3]=p(r0,a0);return `M${x0},${y0}A${r1},${r1} 0 ${L} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${L} 0 ${x3},${y3}Z`}

/* ---------- 공통 UI ---------- */
// 카드가 화면에서 사라지면 처음 상태로 돌려 두고, 다시 보이면 차오르는 모션을 처음부터 재생해요
const RP=new Map();let rpIO=null,ANA=false;
function replay(box,reset,play,now){let o=RP.get(box);
  if(!o){o={vis:false};RP.set(box,o);rpIO=rpIO||new IntersectionObserver(es=>es.forEach(e=>{const q=RP.get(e.target);if(!q)return;
      if(e.isIntersecting&&!q.vis){q.vis=true;if(!rm())q.play?.()}else if(!e.isIntersecting&&q.vis){q.vis=false;if(!rm())q.reset?.()}}),{threshold:.2});rpIO.observe(box)}
  o.reset=reset;o.play=play;if(rm())return;
  if(!o.vis)reset?.();else if(now){reset?.();requestAnimationFrame(()=>play?.())}}
const EIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(D,f,done){const t0=performance.now();const s=t=>{const k=Math.min(1,(t-t0)/D);f(EIO(k));if(k<1)requestAnimationFrame(s);else done?.()};requestAnimationFrame(s)}
const EZ='cubic-bezier(.2,.8,.2,1)';
const colReset=gs=>gs.forEach(g=>{g.style.transform='scaleY(0)'});
const colPlay=(gs,D=700)=>gs.forEach((g,i)=>{g.style.transform='';g.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:D,delay:Math.min(i*30,600),easing:EZ,fill:'backwards'})});
const sizeReset=(ns,prop)=>ns.forEach(n=>{if(n._t==null)n._t=n.style[prop];n.style.transition='none';n.style[prop]='0%'});
const sizePlay=(ns,prop,D=700)=>ns.forEach((n,i)=>{n.style[prop]=n._t;n.animate([{[prop]:'0%'},{[prop]:n._t}],{duration:D,delay:Math.min(i*40,500),easing:EZ,fill:'backwards'})});
const fadeReset=ns=>ns.forEach(n=>{if(n)n.style.opacity=0});
const fadePlay=(ns,delay=600)=>ns.forEach(n=>{if(!n)return;n.style.opacity='';n.animate([{opacity:0},{opacity:1}],{duration:300,delay,easing:EZ,fill:'backwards'})});
function countTo(node,to,fmt){const from=node._v;node._v=to;if(to==null||!isFinite(to)){node.textContent='—';return}
  if(rm()||from==null||!isFinite(from)||from===to){node.textContent=fmt(to);return}
  cancelAnimationFrame(node._raf);const t0=performance.now(),dur=650;
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);node.textContent=fmt(from+(to-from)*e);if(k<1)node._raf=requestAnimationFrame(step)};node._raf=requestAnimationFrame(step)}
const ctip=$('#ctip');
function tipAt(x,y,nodes){ctip._own=null;clear(ctip).append(...nodes);ctip.hidden=false;const w=ctip.offsetWidth,h=ctip.offsetHeight;let L=x+16,T=y+16;if(L+w>innerWidth-8)L=x-16-w;if(T+h>innerHeight-8)T=y-16-h;ctip.style.left=Math.max(8,L)+'px';ctip.style.top=Math.max(8,T)+'px'}
const tipHide=()=>{ctip.hidden=true;ctip._own=null};
// 소비 분석 막대의 툴팁: 화면을 움직이면 그래프 안에서만 위아래로 따라오고, 소비 분석 칸을 벗어나면 사라져요
function pinTip(svg,card,off){ctip._own={svg,card,off,T:parseFloat(ctip.style.top)||0}}
addEventListener('scroll',()=>{const o=ctip._own;if(!o||ctip.hidden)return;
  const r=o.svg.getBoundingClientRect(),c=o.card.getBoundingClientRect(),hb=Math.max(0,$('#hdr').getBoundingClientRect().bottom);
  const h=ctip.offsetHeight,V1=Math.max(hb,r.top),V2=Math.min(innerHeight,r.bottom);
  if(!o.svg.isConnected||c.bottom<hb||c.top>innerHeight||V2-V1<h){const f=o.off;tipHide();f();return}
  ctip.style.top=Math.min(Math.max(o.T,V1),V2-h)+'px'},{passive:true});
const tipRow=(name,val,col,cls='')=>el('div',{class:'tr1 '+cls},col&&el('i',{class:'sw0',style:{background:col}}),el('span',{text:name}),el('span',{class:'tv',text:val}));
const tip=$('#tip');let tipEl=null;
function showTip(t){tipEl=t;tip.textContent=t.dataset.tip;tip.hidden=false;const r=t.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;let T=r.top-h-8;if(T<8)T=r.bottom+8;tip.style.left=Math.min(Math.max(8,r.left),innerWidth-w-8)+'px';tip.style.top=T+'px'}
function hideTip(){tipEl=null;tip.hidden=true}
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const t=e.target.closest?.('[data-tip]');if(t&&t!==tipEl)showTip(t)});
document.addEventListener('pointerout',e=>{const t=e.target.closest?.('[data-tip]');if(t&&!t.contains(e.relatedTarget))hideTip()});
document.addEventListener('focusin',e=>{const t=e.target.closest?.('[data-tip]');if(t&&t.matches(':focus-visible'))showTip(t)});
document.addEventListener('focusout',hideTip);
const SYNC={};
function syncHover(k,from){for(const id in SYNC){try{SYNC[id](k,from)}catch(e){}}}
function sw(label,on,onChange,id){const b=el('button',{class:'sw',type:'button',role:'switch','aria-checked':String(on),id},el('span',{class:'tr0','aria-hidden':'true'},el('span',{class:'kn',text:'✓'})),el('span',{text:label}),el('span',{class:'swv','aria-hidden':'true',text:on?'켬':'끔'}));
  b.set=v=>{on=v;b.setAttribute('aria-checked',String(v));b.lastChild.textContent=v?'켬':'끔'};
  b.addEventListener('click',()=>{b.set(!on);onChange(on)});return b}
/* 기록 내역의 버튼을 눌러도 화면이 움직이지 않게: 카드 높이를 잠그고 누른 버튼 위치를 그대로 유지 */
let lockIO=null;
function keepPos(anchor,fn){const card=anchor.closest('#cList');if(!card){fn();return}
  const top0=anchor.getBoundingClientRect().top;card.style.minHeight=Math.max(card.offsetHeight,parseFloat(card.style.minHeight)||0)+'px';
  fn();const fix=()=>{const a=anchor.isConnected?anchor:card.querySelector('.lctl')||card,d=a.getBoundingClientRect().top-top0;if(Math.abs(d)>.5)scrollBy(0,d)};fix();requestAnimationFrame(fix);
  if(!lockIO){lockIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)e.target.style.minHeight=''}));lockIO.observe(card)}}
function segCtl(box,opts,cur,onPick){clear(box);opts.forEach(([v,l,aria])=>box.append(el('button',{class:'segb',type:'button','aria-pressed':String(v===cur),'aria-label':aria,text:l,onclick:()=>keepPos(box,()=>{$$('.segb',box).forEach(b=>b.setAttribute('aria-pressed','false'));box.querySelector(`[data-v="${CSS.escape(v)}"]`).setAttribute('aria-pressed','true');onPick(v)}),'data-v':v})))}
function shake(node,msg){const live=$('#live');live.textContent='';setTimeout(()=>live.textContent=msg,30);if(rm())return;node.classList.remove('shake');void node.offsetWidth;node.classList.add('shake');node.addEventListener('animationend',()=>node.classList.remove('shake'),{once:true})}
async function copyText(txt,btn){try{await navigator.clipboard.writeText(txt);if(btn){btn.classList.add('done');setTimeout(()=>btn.classList.remove('done'),1600)}toast('복사했어요',{dur:2500})}catch(e){toast('복사가 막혀 있어요. 직접 선택해서 복사해 주세요',{dur:4000})}}
function copyBtn(getTxt,label='복사'){const b=el('button',{class:'btn sec copyb',type:'button'},el('span',{class:'cpm',text:label}),el('span',{class:'okm','aria-hidden':'true'},icon('check'),' 복사됨'));b.onclick=()=>copyText(getTxt(),b);return b}

/* ---------- 토스트 (덱) ---------- */
const TS=[];let tPaused=false;const tbox=$('#toasts');
function toast(msg,{undo,dur=5000,onExpire}={}){
  const t={left:dur,start:0,timer:0,onExpire};
  t.node=el('div',{class:'toast'},el('span',{class:'tm',text:msg}),undo&&el('button',{class:'tb',type:'button',text:'되돌리기',onclick:()=>{t.onExpire=null;undo();kill(t)}}),el('button',{type:'button','aria-label':'알림 닫기',text:'×',onclick:()=>kill(t)}));
  TS.unshift(t);tbox.append(t.node);layoutT();if(!tPaused)runT(t);while(TS.length>4)kill(TS.at(-1));return t}
function runT(t){t.start=performance.now();clearTimeout(t.timer);t.timer=setTimeout(()=>kill(t),Math.max(0,t.left))}
function kill(t){const i=TS.indexOf(t);if(i<0)return;clearTimeout(t.timer);TS.splice(i,1);const f=t.onExpire;t.onExpire=null;f?.();if(t.node.contains(document.activeElement))$('#fab').focus({preventScroll:true});t.node.classList.add('gone');setTimeout(()=>t.node.remove(),rm()?0:160);layoutT();if(!TS.length)tbox.classList.remove('open')}
function layoutT(){TS.forEach((t,i)=>t.node.style.setProperty('--i',i))}
const tPause=()=>{if(tPaused)return;tPaused=true;TS.forEach(t=>{clearTimeout(t.timer);t.left-=performance.now()-t.start})};
const tResume=()=>{if(!tPaused)return;tPaused=false;TS.forEach(runT)};
tbox.addEventListener('pointerenter',()=>{tbox.classList.add('open');tPause()});
tbox.addEventListener('pointerleave',()=>{if(!tbox.contains(document.activeElement)){tbox.classList.remove('open');tResume()}});
tbox.addEventListener('focusin',()=>{tbox.classList.add('open');tPause()});
tbox.addEventListener('focusout',e=>{if(!tbox.contains(e.relatedTarget)){tbox.classList.remove('open');tResume()}});

/* ---------- 팝오버 ---------- */
let POP=null;
function popover(anchor,content){closePop();const p=el('div',{class:'pop',role:'dialog'},content);document.body.append(p);
  const r=anchor.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;let T=r.bottom+8;if(T+h>innerHeight-8)T=Math.max(8,r.top-h-8);p.style.top=T+'px';p.style.left=Math.min(Math.max(8,r.left),innerWidth-w-8)+'px';
  POP={p,anchor};setTimeout(()=>document.addEventListener('pointerdown',outside),0);p.querySelector('button:not([disabled]),input')?.focus();return p}
function closePop(refocus=true){if(!POP)return;const {p,anchor}=POP;POP=null;document.removeEventListener('pointerdown',outside);p.remove();if(refocus&&anchor.isConnected)anchor.focus({preventScroll:true})}
const outside=e=>{if(POP&&!POP.p.contains(e.target)&&!POP.anchor.contains(e.target))closePop(false)};
function menuKeys(box){box.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();const b=$$('button',box),i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length].focus()})}

/* ---------- 머리 & 필터 바 ---------- */
let themeSw=null;
function effTheme(){return S.set.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function applyTheme(){if(S.set.theme)document.documentElement.dataset.theme=S.set.theme;else delete document.documentElement.dataset.theme;themeSw?.set(effTheme()==='dark')}
function toggleTheme(){S.set.theme=effTheme()==='dark'?'light':'dark';applyTheme();save();drawCharts()}
const fmtRange=()=>F.range[0]===F.range[1]?pLabelY(F.range[0]):`${F.range[0].replace('-','.')} ~ ${F.range[1].replace('-','.')}`;
function renderHeader(){const left=CUR>END_P?0:pRange(CUR,END_P).length;
  $('#hsubT').textContent='12월 19일부터 기록 · ';$('#hsubE').textContent=`${mdY(END_D)}까지`;$('#endBtn').setAttribute('aria-label',`목표 날짜 바꾸기, 지금 ${mdY(END_D)}`);$('#endBtn').dataset.tip='목표 날짜 바꾸기';
  $('#dday').textContent=CUR>END_P?'기록 기간이 끝났어요':`${left}개월째 남음`}
// 헤더의 '적용된 필터' 줄은 없앴어요. 필터는 기록 내역의 버튼에서 바로 보여요
function renderChips(){}
function clearAll(){DIMS.forEach(d=>F.cross[d].clear());F.q='';$('#q').value='';F.type='all';F.uncat=false;F.hidden.clear();F.drill=null;F.range=defRange();render()}
/* ---------- 달력 ---------- */
F.calP=null;
const STK=[
  r=>el('svg',{viewBox:'0 0 44 44',class:'stk',style:{'--r':r},'aria-hidden':'true'},el('circle',{cx:22,cy:22,r:19,fill:'#fff5f4',stroke:'#d93a2e','stroke-width':2.5}),el('circle',{cx:22,cy:22,r:15,fill:'none',stroke:'#d93a2e','stroke-width':1}),el('text',{x:22,y:20,'text-anchor':'middle','font-size':8.5,'font-weight':800,fill:'#d93a2e',text:'참 잘'}),el('text',{x:22,y:30,'text-anchor':'middle','font-size':8.5,'font-weight':800,fill:'#d93a2e',text:'했어요'})),
  r=>el('svg',{viewBox:'0 0 44 44',class:'stk',style:{'--r':r},'aria-hidden':'true'},el('polygon',{points:'22,3 27.6,15.5 41,16.8 30.8,25.8 33.8,39 22,32.2 10.2,39 13.2,25.8 3,16.8 16.4,15.5',fill:'#ffd84a',stroke:'#7a5a00','stroke-width':2,'stroke-linejoin':'round'}),el('path',{d:'M16 18.5q2-3 5-3.5',fill:'none',stroke:'#fff','stroke-width':2.2,'stroke-linecap':'round'})),
  r=>el('svg',{viewBox:'0 0 44 44',class:'stk',style:{'--r':r},'aria-hidden':'true'},el('circle',{cx:22,cy:22,r:19,fill:'#0a8f52',stroke:'#fff','stroke-width':2.5}),el('text',{x:22,y:20,'text-anchor':'middle','font-size':10,'font-weight':900,fill:'#fff',text:'0원'}),el('text',{x:22,y:31,'text-anchor':'middle','font-size':7.5,'font-weight':800,fill:'#fff',text:'무지출'}))];
const stkName=['참 잘했어요 도장','별 스티커','무지출 스티커'];
const dayOut=d=>{let o=0,i=0,n=0;for(const t of txOf(periodOf(d)))if(t.date===d&&!t.pre){n++;if(t.type==='out')o+=t.amt;else i+=t.amt}return{o,i,n}};
function calCompact(v){return nf.format(v)}
function calFit(g){for(const sp of $$('.ca,.ci',g)){sp.style.fontSize='';const cell=sp.parentElement,cs=getComputedStyle(cell),avail=cell.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(avail<=0)continue;let fs=parseFloat(getComputedStyle(sp).fontSize);while(sp.scrollWidth>avail&&fs>8){fs-=.5;sp.style.fontSize=fs+'px'}}}
const calOut=(v,n)=>el('span',{class:'ca',text:'-'+calCompact(v,n)}),calIn=(v,n)=>el('span',{class:'ci',text:'+'+calCompact(v,n)});
function renderCal(anim,dir){let p=F.calP||refP();if(p>calMaxP())p=calMaxP();if(p<START_P)p=START_P;F.calP=p;const old=dir&&!rm()?calSnap():null;const g=clear($('#calGrid')),st=pStart(p),n=pDays(p),narrow=g.clientWidth<520,daily=budgetOf(p)/n,MAX=END_D;
  {const yr=String(pStart(p).getFullYear()),pv=addP(p,-1),nx=addP(p,1),mn=k=>String(+k.slice(5)),Y=$('#calY');
    $('#calT').textContent=`${calMonth(p)} 기간 달력 (${pSpan(p)})`;
    if(Y.textContent!==yr){const was=Y.textContent;Y.textContent=yr;if(was&&dir&&!rm())Y.animate([{transform:`translateY(${dir>0?10:-10}px)`,opacity:0},{transform:'none',opacity:1}],{duration:360,easing:EZ})}
    $('#calM').textContent=mn(p);$('#calPrev').textContent=mn(pv);$('#calNext').textContent=mn(nx);
    $('#calPrev').setAttribute('aria-label',`이전 달 ${pLabelY(pv)}`);$('#calNext').setAttribute('aria-label',`다음 달 ${pLabelY(nx)}`);
    $('#calPrev').disabled=p<=START_P;$('#calNext').disabled=p>=calMaxP();
    if(dir&&!rm())$('#calMo').animate([{transform:`translateX(${dir*40}px)`,opacity:.2},{transform:'none',opacity:1}],{duration:320,easing:EZ})}
  WD.forEach((w,i)=>g.append(el('div',{class:'cwd'+(i===0?' sun':''),role:'columnheader',text:w})));
  for(let i=0;i<st.getDay();i++)g.append(el('div',{'aria-hidden':'true'}));
  let zero=0,spent=0,k=0;
  for(let i=0;i<n;i++){const dt=new Date(st.getFullYear(),st.getMonth(),st.getDate()+i),d=ymd(dt),D=dt.getDate(),lab=`${dt.getMonth()+1}월 ${D}일 ${WD[dt.getDay()]}요일`;
    const before=d<START,fut=d>TODAYS,today=d===TODAYS,x=dayOut(d);spent+=x.o;
    const cell=el('button',{class:'cd'+(today?' today':'')+(fut?' fut':'')+(x.o>daily?' over':''),type:'button',role:'gridcell'},el('span',{class:'cdn',text:D===1&&i>0?`${dt.getMonth()+1}.${D}`:String(D)}));
    let al=lab;
    if(before){cell.disabled=true;if(!x.i)cell.append(el('span',{class:'ca nt',text:narrow?'—':'기록 전'}));al+=', 기록 시작 전'}
    else if(fut){if(x.o)cell.append(calOut(x.o,narrow));al+=x.o?`, 예정 소비 ${won(x.o)}`:''}
    else if(x.o){cell.append(calOut(x.o,narrow));al+=`, 소비 ${won(x.o)}`+(x.o>daily?', 하루 예산 넘음':'')}
    else if(today){cell.append(el('span',{class:'ca z',text:'0원'}));al+=', 오늘 아직 0원'}
    else{zero++;const v=D%3,s=STK[v](`${((D*37)%25)-12}deg`);if(anim&&!rm()){s.classList.add('pop');s.style.setProperty('--i',k++)}if(!narrow)cell.append(el('span',{class:'ca z',text:'0원'}));cell.append(s);al+=`, 무지출, ${stkName[v]}`}
    if(x.i){al+=`, 수입 ${won(x.i)}`;const ca=cell.querySelector('.ca');ca?ca.after(calIn(x.i,narrow)):cell.append(calIn(x.i,narrow))}
    if(d>MAX)cell.disabled=true;
    cell.setAttribute('aria-label',al);
    if(!cell.disabled)cell.addEventListener('click',()=>dayPop(cell,d,lab));
    g.append(cell)}
  calFit(g);
  const isCur=p===CUR,todayZero=isCur&&!dayOut(TODAYS).o&&TODAYS>=START;
  clear($('#calSum')).append(el('span',{},STK[0]('-8deg'),' 무지출 ',el('b',{text:zero+'일'})),el('span',{},txOf(p).some(t=>t.pre)?'19일부터 쓴 돈 ':'이 기간 소비 ',el('b',{text:won(spent)})),el('span',{},'하루 예산 약 ',el('b',{text:won(daily)})),...(todayZero?[el('span',{class:'up',text:'오늘도 0원으로 마치면 내일 스티커가 붙어요'})]:[]));
  const m=$('#calSum .stk');if(m){m.classList.remove('stk');m.classList.add('mini')}
  if(old)slideIn(old,g,dir)}
// 달 넘김: 이전 달 그리드 사본을 옆으로 밀어내고 새 달을 반대쪽에서 밀어 넣어요
function calSnap(){const g=$('#calGrid');$$('.calold',g.parentElement).forEach(n=>n.remove());const c=g.cloneNode(true);c.removeAttribute('id');c.className='cal calold';c.setAttribute('aria-hidden','true');c.inert=true;c.style.height=g.offsetHeight+'px';return c}
function slideIn(old,g,dir){const vp=g.parentElement;vp.append(old);vp.style.height=Math.max(old.offsetHeight,g.offsetHeight)+'px';
  const o={duration:320,easing:'cubic-bezier(.2,.8,.2,1)'},d=dir>0?1:-1;
  old.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-d*100}%)`,opacity:0}],o);
  g.animate([{transform:`translateX(${d*100}%)`,opacity:0},{transform:'translateX(0)',opacity:1}],o).finished.finally(()=>{old.remove();vp.style.height=''})}
function calGo(dir){const nx=addP(F.calP||refP(),dir);if(nx<START_P||nx>calMaxP())return false;F.calP=nx;closePop(false);renderCal(true,dir);mainDir=dir>0?'inR':'inL';ANA=true;try{renderKPIs();renderGauge();renderMainHead();drawMain();renderDonut();renderDonutAcc()}finally{ANA=false}return true}
function calSwipe(vp,go){let sx=0,sy=0,id=null,moved=false;
  vp.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;id=e.pointerId;sx=e.clientX;sy=e.clientY;moved=false});
  vp.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(Math.abs(e.clientX-sx)>8)moved=true});
  vp.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){go(dx<0?1:-1);moved=true}});
  vp.addEventListener('pointercancel',()=>{id=null});
  vp.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true)}
function dayPop(cell,d,lab){const rows=txOf(periodOf(d)).filter(t=>t.date===d&&!t.pre).sort((a,b)=>skey(a)<skey(b)?-1:1),x=dayOut(d);
  const box=el('div',{class:'dayl'},el('b',{text:lab}),
    rows.length?el('dl',{class:'rv1'},rows.map(t=>[el('dt',{text:t.memo||(t.type==='out'?catOf(t):'수입')}),el('dd',{class:'amt '+t.type,text:(t.type==='in'?'+':'-')+won(t.amt)})])):el('p',{class:'nt',text:d<=TODAYS?'이날은 쓴 돈이 없어요. 잘했어요!':'아직 기록이 없어요.'}),
    rows.length>0&&el('p',{class:'nt'},'소비 합계 ',el('b',{class:'exp',text:'-'+won(x.o)}),x.i?' · 수입 ':'',x.i?el('b',{class:'inc',text:'+'+won(x.i)}):''),
    el('div',{class:'navr'},el('button',{class:'btn pri sec',type:'button',onclick:()=>{closePop(false);openAdd(false,{date:d})}},'이 날 기록하기 ',el('span',{class:'ar',text:'→'}))));
  popover(cell,box)}

/* ---------- 목표 날짜 미니 캘린더 ---------- */
function openEndPick(anchor){if(POP&&POP.anchor===anchor){closePop();return}
  const minD=TODAYS>START?TODAYS:START;let view=END_D.slice(0,7);
  const ttl=el('b',{class:'mct','aria-live':'polite'}),vp=el('div',{class:'mcvp'}),
    prev=el('button',{class:'ib',type:'button','aria-label':'이전 달'},el('span',{class:'ar l','aria-hidden':'true',text:'←'})),
    next=el('button',{class:'ib',type:'button','aria-label':'다음 달'},el('span',{class:'ar','aria-hidden':'true',text:'→'}));
  const grid=()=>{const [y,m]=view.split('-').map(Number),first=new Date(y,m-1,1),n=new Date(y,m,0).getDate(),g=el('div',{class:'mcg',role:'grid','aria-label':`${y}년 ${m}월`});
    WD.forEach((w,i)=>g.append(el('span',{class:'mcw'+(i===0?' sun':''),role:'columnheader',text:w})));
    for(let i=0;i<first.getDay();i++)g.append(el('span',{'aria-hidden':'true'}));
    for(let d=1;d<=n;d++){const s=`${y}-${pad(m)}-${pad(d)}`,dis=s<minD||s>END_MAX,sel=s===END_D,dt=new Date(y,m-1,d);
      g.append(el('button',{class:'mcd'+(sel?' sel':'')+(s===TODAYS?' tdy':''),type:'button',role:'gridcell',disabled:dis,'aria-pressed':sel?'true':'false','aria-label':`${m}월 ${d}일 ${WD[dt.getDay()]}요일`+(sel?', 지금 목표 날짜':'')+(s===TODAYS?', 오늘':''),'data-d':s,text:String(d)}))}
    return g};
  const draw=dir=>{const [y,m]=view.split('-').map(Number);ttl.textContent=`${y}년 ${m}월`;prev.disabled=view<=minD.slice(0,7);next.disabled=view>=END_MAX.slice(0,7);
    vp.querySelectorAll('.mcold').forEach(n=>n.remove());const old=vp.firstElementChild,g=grid();
    if(old&&dir&&!rm()){vp.style.height=old.offsetHeight+'px';old.classList.add('mcold');old.inert=true;vp.append(g);vp.style.height=Math.max(old.offsetHeight,g.offsetHeight)+'px';const o={duration:280,easing:'cubic-bezier(.2,.8,.2,1)'};
      old.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-dir*100}%)`,opacity:0}],o);
      g.animate([{transform:`translateX(${dir*100}%)`,opacity:0},{transform:'none',opacity:1}],o).finished.finally(()=>{old.remove();vp.style.height=''})}
    else{clear(vp).append(g)}};
  const go=dir=>{const nx=addP(view,dir);if(nx<minD.slice(0,7)||nx>END_MAX.slice(0,7))return;view=nx;draw(dir)};
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);
  vp.addEventListener('click',e=>{const t=e.target.closest('.mcd');if(!t||t.disabled)return;const was=S.set.endDate,d=t.dataset.d;if(d===was){closePop();return}
    S.set.endDate=d;setEnd();save();closePop();if(F.calP&&F.calP>calMaxP())F.calP=calMaxP();render();
    toast(`목표 날짜를 ${mdY(d)}로 바꿨어요`,{undo:()=>{S.set.endDate=was;setEnd();save();if(F.calP&&F.calP>calMaxP())F.calP=calMaxP();render()}})});
  calSwipe(vp,go);
  const reset=END_D!==DEF_END&&el('button',{class:'btn ghost',type:'button',text:`처음 날짜(${mdY(DEF_END)})로`,onclick:()=>{const was=S.set.endDate;S.set.endDate=DEF_END;setEnd();save();closePop();render();toast(`목표 날짜를 ${mdY(DEF_END)}로 되돌렸어요`,{undo:()=>{S.set.endDate=was;setEnd();save();render()}})}});
  const box=el('div',{class:'mcal'},el('div',{class:'mch'},el('div',{class:'grp'},el('span',{class:'lab',text:'목표 날짜'}),el('b',{class:'mcv',text:mdY(END_D)})),el('span',{class:'grow'})),
    el('div',{class:'mcn'},prev,ttl,next),vp,reset||'');
  draw(0);const p=popover(anchor,box);p.setAttribute('aria-label','목표 날짜 고르기');(vp.querySelector('.mcd.sel:not([disabled])')||vp.querySelector('.mcd:not([disabled])'))?.focus();
  p.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closePop()}})}

/* ---------- KPI ---------- */
function buildKPI(card,big){
  const face=(cls,lbCls,btnLabel)=>el('div',{class:'face '+cls},el('div',{class:'ch'},el('h3',{class:lbCls}),el('span',{class:'grow'}),el('button',{class:'ib flipb',type:'button','aria-label':btnLabel,'data-tip':btnLabel},icon('flip'))));
  const f=face('front','lab','세부 내역 보기');f.append(el('div',{class:'kv',tabindex:'0'}),el('div',{class:'dls'}),el('p',{class:'note'}),el('div',{class:'kx'}),el('div',{class:'spk'+(big?' big':'')}));
  const b=face('back','labb','요약으로 돌아가기');b.inert=true;b.append(el('dl',{class:'bk'}));
  card.append(el('div',{class:'flip'},f,b));
  $$('.flipb',card).forEach(x=>x.addEventListener('click',()=>{const on=card.classList.toggle('fl');f.inert=on;b.inert=!on;$((on?'.back':'.front')+' .flipb',card).focus()}))}
function deltaEl(cur,prev,good,rate,lab){
  if(prev==null||cur==null||(!rate&&!prev))return el('span',{class:'nt',text:lab+' 비교 자료 없음'});
  const d=rate?cur-prev:(cur-prev)/Math.abs(prev);const txt=(d>=0?'+':'')+(d*100).toFixed(1)+(rate?'%p':'%');
  const ok=Math.abs(d)<1e-9?null:(d>0)===(good>0);
  return el('span',{class:ok==null?'nt':ok?'up':'dn'},el('span',{'aria-hidden':'true',text:d>1e-9?'▲ ':d<-1e-9?'▼ ':'■ '}),`${lab} ${txt}`,el('span',{class:'sr',text:ok==null?'':ok?' 좋은 변화':' 나쁜 변화'}))}
function renderKPIs(){
  const p0=refP(),cut0=p0===CUR?dayOff(TODAYS):99,p=anaP(),isCur=p===CUR,fut=p>CUR,cut=isCur?dayOff(TODAYS):99,has=k=>IDX.has(k);
  const mlab=isCur?'이번 달':calMonth(p);$('#secFlow h2').textContent=mlab+' 흐름';
  const keys=pRange(START_P,p>START_P?p:addP(START_P,1)).filter(k=>k<=END_P);
  const top=()=>{const v={};for(const t of txOf(p))if(t.type==='out'&&crossOk(t))v[catOf(t)]=(v[catOf(t)]||0)+t.amt;return Object.entries(v).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([c,a])=>[c,won(a)])};
  const defs=[
    {id:'kNet',lab:'순자산',f:(k,c)=>bal(k,c).net,g:1,fm:short,full:won,note:crossOn()?'카테고리 필터와 상관없이 전체 기준이에요':(()=>{const b=bal(CUR);return `기존 자산 ${won(b.base)} + 모은 돈 ${b.add>=0?'':'-'}${won(Math.abs(b.add))}`})(),back:()=>{const b=bal(p0,cut0);return[['기존 자산',won(b.base)],['모은 돈 (받은 돈 − 쓴 돈)',won(b.add)],['합계',won(b.net)],['기준',p0===CUR?'오늘까지':pSpan(p0)]]}},
    {id:'kSpend',lab:mlab+' 소비',f:(k,c)=>agg(k,c,true).o,g:-1,fm:short,full:won,note:crossOn()?'필터 적용: '+DIMS.flatMap(d=>[...F.cross[d]]).join(', '):'',noSpark:1,back:()=>{const t=top();return t.length?t:[['소비','없음']]}},
    {id:'kRate',lab:isCur?'저축률':mlab+' 저축률',f:(k,c)=>{const a=agg(k,c);return a.i?a.s/a.i:null},g:1,rate:1,fm:v=>pct(v),full:v=>pct(v,2),note:(()=>{const a=agg(p),x=extraIn(p)>0;return a.i?(a.s>=0?(x?`현재 ${won(a.s)} 저축`:`월급 ${won(a.i)} 중 ${won(a.s)} 저축`):`${x?'수입':'월급'}보다 ${won(-a.s)} 더 썼어요`):''})(),noSpark:1,noFirst:1,back:()=>{const a=agg(p,cut);return[['수입',won(a.i)],['소비',won(a.o)],['남은 돈',won(a.s)],['목표 저축',won(S.set.saveAmt)]]}},
    {id:'kLeft',lab:isCur?'남은 생활비':mlab+' 남은 생활비',f:(k,c)=>agg(k,c).s,g:1,fm:short,full:won,note:(()=>{const v=agg(p).s-S.set.saveAmt;return v>=0?`${short(S.set.saveAmt,true)} 저축하려면 ${won(v)} 더 쓸 수 있어요`:`${short(S.set.saveAmt,true)} 저축까지 ${won(-v)} 부족해요`})(),noSpark:1,noDelta:1,back:()=>{const a=agg(p),n=pDays(p),dl=isCur?n-dayOff(TODAYS):0,room=Math.max(0,a.s-S.set.saveAmt);return[['수입',won(a.i)],['소비',won(a.o)],['저축 목표',won(S.set.saveAmt)],['더 쓸 수 있는 돈',won(room)],['하루 가능',dl?won(room/dl)+` (${dl}일)`:'—']]}}];
  for(const d of defs){const card=$('#'+d.id),q=d.id==='kNet'?p0:p,qc=d.id==='kNet'?cut0:cut,pp=addP(q,-1),lm=q===CUR?'지난달 같은 날 대비':'지난달 대비',empty=fut&&d.id!=='kNet';
    if(empty){d.note='아직 오지 않은 달이에요. 이 기간('+pSpan(p)+')이 되면 채워져요';d.noDelta=1;d.back=()=>[['기간',pSpan(p)],['상태','아직 오지 않은 달']]}
    const cur=empty?null:d.f(q,qc),prev=pp>=START_P&&has(pp)?d.f(pp,qc):null;
    $('.lab',card).textContent=d.lab;$('.labb',card).textContent=d.lab+' 세부';
    const kv=$('.kv',card);countTo(kv,cur,d.fm);kv.dataset.tip=cur==null?'—':d.full(cur);kv.setAttribute('aria-label',`${d.lab} ${cur==null?'없음':d.full(cur)}`);
    const dls=clear($('.dls',card));const hideD=d.noDelta||(d.noFirst&&pp<START_P);if(!hideD)dls.append(pp<START_P?el('span',{class:'nt',text:'첫 달이라 비교할 지난달이 없어요'}):deltaEl(cur,prev,d.g,d.rate,lm));dls.hidden=!!hideD;
    const nt=$('.note',card);nt.textContent=d.note;nt.hidden=!d.note;nt.classList.toggle('keep',d.id==='kLeft'||d.id==='kRate'||empty);
    const bk=clear($('.bk',card));for(const [a,b] of d.back())bk.append(el('dt',{text:a}),el('dd',{text:b}));
    const vals=keys.map(k=>k<=CUR?d.f(k,99):null);
    const sp=$('.spk',card);sp.hidden=!!d.noSpark;if(d.noSpark){clear(sp);SYNC[d.id]=()=>{}}else spark(sp,keys,vals,d.id,d.full)}
  renderKX(p,isCur)}
/* ---------- KPI 카드 보조 그림: 한눈에 확인하는 막대와 숫자 ---------- */
const kbar=(parts,label)=>el('div',{class:'kbar',role:'img','aria-label':label},parts.filter(x=>x[0]>0).map(([w,col,cls])=>el('i',{class:cls||'',style:{width:(w*100).toFixed(2)+'%',background:col}})));
const krow=(k,v,cls)=>el('p',{class:'krow'},el('span',{text:k}),el('b',{class:cls||'',text:v}));
function renderKX(p,isCur){
  if(p>CUR){for(const id of ['kSpend','kRate','kLeft'])clear($(`#${id} .kx`));return}
  const a=agg(p),n=pDays(p),dEl=isCur?dayOff(TODAYS)+1:p<CUR?n:0,dl=isCur?n-dayOff(TODAYS):0,save=S.set.saveAmt;
  // 이번 달 소비: 카테고리 구성 막대 + 상위 3개 + 하루 평균 vs 하루 예산
  {const box=clear($('#kSpend .kx')),v={};let pre=0,rec=0;for(const t of txOf(p))if(t.type==='out'){v[catOf(t)]=(v[catOf(t)]||0)+t.amt;if(t.pre)pre+=t.amt;else rec+=t.amt}
    const tot=a.o,cs=Object.keys(v).sort((x,y)=>v[y]-v[x]);
    if(tot){box.append(el('span',{class:'kh',text:'어디에 썼나'}),kbar(cs.map(c=>[v[c]/tot,colorOf('cat',c)]),'카테고리 구성: '+cs.map(c=>`${c} ${ppct(v[c]/tot)}`).join(', ')),
      el('ul',{class:'kli'},cs.slice(0,3).map(c=>el('li',{},el('i',{class:'sw0',style:{background:colorOf('cat',c)}}),el('span',{text:c}),el('span',{class:'nt',text:ppct(v[c]/tot)}),el('b',{text:won(v[c])})))))}
    else box.append(el('p',{class:'nt',text:isCur?'아직 이번 달 소비가 없어요':'이 달에는 소비 기록이 없어요'}));
    const from=Math.max(0,START>ymd(pStart(p))?dayOff(START):0),days=Math.max(1,dEl-from),avg=dEl>from?rec/days:0,db=budgetOf(p)/n;
    if(dEl>from)box.append(el('div',{class:'kcmp'},el('div',{},el('span',{class:'kh',text:pre?'19일부터 하루 평균':'하루 평균'}),el('b',{text:won(avg)})),el('div',{},el('span',{class:'kh',text:'하루 예산'}),el('b',{text:won(db)})),
      el('span',{class:'kchip '+(avg<=db?'ok':'no')},el('span',{'aria-hidden':'true',text:avg<=db?'✓':'!'}),avg<=db?`하루 ${won(db-avg)} 아끼는 중`:`하루 ${won(avg-db)} 초과`)))}
  // 저축률: 목표 저축률 표시가 있는 막대 + 차이 + 수입 − 소비 = 저축
  {const box=clear($('#kRate .kx'));if(a.i){const r=a.s/a.i,tg=Math.min(1,save/a.i),d=r-tg;
    box.append(el('div',{class:'kbw'},kbar([[Math.max(0,Math.min(1,r)),r>=tg?'var(--good)':'var(--bad)','kf']],`저축률 ${pct(r)}, 목표 ${pct(tg)}`),el('b',{class:'kmk',style:{left:`calc(${tg*100}% - 1px)`}}),el('span',{class:'kml',style:{left:tg*100+'%'},text:`목표 ${pct(tg,0)}`})),
      el('span',{class:'kchip '+(d>=0?'ok':'no')},el('span',{'aria-hidden':'true',text:d>=0?'✓':'!'}),d>=0?`목표 저축률보다 ${(d*100).toFixed(1)}%p 높아요`:`목표 저축률보다 ${(-d*100).toFixed(1)}%p 낮아요`),
      el('dl',{class:'keq','aria-label':`수입 ${won(a.i)} 빼기 소비 ${won(a.o)} 는 저축 ${won(a.s)}`},el('dt',{text:'수입'}),el('dd',{class:'inc',text:'+'+won(a.i)}),el('dt',{text:'소비'}),el('dd',{class:'exp',text:'-'+won(a.o)}),el('dt',{class:'tt',text:'= 저축'}),el('dd',{class:'tt',text:won(a.s)})))}}
  // 남은 생활비: 남은 돈을 저축 몫과 쓸 수 있는 돈으로 나눈 막대 + 하루 한도
  {const box=clear($('#kLeft .kx')),left=a.s,room=left-save,T=Math.max(left,save)||1;
    box.append(el('span',{class:'kh',text:'남은 돈 나누기'}),kbar(room>=0?[[save/T,'var(--s1)','kf'],[room/T,'var(--s4)','kf']]:[[Math.max(0,left)/T,'var(--s1)','kf'],[-room/T,'transparent','kf short']],room>=0?`저축 몫 ${won(save)}, 쓸 수 있는 돈 ${won(room)}`:`저축 목표 ${won(save)} 중 ${won(Math.max(0,left))}만 남음`),
      el('div',{class:'klg'},el('span',{},el('i',{class:'sw0',style:{background:'var(--s1)'}}),'저축 몫 ',el('b',{text:won(Math.min(save,Math.max(0,left)))})),room>=0?el('span',{},el('i',{class:'sw0',style:{background:'var(--s4)'}}),'쓸 수 있는 돈 ',el('b',{text:won(room)})):el('span',{},el('i',{class:'sw0 shortsw'}),'부족 ',el('b',{class:'dn',text:won(-room)}))));
    if(dl)box.append(room>0?el('div',{class:'kcmp'},el('div',{},el('span',{class:'kh',text:'남은 날'}),el('b',{text:dl+'일'})),el('div',{},el('span',{class:'kh',text:'저축 지키는 하루 한도'}),el('b',{text:won(room/dl)}))):el('p',{class:'kchip no'},el('span',{'aria-hidden':'true',text:'!'}),'지금부터 쓰는 돈은 모두 저축에서 빠져요'))}
  for(const id of ['kSpend','kRate','kLeft']){const ns=$$(`#${id} .kbar i`);replay($('#'+id),()=>sizeReset(ns,'width'),()=>sizePlay(ns,'width',800))}}
function spark(wrap,keys,vals,id,fmt){
  const W=wrap.clientWidth||200,H=wrap.clientHeight||48;clear(wrap);
  const pts=vals.map((v,i)=>v==null?null:[i,v]).filter(Boolean);if(pts.length<2){wrap.append(el('p',{class:'note',text:'두 달째부터 흐름이 그려져요'}));SYNC[id]=()=>{};return}
  const mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1])),rg=mx-mn||1,n=keys.length;
  const x=i=>4+i*(W-8)/(n-1),y=v=>4+(H-8)*(1-(v-mn)/rg);
  const d=pts.map((p,j)=>(j?'L':'M')+x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join('');
  const mk=el('g',{class:'xhg',style:{opacity:0}},el('line',{x1:0,x2:0,y1:0,y2:H,class:'xh'}),el('circle',{r:4,cx:0,class:'spd2'}));
  const svg=el('svg',{width:W,height:H,'aria-hidden':'true'},el('path',{d:d+`L${x(pts.at(-1)[0])},${H}L${x(pts[0][0])},${H}Z`,class:'spa'}),el('path',{d,class:'spl'}),el('circle',{cx:x(pts.at(-1)[0]),cy:y(pts.at(-1)[1]),r:3.5,class:'spd'}),mk);
  wrap.append(svg);
  SYNC[id]=k=>{const i=k?keys.indexOf(k):-1;if(i<0||vals[i]==null){mk.style.opacity=0;return}mk.style.opacity=1;mk.setAttribute('transform',`translate(${x(i)},0)`);mk.lastChild.setAttribute('cy',y(vals[i]))};
  svg.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect();const i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-4)/((W-8)/(n-1)))));syncHover(keys[i]);tipAt(e.clientX,e.clientY,[el('b',{text:`${pLabelY(keys[i])} (${pSpan(keys[i])})`}),el('span',{text:vals[i]==null?'기록 없음':fmt(vals[i])})])});
  svg.addEventListener('pointerleave',()=>{syncHover(null);tipHide()})}

/* ---------- 예산 게이지 ---------- */
function renderGauge(){const p=anaP(),wrap=$('#gaugeSvg'),info=$('#gaugeInfo');$('#gT').textContent=p===CUR?'예산 게이지':`${calMonth(p)} 예산 게이지`;
  if(p>CUR){const W=Math.min(wrap.clientWidth||240,300),R=W/2-8,cx=W/2,cy=R+8,r0=R*.7,A=a=>-Math.PI/2+a*Math.PI;clear(wrap).append(el('svg',{width:W,height:R+16,'aria-hidden':'true'},el('path',{d:arc(cx,cy,r0,R,A(0),A(1)),class:'gtr'})));
    const big=el('span',{class:'kv2',text:'—'});info._v=null;clear(info).append(el('div',{class:'gbig'},big,el('span',{class:'lab',text:'예산 소진'})),el('p',{class:'gk',text:`${pSpan(p)} · 아직 오지 않은 달이에요`}),el('p',{class:'gk',text:`예산 ${won(budgetOf(p))}은 이 기간이 시작되면 채워져요`}));
    replay($('#cGauge'),null,null);return}
  const spent=agg(p).o,ex=extraIn(p),B=budgetOf(p),r=B?spent/B:0;const n=pDays(p),isCur=p===CUR,day=isCur?dayOff(TODAYS)+1:n,ep=day/n;
  const W=Math.min(wrap.clientWidth||240,300),R=W/2-8,cx=W/2,cy=R+8,r0=R*.7,A=a=>-Math.PI/2+a*Math.PI;clear(wrap);
  const bad=r>1||r>ep+.1;
  const r1=Math.min(1,r),gp=r>0?el('path',{d:arc(cx,cy,r0,R,A(0),A(r1)),class:'gfl'+(bad?' bad':'')}):null;
  wrap.append(el('svg',{width:W,height:R+16,'aria-hidden':'true'},el('path',{d:arc(cx,cy,r0,R,A(0),A(1)),class:'gtr'}),gp,el('line',{x1:cx+(r0-8)*Math.sin(A(ep)),y1:cy-(r0-8)*Math.cos(A(ep)),x2:cx+(R+6)*Math.sin(A(ep)),y2:cy-(R+6)*Math.cos(A(ep)),class:'gmk'})));
  const big=el('span',{class:'kv2'});big._v=info._v;const pf=el('i',{class:'pf',style:{width:r1*100+'%'}});
  const left=B-spent,dl=isCur?n-dayOff(TODAYS):0;
  clear(info).append(...[el('div',{class:'gbig'},big,el('span',{class:'lab',text:ex>0?'예산 소진 (추가 수입 포함)':'예산 소진'})),
    el('p',{text:`${won(spent)} / ${won(B)}`}),
    el('p',{class:'gk'},`기간 경과 ${pct(ep,0)} · ${n}일 중 ${day}일째`),
    isCur&&el('p',{class:'gk'},`다음 월급(${pStart(addP(p,1)).getMonth()+1}월 ${PAY}일)까지 `,el('b',{text:`${Math.max(0,Math.round((pStart(addP(p,1))-TODAY)/864e5))}일`})),
    isCur&&(left>0?el('p',{class:'gk'},`남은 ${dl}일 동안 하루 `,el('b',{text:won(left/Math.max(1,dl))}),'씩 쓸 수 있어요'):el('p',{class:'gk dn',text:`예산보다 ${won(-left)} 더 썼어요`})),
    el('div',{class:'pace'+(bad?' bad':'')},el('p',{class:'stt '+(bad?'dn':'up')},el('span',{'aria-hidden':'true',text:bad?'!':'✓'}),r>1?'예산을 넘었어요':bad?'쓰는 속도가 빨라요':'적정 속도예요'),
      el('div',{class:'pbar',role:'img','aria-label':`예산 ${pct(r,0)} 사용, 기간 ${pct(ep,0)} 지남`},pf,el('b',{class:'pm',style:{left:`calc(${ep*100}% - 1px)`}})),
      el('div',{class:'pl','aria-hidden':'true'},el('span',{text:`쓴 돈 ${pct(r,0)}`}),el('span',{text:`지난 날 ${pct(ep,0)}`})))].filter(Boolean));
  countTo(big,r,v=>pct(v,0));info._v=r;
  replay($('#cGauge'),()=>{if(gp)gp.style.opacity=0;sizeReset([pf],'width')},()=>{if(gp){gp.style.opacity='';tween(900,k=>gp.setAttribute('d',arc(cx,cy,r0,R,A(0),A(Math.max(.002,r1*k)))))}sizePlay([pf],'width',900)})}

/* ---------- 월별 막대 ---------- */
let mainDir='';
// 캘린더는 목표 날짜가 든 기간의 다음 기간까지 넘겨 볼 수 있어요
const calMaxP=()=>addP(END_P,1);
const anaP=()=>{const p=F.calP||refP(),mx=calMaxP();return p<START_P?START_P:p>mx?mx:p};
function renderMainHead(){const P=anaP();$('#backBtn').hidden=true;$('#mainT').textContent=`${calMonth(P)} 기간 일별 소비 (${pSpan(P)})`;
  $$('#mainTabs .tab').forEach(b=>{const on=b.dataset.tab===F.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});moveInd();
  const ser=seriesOf(F.tab),leg=clear($('#mainLeg'));
  ser.forEach(s=>{const key=F.tab+':'+s,on=!F.hidden.has(key);leg.append(el('button',{class:'lg',type:'button','aria-pressed':String(on),'data-tip':on?'눌러서 숨기기':'눌러서 보이기',onclick:()=>{on?F.hidden.add(key):F.hidden.delete(key);render()}},el('i',{class:'sw0',style:{background:colorOf(F.tab,s)}}),s))})}
function moveInd(){const t=$('#mainTabs .tab[aria-selected=true]'),ind=$('#mainTabs .ind');if(!t)return;ind.style.width=t.offsetWidth+'px';ind.style.transform=`translateX(${t.offsetLeft}px)`}
function setHL(dim,s){$$('[data-d]').forEach(n=>n.classList.toggle('fade',!!s&&n.dataset.d===dim&&n.dataset.s!==s))}
function cross(dim,val,multi){const s=F.cross[dim];if(multi)s.has(val)?s.delete(val):s.add(val);else if(s.size===1&&s.has(val))s.clear();else{s.clear();s.add(val)}render();const n=DIMS.reduce((a,d)=>a+F.cross[d].size,0);$('#live').textContent=n?`필터 ${n}개 적용됨`:'필터 해제됨'}
function drill(p){F.drill=p;mainDir='inR';render();$('#backBtn').focus()}
function undrill(){F.drill=null;mainDir='inL';render();$('#mainT').scrollIntoView({block:'nearest'})}
function drawMain(){
  const wrap=$('#mainSvg'),W=wrap.clientWidth;if(!W)return;const H=wrap.clientHeight||300;clear(wrap);
  if(mainDir&&!rm()){const v=$('#mainView');v.classList.remove('inR','inL');void v.offsetWidth;v.classList.add(mainDir)}mainDir='';
  const P=anaP(),dim=F.tab,vis=seriesOf(dim).filter(s=>!F.hidden.has(dim+':'+s)),st=pStart(P);
  const cols=Array.from({length:pDays(P)},(_,i)=>{const d=new Date(st.getFullYear(),st.getMonth(),st.getDate()+i);return{key:ymd(d),label:D1(d,i),v:{},t:0,all:0}});
  function D1(d,i){return d.getDate()===1&&i>0?`${d.getMonth()+1}.1`:String(d.getDate())}
  const pos=new Map(cols.map((c,i)=>[c.key,i]));
  for(const t of txOf(P)){if(t.type!=='out')continue;const c=cols[pos.get(t.date)];if(!c)continue;const s=dimVal(t,dim);c.all+=t.amt;if(!vis.includes(s))continue;c.v[s]=(c.v[s]||0)+t.amt;c.t+=t.amt}
  const tot=cols.reduce((a,c)=>a+c.t,0),nDone=P<CUR?cols.length:P===CUR?Math.max(1,dayOff(TODAYS)+1):1;
  clear($('#mainSum')).append('합계 ',el('b',{text:won(tot)}),` · 하루 평균 ${won(P>CUR?0:tot/nDone)}`);
  const bud=budgetOf(P)/pDays(P),m={l:64,r:16,t:24,b:32},pw=W-m.l-m.r,ph=H-m.t-m.b;
  const ymax=F.pct?1:nice(Math.max(bud*1.15,...cols.map(c=>c.t)));
  const y=v=>m.t+ph-(v/ymax)*ph,bw=pw/cols.length,barW=Math.max(3,Math.min(44,bw*.62)),cx=i=>m.l+bw*i+bw/2,base=m.t+ph;
  const svg=el('svg',{width:W,height:H,class:'mc',role:'img','aria-label':`${calMonth(P)} 기간 일별 소비 막대 차트. 합계 ${won(tot)}`});
  const ax=el('g',{class:'axis'});for(let i=0;i<=4;i++){const v=ymax*i/4;ax.append(el('line',{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v),class:'gl'}),el('text',{x:m.l-8,y:y(v)+4,'text-anchor':'end',text:F.pct?pct(v,0):v?axS(v):'0'}))}svg.append(ax);
  if(!F.pct)svg.append(el('rect',{x:m.l,width:pw,y:y(bud),height:Math.max(0,y(bud*.8)-y(bud)),class:'band'}));
  const bars=el('g'),thin=[],gs=[];
  cols.forEach((c,i)=>{let acc=0;const T=c.all||1,g=el('g',{class:'colg',style:{transformOrigin:`0px ${base}px`}});
    vis.forEach(s=>{const raw=c.v[s]||0;let v=raw;if(!v)return;if(F.pct)v/=T;const y1=y(acc+v),y0=y(acc);acc+=v;const h=y0-y1;
      g.append(el('rect',{x:cx(i)-barW/2,y:y1,width:barW,height:Math.max(1,h>4?h-2:h),rx:Math.min(4,barW/4),class:'seg','data-d':dim,'data-s':s,style:{fill:colorOf(dim,s)}}));
      if(h<14&&raw<c.all)thin.push({i,ym:(y0+y1)/2,txt:ppct(raw/c.all)})});
    if(g.childElementCount){bars.append(g);gs.push(g)}});
  svg.append(bars);
  let lab=null;
  if(bw>=20&&thin.length){lab=el('g',{class:'bpls','aria-hidden':'true'});
    cols.forEach((c,i)=>{const L=thin.filter(t=>t.i===i).sort((p1,p2)=>p2.ym-p1.ym);let last=1e9;
      L.forEach(t=>{const ly=Math.max(m.t+6,Math.min(t.ym,last-13));last=ly;const x0=cx(i)+barW/2,x1=x0+6;
        lab.append(el('path',{d:`M${x0},${t.ym}L${x1},${t.ym}L${x1+2},${ly}L${x1+6},${ly}`,class:'dpl'}),el('text',{x:x1+8,y:ly+4,class:'bpl',text:t.txt}))})});
    svg.append(lab)}
  if(!F.pct)svg.append(el('text',{x:m.l+8,y:y(bud*.8)-8,class:'bandt',text:'적정 범위'}),el('line',{x1:m.l,x2:W-m.r,y1:y(bud),y2:y(bud),class:'bud'}),el('text',{x:W-m.r,y:y(bud)-8,'text-anchor':'end',class:'budt',text:'하루 예산 '+won(bud)}));
  const step=Math.max(1,Math.ceil(cols.length/Math.max(1,Math.floor(pw/28))));
  cols.forEach((c,i)=>{if(i%step)return;svg.append(el('text',{x:cx(i),y:H-8,'text-anchor':'middle',class:'xl',text:c.label}))});
  delete SYNC.main;wrap.append(svg);
  replay($('#cMain'),()=>{colReset(gs);fadeReset([lab])},()=>{colPlay(gs);fadePlay([lab],500)},ANA)}
/* ---------- 도넛 ---------- */
function donutData(){const p=anaP(),v={};for(const t of txOf(p))if(t.type==='out'){const c=catOf(t);v[c]=(v[c]||0)+t.amt}
  const cats=seriesOf('cat').filter(c=>v[c]);return{p,v,cats,vis:cats.filter(c=>!F.hidden.has('cat:'+c))}}
const ppct=x=>pct(x,x<.1?1:0);
let dmN=0;
function renderDonut(){const {p,v,cats,vis}=donutData(),wrap=$('#donutSvg');clear(wrap);
  $('#donutT').textContent=(p===CUR?'이번 달':calMonth(p))+' 카테고리 비중';
  const leg=clear($('#donutLeg'));
  cats.forEach(c=>{const key='cat:'+c,on=!F.hidden.has(key);leg.append(el('button',{class:'lg',type:'button','aria-pressed':String(on),'data-tip':on?'눌러서 숨기기':'눌러서 보이기',onclick:()=>{on?F.hidden.add(key):F.hidden.delete(key);render()},onpointerenter:()=>setHL('cat',c),onpointerleave:()=>setHL(),onfocus:()=>setHL('cat',c),onblur:()=>setHL()},el('i',{class:'sw0',style:{background:colorOf('cat',c)}}),c))});
  const all=[...cats].sort((x,y)=>v[y]-v[x]),ord=all.filter(c=>vis.includes(c)),tot=all.reduce((s,c)=>s+v[c],0),sum=ord.reduce((s,c)=>s+v[c],0),hid=ord.length<all.length;
  const Sz=Math.min(200,Math.max(140,(wrap.parentElement.clientWidth||200)*.55)),MX=56,MY=16,W=Sz+MX*2,H=Sz+MY*2,cx=W/2,cy=H/2,R=Sz/2-4,r0=R*.62,rc=(R+r0)/2;
  const svg=el('svg',{width:W,height:H,viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`카테고리 비중 도넛. 합계 ${won(sum)}`+(sum?'. '+ord.map(c=>`${c} ${ppct(v[c]/tot)}`).join(', ')+(hid?' (전체 소비 기준)':''):'')});
  if(!sum||hid)svg.append(el('circle',{cx,cy,r:rc,fill:'none',stroke:'var(--soft2)','stroke-width':R-r0}));
  // 12시에서 시작해 반시계 방향으로 조각을 놓아요
  const id='dm'+(++dmN),mc=el('circle',{cx,cy,r:rc,fill:'none',stroke:'#fff','stroke-width':R-r0+8,pathLength:100,'stroke-dasharray':'100 100','stroke-dashoffset':0,transform:`rotate(90 ${cx} ${cy}) matrix(-1 0 0 1 ${2*cx} 0)`});
  const sl=el('g',{mask:`url(#${id})`}),lab=el('g',{class:'dlabs','aria-hidden':'true'}),out=[];
  svg.append(el('defs',{},el('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H},mc)),sl,lab);
  let a=0;all.forEach(c=>{const f=v[c]/tot;if(!vis.includes(c)){a+=f*Math.PI*2;return}const a1=a+f*Math.PI*2,m=-(a+a1)/2,sx=Math.sin(m),cy_=-Math.cos(m);
    sl.append(el('path',{d:f>=1?arc(cx,cy,r0,R,0,Math.PI*2):arc(cx,cy,r0,R,-a1,-a),class:'slice','data-d':'cat','data-s':c,style:{fill:colorOf('cat',c),stroke:'var(--card)',strokeWidth:all.length>1?'2px':'0'}}));
    if(f>.1)lab.append(el('text',{x:cx+rc*sx,y:cy+rc*cy_+4,'text-anchor':'middle',class:'dpi',text:ppct(f)}));
    else out.push({f,sx,cy_,side:sx<0?-1:1,ey:cy+(R+12)*cy_});
    a=a1});
  // 작은 조각: 조각 바깥으로 ㄱ자 선을 빼서 퍼센트를 적어요 (겹치면 위아래로 벌려요)
  for(const side of [-1,1]){const L=out.filter(o=>o.side===side).sort((p1,p2)=>p1.ey-p2.ey);let last=-1e9;
    L.forEach(o=>{o.ly=Math.min(H-6,Math.max(10,Math.max(o.ey,last+14)));last=o.ly});
    L.forEach(o=>{const x0=cx+(R+1)*o.sx,y0=cy+(R+1)*o.cy_,x1=cx+(R+12)*o.sx,x2=cx+side*(R+24);
      lab.append(el('path',{d:`M${x0},${y0}L${x1},${o.ly}L${x2},${o.ly}`,class:'dpl'}),el('text',{x:x2+side*4,y:o.ly+4,'text-anchor':side<0?'end':'start',class:'dpo',text:ppct(o.f)}))})}
  const tv=el('text',{x:cx,y:cy+10,'text-anchor':'middle',class:'dcv'});tv._v=wrap._v;
  svg.append(el('text',{x:cx,y:cy-16,'text-anchor':'middle',class:'dct',text:hid?'보이는 항목 합계':p===CUR?'이번 달 합계':'합계'}),tv);
  wrap.append(svg);countTo(tv,sum,short);wrap._v=sum;
  replay($('#cDonut'),sum?()=>{mc.setAttribute('stroke-dashoffset',100);lab.style.transition='';lab.style.opacity=0}:null,
    sum?()=>tween(1200,k=>mc.setAttribute('stroke-dashoffset',100*(1-k)),()=>fadePlay([lab],0)):null,ANA)}
function renderDonutAcc(){const {p,v,cats,vis}=donutData(),box=clear($('#donutAcc')),sum=cats.reduce((a,c)=>a+v[c],0);
  const pv={};
  if(!vis.length){box.append(el('p',{class:'nt',text:'이 기간에는 소비가 없어요.'}));return}
  box.append(el('p',{class:'cap',text:'요약을 누르면 그 카테고리의 기록 표가 펼쳐져요.'}));
  [...vis].sort((a,b)=>v[b]-v[a]).forEach(c=>{
    const ch=null;
    const h=el('button',{class:'acch',type:'button','aria-expanded':'false'},el('i',{class:'sw0',style:{background:colorOf('cat',c)}}),el('span',{class:'an',text:c}),ch!=null&&el('span',{class:ch>0?'dn':'up',text:(ch>0?'▲ ':'▼ ')+pct(Math.abs(ch),0)}),el('span',{class:'ap',text:ppct(v[c]/sum)}),el('b',{text:won(v[c])}),icon('chev'));
    const b=el('div',{class:'accb',hidden:true});
    h.addEventListener('click',()=>toggleAcc(h,b,()=>{const rows=txOf(p).filter(t=>t.type==='out'&&catOf(t)===c).sort((x,y)=>skey(x)<skey(y)?1:-1);
      b.append(el('table',{class:'tbl stack'},el('thead',{},el('tr',{},el('th',{text:'날짜'}),el('th',{text:'메모'}),el('th',{class:'r',text:'금액'}))),el('tbody',{},rows.map(t=>el('tr',{},el('td',{text:t.date.slice(5).replace('-','.')}),el('td',{text:t.memo||'—'}),el('td',{class:'r',text:won(t.amt)}))))))}));
    box.append(el('div',{class:'accr'},h),b)})}
function toggleAcc(h,b,fill){const open=h.getAttribute('aria-expanded')==='true';
  if(!open){if(!b.childElementCount)fill();b.hidden=false;h.setAttribute('aria-expanded','true');if(!rm())b.animate([{height:'0px',opacity:0},{height:b.scrollHeight+'px',opacity:1}],{duration:250,easing:'cubic-bezier(.2,.8,.2,1)'})}
  else{h.setAttribute('aria-expanded','false');if(rm()){b.hidden=true;return}const a=b.animate([{height:b.scrollHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:190,easing:'cubic-bezier(.2,.8,.2,1)'});a.onfinish=()=>{if(h.getAttribute('aria-expanded')==='false')b.hidden=true}}}

/* ---------- 자산 구성 ---------- */
function renderAsset(){const p=refP(),b=bal(p),c=Math.max(0,b.base),s=Math.max(0,b.add),t=c+s||1;
  clear($('#assetBar')).append(el('p',{class:'cap',text:(p===CUR?'오늘':pLabelY(p)+' 말')+' 기준 · 모은 돈 = 받은 돈 − 쓴 돈'}),el('div',{class:'hbar',role:'img','aria-label':`기존 자산 ${pct(c/t,0)}, 새로 모은 돈 ${pct(s/t,0)}`},el('span',{style:{width:c/t*100+'%',background:'var(--s1)'}}),el('span',{style:{width:s/t*100+'%',background:'var(--s2)'}})),
    el('div',{class:'al'},[['기존 자산',b.base,'var(--s1)',c],['새로 모은 돈',b.add,'var(--s2)',s]].map(([n,v,col,vv])=>el('div',{class:'ali'},el('i',{class:'sw0',style:{background:col}}),el('span',{text:n}),el('b',{text:short(v),'data-tip':won(v),tabindex:'0'}),el('span',{class:'nt',text:pct(vv/t,0)})))));
  const hb=$$('#assetBar .hbar span'),wrap=$('#assetSvg'),W=wrap.clientWidth;if(!W){replay($('#cAsset'),()=>sizeReset(hb,'width'),()=>sizePlay(hb,'width'));return}clear(wrap);const H=150,m={l:8,r:8,t:8,b:24};
  const keys=pRange(START_P,p),n=keys.length;if(!n)return;
  const d=keys.map(k=>{const x=bal(k);return[Math.max(0,x.base),Math.max(0,x.add)]}),mx=F.assetPct?1:nice(Math.max(...d.map(v=>v[0]+v[1])));
  const bw=(W-m.l-m.r)/n,ph=H-m.t-m.b,svg=el('svg',{width:W,height:H,role:'img','aria-label':'월별 자산 구성'});
  const ags=[];d.forEach(([c1,s1],i)=>{const T=c1+s1||1,vals=F.assetPct?[c1/T,s1/T]:[c1,s1],g=el('g',{style:{transformOrigin:`0px ${m.t+ph}px`}});ags.push(g);svg.append(g);let acc=0;vals.forEach((v,j)=>{const y1=m.t+ph-(acc+v)/mx*ph,h=v/mx*ph;acc+=v;if(h>0)g.append(el('rect',{x:m.l+bw*i+bw/2-Math.min(48,bw*.64)/2,width:Math.min(48,bw*.64),y:y1,height:Math.max(1,h>4?h-2:h),rx:3,style:{fill:j?'var(--s2)':'var(--s1)'}}))});
    if(n<10||i%2===(n-1)%2)svg.append(el('text',{x:m.l+bw*i+bw/2,y:H-6,'text-anchor':'middle',class:'xl',text:pLabel(keys[i])}));
    svg.append(el('rect',{x:m.l+bw*i,y:0,width:bw,height:H,fill:'transparent',onpointermove:e=>tipAt(e.clientX,e.clientY,[el('b',{text:pLabelY(keys[i])+' 말'}),tipRow('기존 자산',won(c1)+' · '+pct(c1/T,0),'var(--s1)'),tipRow('새로 모은 돈',won(s1)+' · '+pct(s1/T,0),'var(--s2)'),tipRow('합계',won(c1+s1),null,'tt')]),onpointerleave:tipHide}))});
  wrap.append(svg);
  replay($('#cAsset'),()=>{sizeReset(hb,'width');colReset(ags)},()=>{sizePlay(hb,'width');colPlay(ags)})}

/* ---------- 저축 목표 ---------- */
function renderGoal(){const box=clear($('#goalBox')),g=S.set.goal,nb=bal(CUR),sv=Math.max(0,nb.net),r=Math.min(1,g?sv/g:0),rem=Math.max(0,g-sv);
  const p=refP(),pp=addP(p,-1),cs=agg(p).s,ps=pp>=START_P?agg(pp).s:null,diff=ps==null?null:cs-ps,target=S.set.saveAmt;
  const C=2*Math.PI*64,fg=el('circle',{cx:80,cy:80,r:64,class:'rfg','stroke-dasharray':C,'stroke-dashoffset':C*(1-r),style:{transition:'none'}});
  const pv=el('text',{x:80,y:90,'text-anchor':'middle',class:'dcv big2',style:{transform:'rotate(90deg)',transformOrigin:'80px 80px'}});pv._v=box._pv;
  const ring=el('svg',{width:160,height:160,class:'ring',role:'img','aria-label':`목표 달성률 ${pct(r,0)}`},el('circle',{cx:80,cy:80,r:64,class:'rbg'}),fg,pv);
  const head=el('div',{class:'gl2'},ring,el('div',{class:'grp'},el('span',{class:'lab',text:'순자산 / 목표'}),
    el('span',{class:'gv'},el('span',{class:'slab',text:short(sv),'data-tip':won(sv),tabindex:'0'}),el('span',{class:'gvs',text:' / '+short(g)})),
    el('span',{class:'nt',text:`남은 금액 ${won(rem)}`})));
  // 이번 달 vs 지난달 (남은 돈 = 월급 − 소비)
  const cmp=el('div',{class:'svcmp'},
    el('div',{class:'grp'},el('span',{class:'lab',text:(p===CUR?'이번 달':pLabelY(p))+' 남은 돈 (저축 예정)'}),el('span',{class:'gv2',text:won(cs)}),el('span',{class:cs>=target?'stt up':'stt dn'},el('span',{'aria-hidden':'true',text:cs>=target?'✓':'!'}),cs>=target?`목표 ${short(target,true)} 넘음 · ${won(cs-target)} 더 쓸 수 있어요`:`목표 ${short(target,true)}보다 ${won(target-cs)} 부족해요`)),
    el('div',{class:'grp'},el('span',{class:'lab',text:'지난달보다'}),diff==null?el('span',{class:'gv2 nt',text:'첫 달'}):el('span',{class:'gv2 '+(diff>0?'up':diff<0?'dn':'nt')},el('span',{'aria-hidden':'true',text:diff>0?'▲ ':diff<0?'▼ ':'■ '}),(diff>0?'+':'')+won(diff),el('span',{class:'sr',text:diff>0?' 더 저축':diff<0?' 덜 저축':' 같음'})),el('span',{class:'nt',text:ps==null?'다음 달부터 비교해요':`지난달 ${won(ps)}`})));
  // 월별 남은 돈 막대
  const keys=allPeriods(),vals=keys.map(k=>k<=CUR?agg(k).s:null),mx=Math.max(target*1.25,...vals.map(v=>v||0));
  const bars=el('div',{class:'svb',role:'img','aria-label':'월별 남은 돈'},keys.map((k,i)=>{const v=vals[i],h=v==null?0:Math.max(0,v)/mx*100;return el('div',{class:'svc'+(k===p?' cur':''),'data-tip':`${pLabelY(k)}: ${v==null?'아직':won(v)}`,tabindex:'0'},el('span',{class:'svv',text:v==null?'':v?short(v,true).replace('₩',''):'0'}),el('div',{class:'svbar'},el('i',{style:{height:h+'%'}}),el('b',{class:'svt',style:{bottom:target/mx*100+'%'}})),el('span',{class:'svl',text:pLabel(k)}))}));
  // ETA
  let eta;const avg=(()=>{const a=keys.filter(k=>k<CUR).map(k=>agg(k).s).filter(x=>x>0);return a.length?a.reduce((x,y)=>x+y,0)/a.length:target})();
  if(sv>=g)eta='목표를 달성했어요! 축하해요.';else{const mo=Math.ceil(rem/Math.max(1,avg)),when=addP(CUR,mo);eta=`매달 ${short(avg,true)}씩 남기면 ${pLabelY(when)} 기간에 달성해요${when>END_P?` (목표 날짜 ${md(END_D)}보다 늦어요)`:''}.`}
  box.append(head,cmp,el('div',{class:'grp'},bars),el('p',{class:'eta',text:eta}));
  countTo(pv,r,v=>pct(v,0));box._pv=r;
  {const ib=$$('.svbar i',box);replay($('#cGoal'),()=>{fg.setAttribute('stroke-dashoffset',C);sizeReset(ib,'height')},()=>{tween(1100,k=>fg.setAttribute('stroke-dashoffset',C*(1-r*k)));sizePlay(ib,'height')})}
  if(sv>=g&&g>0&&!S.goalHit){S.goalHit=true;save();setTimeout(()=>{confetti();toast('저축 목표를 달성했어요! 축하해요')},400)}
  if(sv<g&&S.goalHit){S.goalHit=false;save()}}
function confetti(){if(rm())return;const c=el('canvas',{class:'cf','aria-hidden':'true'});document.body.append(c);const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight;const cols=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#ffd84a'];
  const P=Array.from({length:150},()=>({x:W*.5,y:H*.4,vx:(Math.random()-.5)*16,vy:-Math.random()*15-4,r:Math.random()*6+5,c:cols[Math.random()*6|0],a:Math.random()*6}));const t0=performance.now();
  const f=t=>{const k=(t-t0)/1800;x.clearRect(0,0,W,H);for(const p of P){p.vy+=.38;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-k);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()}if(k<1)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}

/* ---------- 목표 날짜 예상 자산 (현재 추세) ---------- */
let PJ=null;
function computeProj(){const b=bal(CUR),days=Math.max(1,Math.round((TODAY-pd(START))/864e5)+1);
  let out=0;for(const t of S.tx)if(live(t)&&t.type==='out'&&!t.pre&&t.date>=START&&t.date<=TODAYS)out+=t.amt;
  const enough=days>=7,perDay=out/days,mon=k=>enough?perDay*pDays(k):S.set.budget;
  const keys=allPeriods(),mk=f=>{let net=b.net;const res=[];for(const k of keys){if(k<CUR){res.push({k,net:bal(k).net,act:true});continue}
      const last=k===END_P,endT=last?pd(END_D):pEnd(k);
      if(k===CUR){const dl=Math.max(0,Math.round((endT-TODAY)/864e5));net-=(enough?perDay*dl:Math.max(0,budgetOf(k)-agg(k).o)*(last?dl/Math.max(1,Math.round((pEnd(k)-TODAY)/864e5)):1))*f;res.push({k,net,act:false});continue}
      const share=last?(Math.round((endT-pStart(k))/864e5)+1)/pDays(k):1;
      net+=S.set.salary-mon(k)*share*f;res.push({k,net,act:false})}return res};
  const mid=mk(1),lo=mk(1.3),hi=mk(.7);PJ={mid,lo,hi,perDay,enough};return PJ}
function renderProj(){const P=computeProj(),out=clear($('#projOut')),last=P.mid.at(-1),gi=P.mid.findIndex(x=>x.net>=S.set.goal);
  const kv=el('span',{class:'kv'});kv._v=out._v;
  out.append(el('span',{class:'lab',text:`지금 추세로 가면 ${mdY(END_D)} 예상 순자산`}),kv,
    el('p',{class:'nt',text:`범위 ${short(P.lo.at(-1).net)} ~ ${short(P.hi.at(-1).net)} (생활비 ±30%)`}),
    el('p',{},'목표 ',el('b',{text:short(S.set.goal)}),' ',gi>=0?el('b',{class:'up',text:`→ ${pLabelY(P.mid[gi].k)} 기간에 달성 예상`}):el('b',{class:'dn',text:`→ ${md(END_D)}까지는 어려워요`})));
  countTo(kv,last.net,short);out._v=last.net;drawProj()}
function drawProj(){const wrap=$('#projSvg'),W=wrap.clientWidth;if(!W||!PJ)return;clear(wrap);const {mid,lo,hi}=PJ,H=wrap.clientHeight||220,m={l:64,r:16,t:16,b:32},pw=W-m.l-m.r,ph=H-m.t-m.b,n=mid.length;
  const ymax=nice(Math.max(S.set.goal*1.05,...hi.map(x=>x.net))),x=i=>m.l+pw*(n===1?.5:i/(n-1)),y=v=>m.t+ph-ph*Math.max(0,v)/ymax;
  const svg=el('svg',{width:W,height:H,role:'img','aria-label':`${md(END_D)}까지 예상 순자산. ${md(END_D)}에 ${won(mid.at(-1).net)}`});
  for(let i=0;i<=4;i++){const v=ymax*i/4;svg.append(el('line',{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v),class:'gl'}),el('text',{x:m.l-8,y:y(v)+4,'text-anchor':'end',class:'wx',text:axS(v)}))}
  mid.forEach((d,i)=>svg.append(el('text',{x:x(i),y:H-8,'text-anchor':'middle',class:'wx',text:pLabel(d.k)})));
  const ci=mid.findIndex(d=>!d.act);
  svg.append(el('line',{x1:m.l,x2:W-m.r,y1:y(S.set.goal),y2:y(S.set.goal),class:'wgoal'}),el('text',{x:m.l+8,y:y(S.set.goal)-8,class:'wgt',text:'저축 목표 '+short(S.set.goal)}));
  const fi=Math.max(0,ci);
  if(ci>=0)svg.append(el('path',{d:hi.slice(fi).map((v,j)=>`${j?'L':'M'}${x(fi+j)},${y(v.net)}`).join('')+lo.slice(fi).reverse().map((v,j)=>`L${x(n-1-j)},${y(v.net)}`).join('')+'Z',class:'wband'}));
  const line=(arr,cls,from,to)=>{const pts=arr.slice(from,to).map((d,j)=>`${j?'L':'M'}${x(from+j)},${y(d.net)}`).join('');if(pts)svg.append(el('path',{d:pts,class:cls}))};
  if(ci>0)line(mid,'wline',0,ci+1);if(ci<0)line(mid,'wline',0,n);
  if(ci>=0)line(mid,'wline dash',ci,n);
  mid.forEach((d,i)=>{svg.append(el('circle',{cx:x(i),cy:y(d.net),r:4,class:d.act?'pdot':'pdot f'}))});
  const vl=el('line',{y1:m.t,y2:m.t+ph,class:'xh'}),g=el('g',{class:'xhg',style:{opacity:0}},vl);svg.append(g);
  svg.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-m.l)/pw*(n-1))));g.style.opacity=1;vl.setAttribute('x1',x(i));vl.setAttribute('x2',x(i));const d=mid[i];
    tipAt(e.clientX,e.clientY,[el('b',{text:d.k===END_P?`${md(END_D)} (목표 날짜)`:`${pLabelY(d.k)} 기간 끝 (${pSpan(d.k)})`}),el('small',{text:d.act?'실제 기록':'예상'}),tipRow('순자산',won(d.net),'var(--s1)'),!d.act&&tipRow('범위',`${short(lo[i].net)} ~ ${short(hi[i].net)}`)].filter(Boolean))});
  svg.addEventListener('pointerleave',()=>{g.style.opacity=0;tipHide()});wrap.append(svg)}

/* ---------- 거래 목록 ---------- */
const TYPEN={all:'전체',out:'소비',in:'수입'};
function listItems(){const keys=new Set(F.drill?[F.drill]:rangeKeys());
  let a=S.tx.filter(t=>!t.del&&keys.has(periodOf(t.date)));
  if(crossOn())a=a.filter(t=>t.type==='out'&&crossOk(t));
  if(F.type!=='all')a=a.filter(t=>t.type===F.type);
  if(F.uncat)a=a.filter(t=>t.type==='out'&&catOf(t)==='미분류');
  const q=F.q.trim().toLowerCase();if(q)a=a.filter(t=>[t.memo,t.type==='out'?catOf(t):'',String(t.amt),TYPEN[t.type]].join(' ').toLowerCase().includes(q));
  const {k,d}=F.sort;a.sort((x,y)=>{const X=skey(x),Y=skey(y);return k==='amt'?(x.amt-y.amt)*d||(X<Y?1:-1):(X<Y?-1:X>Y?1:0)*d});return a}
const rects=ul=>new Map([...ul.children].map(n=>[n.dataset.id,n.getBoundingClientRect()]));
function flipFrom(ul,before){if(rm()||!before)return;for(const n of ul.children){const b=before.get(n.dataset.id);if(!b)continue;const a=n.getBoundingClientRect(),dx=b.left-a.left,dy=b.top-a.top;if(dx||dy)n.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}}
function renderList(o={}){const ul=$('#txList'),before=o.flip?rects(ul):null,items=listItems();clear(ul);ul.classList.toggle('gv',F.view==='grid');
  const total=S.tx.filter(live).length;
  $('#listEmpty').hidden=total>0;$('#listNone').hidden=!(total>0&&!items.length);ul.hidden=!items.length;
  items.slice(0,F.limit).forEach((t,i)=>{const r=rowEl(t);if(o.stagger&&i<8&&!rm()){r.classList.add('st');r.style.setProperty('--i',i);r.addEventListener('animationend',()=>r.classList.remove('st'),{once:true})}ul.append(r)});
  const mb=$('#moreBtn');mb.hidden=items.length<=F.limit;mb.textContent=`더 보기 (${items.length-F.limit}건 더)`;
  let si=0,so=0;items.forEach(t=>{if(t.type==='in')si+=t.amt;else if(t.type==='out')so+=t.amt});
  {const lc=clear($('#listCount'));if(items.length)lc.append(`${items.length}건 · 소비 `,el('b',{class:'exp',text:'-'+won(so)}),' · 수입 ',el('b',{class:'inc',text:'+'+won(si)}))}
  const un=S.tx.filter(t=>live(t)&&t.type==='out'&&catOf(t)==='미분류').length;$('#uncatN').textContent=un;$('#uncatBtn').hidden=!un&&!F.uncat;$('#uncatBtn').setAttribute('aria-pressed',String(F.uncat));
  flipFrom(ul,before)}
function txLook(t){const c=t.type==='out'?catOf(t):'수입';return{c,col:t.type==='out'?colorOf('cat',c):'var(--inc)'}}
function rowEl(t){const {c,col}=txLook(t),title=t.memo||c;
  const ico=el('span',{class:'ico',style:{'--c':col},'aria-hidden':'true',text:c.slice(0,1)});
  const sub=`${t.date.slice(5).replace('-','.')} · ${t.type==='out'?c:'수입'}`;
  const li=el('li',{class:'row','data-id':t.id});
  const main=el('button',{class:'rmain',type:'button','aria-label':`${title}, ${sub}, ${t.type==='in'?'+':'-'}${won(t.amt)}. 자세히 보기`},ico,el('span',{class:'rt'},el('b',{text:title}),el('small',{text:sub})),el('span',{class:'amt '+t.type,text:(t.type==='in'?'+':'-')+won(t.amt)}));
  main.addEventListener('click',()=>{if(performance.now()-(li._swT||0)<350)return;openDetail(t.id,ico)});
  const more=el('button',{class:'ib',type:'button','aria-label':`${title} 동작 메뉴`,'aria-haspopup':'menu',onclick:()=>rowMenu(more,t)},icon('dots','b'));
  const fg=el('div',{class:'fg'},main,more);
  li.append(el('div',{class:'act act-r','aria-hidden':'true',text:'삭제'}),fg);swipe(li,fg,t);return li}
function rowMenu(btn,t){const m=el('div',{class:'menu',role:'menu'},
  el('button',{class:'btn ghost',type:'button',role:'menuitem',text:'자세히 보기',onclick:()=>{closePop(false);const ico=$(`[data-id="${CSS.escape(t.id)}"] .ico`);openDetail(t.id,ico)}}),
  el('button',{class:'btn ghost',type:'button',role:'menuitem',text:'삭제 (밀어서 왼쪽)',onclick:()=>{closePop(false);delTx(t.id)}}));menuKeys(m);popover(btn,m)}
function swipe(li,fg,t){let x0=0,y0=0,dx=0,on=false,id=null;
  // 튕기는 중이거나 되돌아가는 중에 다시 만지면 그 움직임과 뒷정리를 바로 멈춰요
  const stopFx=()=>{if(fg._bn){fg._bn.onfinish=null;fg._bn.cancel();fg._bn=null}clearTimeout(fg._tm)};
  fg.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.ib'))return;stopFx();x0=e.clientX;y0=e.clientY;dx=0;on=false;id=e.pointerId});
  fg.addEventListener('pointermove',e=>{if(id!==e.pointerId)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!on){if(Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.2){on=true;stopFx();fg.setPointerCapture(id);li.classList.add('swp');fg.style.transition='none'}else{if(Math.abs(my)>10)id=null;return}}dx=mx;const sx=dx<0?dx:72*(1-Math.exp(-dx/140));fg.style.transform=`translateX(${sx}px)`;li.dataset.dir=dx<0?'r':'n'});
  const end=e=>{if(id!==e.pointerId)return;id=null;if(!on)return;on=false;li._swT=performance.now();const w=fg.offsetWidth;
    if(dx<=-w*.4){fg.style.transition='transform 140ms cubic-bezier(.2,.8,.2,1)';fg.style.transform=`translateX(${-w}px)`;setTimeout(()=>delTx(t.id),rm()?0:130)}
    else if(dx>0){const sx=72*(1-Math.exp(-dx/140)),done=()=>{fg._bn=null;fg.style.transform='';li.classList.remove('swp');fg.style.transition=''};
      if(rm()){done();return}fg.style.transition='none';
      // 놓으면 제자리로 돌아오면서 고무줄처럼 두세 번 살짝 튕겨요
      fg._bn=fg.animate([{transform:`translateX(${sx}px)`},{transform:`translateX(${-sx*.28}px)`,offset:.38},{transform:`translateX(${sx*.12}px)`,offset:.62},{transform:`translateX(${-sx*.05}px)`,offset:.82},{transform:'translateX(0)'}],{duration:560,easing:'cubic-bezier(.3,.6,.4,1)'});fg._bn.onfinish=done;fg.style.transform=''}
    else{fg.style.transition=rm()?'none':'transform 160ms cubic-bezier(.34,1.56,.64,1)';fg.style.transform='';fg._tm=setTimeout(()=>{li.classList.remove('swp');fg.style.transition=''},rm()?0:170)}};
  fg.addEventListener('pointerup',end);fg.addEventListener('pointercancel',end)}
function delTx(id){const t=S.tx.find(x=>x.id===id);if(!t)return;t.del=true;if(!$('#detail').hidden&&DET?.id===id)closeDetail(true);render();
  toast(`'${t.memo||catOf(t)}' 기록을 지웠어요`,{undo:()=>{t.del=false;render();$('#live').textContent='삭제를 되돌렸어요'},onExpire:()=>{const i=S.tx.indexOf(t);if(i>=0&&t.del){S.tx.splice(i,1);save()}}})}

/* ---------- 상세 (공유 요소 전환) ---------- */
let DET=null;
function fillDetail(t){const d=clear($('#detail')),{c,col}=txLook(t),dir=$('#detail');
  const back=el('button',{class:'btn sec',type:'button',onclick:()=>closeDetail()},el('span',{class:'ar l',text:'←'}),'목록으로');
  const ico=el('span',{class:'ico dico',id:'dIco',style:{'--c':col},'aria-hidden':'true',text:c.slice(0,1)});
  d.append(el('div',{class:'navr'},back),el('div',{class:'dhd'},ico,el('div',{class:'dt1'},el('b',{id:'dTitle',text:t.memo||c}),el('span',{class:'amt '+t.type,text:(t.type==='in'?'+':'-')+won(t.amt)}))));
  const rows=[['날짜',`${t.date.replace(/-/g,'.')} (${WD[pd(t.date).getDay()]})`],['구분',TYPEN[t.type]],['기간',`${pLabelY(periodOf(t.date))} (${pSpan(periodOf(t.date))})`]];
  d.append(el('dl',{class:'rv1'},rows.map(([a,b])=>[el('dt',{text:a}),el('dd',{text:b})])));
  if(t.type==='out'&&t.pre)d.append(el('p',{class:'note',text:'기록을 시작하기 전(12월 10일~18일)에 쓴 돈이에요. 월급 ₩650,000에서 ₩549,125가 남았으니 ₩100,875를 소비로 넣었어요.'}));
  else if(t.type==='out'){const g=el('div',{class:'chips',role:'group','aria-label':'카테고리'});const draw=()=>{clear(g);[...S.set.cats,''].forEach(x=>g.append(el('button',{class:'chip',type:'button','aria-pressed':String((t.cat||'')===x||(!x&&catOf(t)==='미분류')),text:x||'미분류',onclick:()=>{t.cat=x;save();draw();render()}})))};draw();
    d.append(el('div',{class:'grp'},el('span',{class:'gl1',text:'카테고리 (누르면 바로 바뀌어요)'}),g))}
  const memo=el('textarea',{class:'inp',id:'dMemo',text:t.memo||''});let mt;memo.addEventListener('input',()=>{t.memo=memo.value;clearTimeout(mt);mt=setTimeout(()=>{save();renderList()},250)});
  d.append(el('label',{class:'fld',for:'dMemo'},el('span',{text:'메모 (입력하면 바로 저장돼요)'}),memo));
  d.append(el('div',{class:'navr'},copyBtn(()=>`${t.date} ${t.memo||c} ${won(t.amt)}`,'내용 복사'),el('button',{class:'btn danger',type:'button',text:'삭제',onclick:()=>delTx(t.id)})));
  return dir}
function openDetail(id,fromIco){const t=S.tx.find(x=>x.id===id);if(!t)return;const panel=$('#detail');
  DET={id,ret:document.activeElement};
  const show=()=>{fillDetail(t);panel.hidden=false;panel.classList.remove('out','inR');syncScrim()};
  if(document.startViewTransition&&!rm()&&fromIco){fromIco.style.viewTransitionName='txicon';const vt=document.startViewTransition(()=>{fromIco.style.viewTransitionName='';show();$('#dIco').style.viewTransitionName='txicon'});vt.finished.finally(()=>{const i=$('#dIco');if(i)i.style.viewTransitionName=''});vt.updateCallbackDone.then(()=>$('#detail .btn').focus())}
  else{const a=fromIco?.getBoundingClientRect();show();if(!rm()){panel.classList.add('inR');if(a){const i=$('#dIco'),b=i.getBoundingClientRect();i.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}}$('#detail .btn').focus()}}
function closeDetail(quick){const panel=$('#detail');if(panel.hidden)return;const ret=DET?.ret,id=DET?.id;DET=null;
  const done=()=>{panel.hidden=true;panel.classList.remove('out','inR');syncScrim();const row=id&&$(`[data-id="${CSS.escape(id)}"] .rmain`);(row||(ret?.isConnected?ret:$('#fab'))).focus({preventScroll:true})};
  const rowIco=id&&$(`[data-id="${CSS.escape(id)}"] .ico`);
  if(!quick&&document.startViewTransition&&!rm()&&rowIco){$('#dIco').style.viewTransitionName='txicon';const vt=document.startViewTransition(()=>{$('#dIco').style.viewTransitionName='';done();rowIco.style.viewTransitionName='txicon'});vt.finished.finally(()=>{rowIco.style.viewTransitionName=''})}
  else if(rm()||quick)done();else{panel.classList.add('out');setTimeout(done,225)}}

/* ---------- 바텀시트: 소비·수입 기록 ---------- */
const SH={el:$('#sheet'),y:0,state:'closed',ret:null};
const AF={};function resetAF(){Object.assign(AF,{type:'out',amt:'',date:TODAYS<START?START:TODAYS>MAXD?MAXD:TODAYS,cat:S.set.cats[0]||'',catMan:false,wo:0,tab:'amt',memo:''})}
const snapY=s=>{const H=SH.el.offsetHeight;return s==='full'?0:s==='half'?Math.round(H*.42):H};
function setSheet(s,anim=true,dur){const e=SH.el,was=SH.state;if(was==='closed'&&s!=='closed')lockBody(true);else if(was!=='closed'&&s==='closed')lockBody(false);
  if(s!=='closed'&&was==='closed'){e.style.visibility='visible';e.classList.remove('anim');e.style.transform=`translateY(${e.offsetHeight}px)`;void e.offsetWidth}
  e.classList.toggle('anim',anim&&!rm());e.style.transitionDuration=(dur||(s==='closed'?225:300))+'ms';e.style.transitionTimingFunction=dur&&s==='closed'?'cubic-bezier(.5,0,.75,.2)':'';
  const y=snapY(s);SH.y=y;SH.state=s;e.style.transform=`translateY(${y}px)`;syncScrim();if(s!=='closed'){const sb=$('#sheetBody');sb.style.maxHeight=Math.max(120,e.offsetHeight-y-sb.offsetTop)+'px'}
  if(s==='closed'){setTimeout(()=>{if(SH.state==='closed')e.style.visibility='hidden'},rm()?0:(dur||225)+5);if(was!=='closed')(SH.ret?.isConnected?SH.ret:$('#fab')).focus({preventScroll:true})}}
function openAdd(keep,preset){if(SH.state!=='closed')return;closeDrawer(false);if(!keep)resetAF();if(preset)Object.assign(AF,preset);SH.ret=document.activeElement;renderForm();setSheet(innerHeight<900||innerWidth<720?'full':'half',true,420);setTimeout(()=>$('.tsb[aria-pressed=true]')?.focus({preventScroll:true}),rm()?0:440)}
(()=>{const z=$('#shGrab');let st=null,samples=[];
  z.addEventListener('pointerdown',e=>{if(e.target.closest('button:not(.grab)'))return;st={y:e.clientY,y0:SH.y,moved:false};samples=[[performance.now(),e.clientY]];z.setPointerCapture(e.pointerId);SH.el.classList.remove('anim')});
  z.addEventListener('pointermove',e=>{if(!st)return;const dy=e.clientY-st.y;if(Math.abs(dy)>4)st.moved=true;SH.el.style.transform=`translateY(${Math.max(0,st.y0+dy)}px)`;samples.push([performance.now(),e.clientY]);if(samples.length>6)samples.shift()});
  const up=e=>{if(!st)return;const s0=samples[0],s1=samples.at(-1),v=(s1[1]-s0[1])/Math.max(1,s1[0]-s0[0]),cur=Math.max(0,st.y0+(e.clientY-st.y)),moved=st.moved;st=null;
    if(!moved){if(e.target.closest('.grab'))setSheet(SH.state==='full'?'half':'full');else setSheet(SH.state);return}
    const proj=cur+v*220,opts=['full','half','closed'];let best=opts[0];for(const o of opts)if(Math.abs(snapY(o)-proj)<Math.abs(snapY(best)-proj))best=o;setSheet(best)};
  z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
  $('#grabBtn').addEventListener('keydown',e=>{const o=['closed','half','full'],i=o.indexOf(SH.state);if(e.key==='ArrowUp'){e.preventDefault();setSheet(o[Math.min(2,i+1)])}else if(e.key==='ArrowDown'){e.preventDefault();setSheet(o[Math.max(0,i-1)])}});
  $$('[data-snap]',SH.el).forEach(b=>b.addEventListener('click',()=>setSheet(b.dataset.snap)))})();
/* 추천 금액: 기기 안에서 내 기록을 분석해 자주·최근에 쓴 금액을 골라요 (밖으로 보내지 않아요) */
function recAmts(type){const now=TODAY.getTime(),sc=new Map();
  for(const t of S.tx)if(!t.del&&!t.pre&&!t.auto&&t.type===type){const age=Math.max(0,(now-pd(t.date).getTime())/864e5);sc.set(t.amt,(sc.get(t.amt)||0)+Math.exp(-age/30)+.2)}
  const hist=[...sc].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,5),out=[...hist];
  const def=type==='out'?[3000,5000,8000,10000,15000,20000,30000]:[S.set.salary,10000,30000,50000,100000,200000];
  for(const d of def){if(out.length>=5)break;if(d>0&&!out.includes(d))out.push(d)}
  return out.sort((a,b)=>a-b).map(v=>[v,hist.includes(v)])}
const amtNum=()=>{const r=String(AF.amt).replace(/[,\s원₩]/g,'');return /^\d+$/.test(r)?+r:0};
// 소비 카테고리 자동 선택: ₩10,000 이하 식비, 넘으면 외출비 (직접 고르거나 적으면 그대로 둬요)
function autoCat(){if(AF.type!=='out'||AF.catMan)return;const v=amtNum();if(v>0)AF.cat=v<=10000?'식비':'외출비'}
function renderForm(){const body=clear($('#sheetBody')),pane=el('div',{class:'pane'}),isOut=AF.type==='out';let fvals=null;
  // 1) 구분: 크게 반반
  const tsw=el('div',{class:'tsw',role:'group','aria-label':'구분'},...[['out','소비','o'],['in','수입','i']].map(([v,l,c])=>el('button',{class:'tsb '+c,type:'button','aria-pressed':String(AF.type===v),text:l,onclick:()=>{if(AF.type===v)return;AF.type=v;AF.amt='';AF.catMan=false;AF.cat=S.set.cats[0]||'';renderForm();$(`.tsb.${c}`).focus({preventScroll:true})}})));
  // 2) 금액: 추천 금액 + 작은 직접 입력
  const err=el('p',{class:'err',id:'amtErr','aria-live':'assertive'}),big=el('b',{class:'amb'+(isOut?' o':' i')});
  const showBig=()=>{const v=amtNum();big.textContent=v?(isOut?'-':'+')+won(v):'골라 주세요';big.classList.toggle('nt',!v);sum()};
  const inp=el('input',{class:'inp ami',id:'amtIn',inputmode:'numeric',autocomplete:'off',placeholder:'직접 입력','aria-label':'금액 직접 입력 (원)','aria-describedby':'amtErr'});
  const recs=recAmts(AF.type),grid=el('div',{class:'amg',role:'group','aria-label':'추천 금액'});
  const mark=()=>{const v=amtNum();$$('.amc',grid).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===v&&!inp.value)))};
  recs.forEach(([v,h])=>grid.append(el('button',{class:'amc'+(h?' hist':''),type:'button','data-v':v,'aria-pressed':'false','aria-label':`${won(v)}${h?' (자주 쓴 금액)':''}`,onclick:()=>{AF.amt=String(v);inp.value='';err.textContent='';inp.removeAttribute('aria-invalid');autoCat();mark();showBig();drawC()}},el('span',{text:nf.format(v)}),h?el('i',{class:'hdot','aria-hidden':'true'}):'')));
  if(AF.amt&&!recs.some(r=>r[0]===amtNum()))inp.value=nf.format(amtNum());
  inp.addEventListener('input',()=>{const raw=inp.value.replace(/[^\d]/g,'');inp.value=raw?nf.format(+raw):'';AF.amt=raw;inp.removeAttribute('aria-invalid');err.textContent='';autoCat();mark();showBig();drawC()});
  grid.append(el('label',{class:'amiw'},inp,el('span',{'aria-hidden':'true',text:'원'})));
  // 3) 날짜: 고른 날이 든 한 주만 보여 줘요
  const wk=el('div',{class:'wk'});
  const drawW=()=>{clear(wk);const sel=pd(AF.date),ws=new Date(sel.getFullYear(),sel.getMonth(),sel.getDate()-sel.getDay()+7*(AF.wo||0)),days=Array.from({length:7},(_,i)=>new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+i));
    const ok=d=>{const k=ymd(d);return k>=START&&k<=MAXD},mid=days[3],nth=Math.ceil((mid.getDate()+new Date(mid.getFullYear(),mid.getMonth(),1).getDay())/7);
    const nav=(dir,lab)=>el('button',{class:'ib wkn',type:'button','aria-label':lab,disabled:!days.some(()=>true)||!(dir<0?ok(new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()-1)):ok(new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+7))),text:dir<0?'‹':'›',onclick:()=>{AF.wo=(AF.wo||0)+dir;drawW()}});
    wk.append(el('div',{class:'wkh'},nav(-1,'지난주'),el('b',{class:'wkt',text:`${mid.getMonth()+1}월 ${['첫째','둘째','셋째','넷째','다섯째','여섯째'][nth-1]} 주`}),nav(1,'다음 주')),
      el('div',{class:'wkd',role:'group','aria-label':'날짜'},...days.map(d=>{const k=ymd(d),on=k===AF.date;return el('button',{class:'wdb'+(k===TODAYS?' td':'')+(d.getDay()===0?' su':''),type:'button','aria-pressed':String(on),disabled:!ok(d),'aria-label':`${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일${k===TODAYS?' 오늘':''}`,onclick:()=>{AF.date=k;AF.wo=0;err.textContent='';drawW();sum()}},el('span',{class:'wdw',text:WD[d.getDay()]}),el('b',{text:d.getDate()}))}))) };drawW();
  // 4) 카테고리 (소비만): 금액에 따라 자동 선택 + 직접 입력
  const catG=el('div',{class:'grp',hidden:!isOut}),cg=el('div',{class:'chips',role:'group','aria-label':'카테고리'});
  const cin=el('input',{class:'inp cin',id:'catIn',autocomplete:'off',maxlength:12,placeholder:'직접 입력','aria-label':'카테고리 직접 입력'});
  function drawC(){$$('.chip',cg).forEach(x=>x.remove());const custom=AF.cat&&!S.set.cats.includes(AF.cat),ref=cin.parentNode===cg?cin:null;
    S.set.cats.forEach(c=>{const on=AF.cat===c&&!custom,auto=on&&!AF.catMan;cg.insertBefore(el('button',{class:'chip',type:'button','aria-pressed':String(on),onclick:()=>{AF.cat=c;AF.catMan=true;cin.value='';drawC()}},c,auto?el('span',{class:'cauto',text:'자동'}):''),ref)});
    if(document.activeElement!==cin)cin.value=custom?AF.cat:'';cin.classList.toggle('on',!!custom);if(!ref)cg.append(cin);sum()}
  cin.addEventListener('input',()=>{const v=cin.value.trim();if(v){AF.cat=v;AF.catMan=true}else{AF.catMan=false;AF.cat=S.set.cats[0]||'';autoCat()}drawC()});
  drawC();
  // 저장
  const sv=el('button',{class:'btn pri morph',type:'button'},el('span',{class:'ml',text:'저장'}),el('span',{class:'spn','aria-hidden':'true'},el('i')),el('span',{class:'okk','aria-hidden':'true'},el('svg',{viewBox:'0 0 24 24',width:24,height:24,class:'ic'},el('path',{d:ICON.check}))));
  const go=()=>{const v=amtNum();if(!v){const msg=AF.amt?'숫자만 입력해 주세요':'금액을 골라 주세요';if(AF.tab!=='amt')goTab('amt',true);err.textContent=msg;inp.setAttribute('aria-invalid','true');shake(grid,msg);return}
    if(!AF.date||AF.date<START||AF.date>MAXD){const m=`날짜는 2026.12.19 ~ ${END_D.replace(/-/g,'.').replace(/\.0/g,'.')} 사이로 골라 주세요`;if(AF.tab!=='date')goTab('date',true);err.textContent=m;shake(wk,m);return}
    if(AF.type==='out'&&!AF.cat.trim()){AF.cat=v<=10000?'식비':'외출비'}
    saveTx(sv,v)};
  sv.addEventListener('click',go);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});cin.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});
  // 5) 가운데 아이콘 버튼: 누른 항목만 보여 줘요
  const ICW='M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',ICT='M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0';
  const aitag=el('span',{class:'aitag',title:'내 기록에서 자주·최근에 쓴 금액이에요. 점(•)은 자주 쓴 금액'},'AI 추천');
  const P={amt:el('div',{class:'fpn',role:'tabpanel',id:'fp-amt','aria-labelledby':'ft-amt'},el('div',{class:'amh'},aitag,el('span',{class:'grow'}),big),grid),
    date:el('div',{class:'fpn',role:'tabpanel',id:'fp-date','aria-labelledby':'ft-date'},wk),
    cat:el('div',{class:'fpn',role:'tabpanel',id:'fp-cat','aria-labelledby':'ft-cat'},cg,el('p',{class:'nt chint',text:'₩10,000 이하는 식비, 넘으면 외출비로 자동 선택돼요'}))};
  const tabs=[['amt','금액',ICW],['date','날짜',ICON.cal],['cat','카테고리',ICT]].filter(t=>isOut||t[0]!=='cat');
  if(!tabs.some(t=>t[0]===AF.tab))AF.tab='amt';
  const ind=el('span',{class:'find','aria-hidden':'true'}),fv={};
  const bar=el('div',{class:'fib',role:'tablist','aria-label':'입력 항목'},ind,...tabs.map(([k,l,d])=>{fv[k]=el('b',{class:'fiv'});return el('button',{class:'fic',type:'button',role:'tab',id:'ft-'+k,'aria-controls':'fp-'+k,'aria-selected':String(AF.tab===k),tabindex:AF.tab===k?0:-1,'data-k':k,onclick:()=>goTab(k,true)},el('span',{class:'fii','aria-hidden':'true'},el('svg',{viewBox:'0 0 24 24',width:24,height:24,class:'ic'},el('path',{d}))),el('span',{class:'fil',text:l}),fv[k])}));
  bar.addEventListener('keydown',e=>{const i=tabs.findIndex(t=>t[0]===AF.tab),d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const k=tabs[(i+d+tabs.length)%tabs.length][0];goTab(k,true);$(`#ft-${k}`).focus()});
  const stage=el('div',{class:'fst'},...tabs.map(t=>P[t[0]]));
  // 오버슈트 모핑: 선택 표시가 늘어났다가 새 자리로 튕기며 줄어들어요
  function moveInd(anim){const b=bar.querySelector(`[data-k="${AF.tab}"]`);if(!b||!b.offsetWidth)return;const to={x:b.offsetLeft,w:b.offsetWidth},from=ind._r;ind.style.transform=`translateX(${to.x}px)`;ind.style.width=to.w+'px';
    if(anim&&from&&!rm()&&(from.x!==to.x)){const L=Math.min(from.x,to.x),W=Math.max(from.x+from.w,to.x+to.w)-L;const o=to.x>from.x?7:-7;ind.animate([{transform:`translateX(${from.x}px)`,width:from.w+'px',easing:'cubic-bezier(.4,0,.2,1)'},{transform:`translateX(${L}px)`,width:W+'px',offset:.38,easing:'cubic-bezier(.3,0,.2,1)'},{transform:`translateX(${to.x+o}px)`,width:to.w+'px',offset:.72,easing:'cubic-bezier(.4,0,.3,1)'},{transform:`translateX(${to.x-o*.35}px)`,width:to.w+'px',offset:.88},{transform:`translateX(${to.x}px)`,width:to.w+'px'}],{duration:520})}ind._r=to}
  // 스태거: 항목이 하나씩 살짝 커졌다가 제자리에 앉아요
  function stagger(nodes,base=0,step=32){if(rm())return;[...nodes].forEach((n,i)=>n.animate([{opacity:0,transform:'translateY(12px) scale(.8)'},{opacity:1,transform:'translateY(0) scale(1.06)',offset:.62},{opacity:1,transform:'none'}],{duration:440,delay:base+i*step,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
  const items=k=>P[k].querySelectorAll('.amh,.amc,.amiw,.wkh,.wdb,.chip,.cin,.chint');
  function goTab(k,anim){const h0=stage.offsetHeight;AF.tab=k;
    $$('.fic',bar).forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
    for(const t of tabs)P[t[0]].hidden=t[0]!==k;moveInd(anim);
    if(anim&&!rm()){const h1=stage.offsetHeight;stage.style.overflow='hidden';stage.animate([{height:h0+'px'},{height:h1+'px'}],{duration:440,easing:'cubic-bezier(.34,1.45,.64,1)'}).onfinish=()=>{stage.style.overflow=''};stagger(items(k),40)}}
  function sum(){if(!fvals)return;const v=amtNum(),d=pd(AF.date),put=(k,t)=>{const n=fvals[k];if(!n||n.textContent===t)return;const had=n.textContent;n.textContent=t;if(had&&!rm())n.animate([{transform:'scale(1)'},{transform:'scale(1.25)',offset:.4},{transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.34,1.56,.64,1)'})};
    put('amt',v?nf.format(v):'선택');put('date',`${d.getMonth()+1}.${d.getDate()} ${WD[d.getDay()]}`);put('cat',AF.cat||'선택')}
  fvals=fv;autoCat();drawC();mark();showBig();sum();
  for(const t of tabs)P[t[0]].hidden=t[0]!==AF.tab;
  pane.append(tsw,bar,stage,err,el('div',{class:'navr'},sv));
  body.append(pane);moveInd(false);requestAnimationFrame(()=>moveInd(false));setTimeout(()=>moveInd(false),300);
  // 열릴 때: 구분 → 아이콘 버튼 → 항목 순서로 차례차례 나타나요
  stagger([...tsw.children,...bar.querySelectorAll('.fic')],120,50);stagger(items(AF.tab),120+50*(2+tabs.length),28)}
async function saveTx(btn,amt){if(btn.dataset.st)return;btn.dataset.st='1';btn.setAttribute('aria-label','저장 중');btn.style.width=btn.offsetWidth+'px';void btn.offsetWidth;btn.classList.add('ld');btn.style.width='48px';
  const cat=AF.type==='out'?AF.cat.trim():'';if(cat&&!S.set.cats.includes(cat)&&S.set.cats.length<8)S.set.cats.push(cat);
  const t={id:nid(),date:AF.date,type:AF.type,amt:Math.round(amt),cat,memo:'',c:Date.now()};
  S.tx.push(t);save();await wait(rm()?0:450);btn.classList.replace('ld','ok');btn.setAttribute('aria-label','저장됨');$('#live').textContent='저장했어요';await wait(rm()?0:550);
  // 체크 표시 뒤 입력창이 아래로 내려가며 사라지고, 다 내려간 다음 화면을 다시 그려요
  document.activeElement?.blur?.();setSheet('closed',true,420);await wait(rm()?0:430);F.drill=null;render();
  toast(t.type==='out'?`소비 ${won(t.amt)}을 기록했어요`:`수입 ${won(t.amt)}을 기록했어요`,{undo:()=>{const i=S.tx.indexOf(t);if(i>=0)S.tx.splice(i,1);save();render()}})}

/* ---------- 메뉴 서랍 ---------- */
let drawerOn=false;
function openDrawer(){drawerOn=true;const d=$('#drawer');d.inert=false;d.classList.add('on');$('#menuBtn').setAttribute('aria-expanded','true');$('#menuBtn').setAttribute('aria-label','메뉴 닫기');syncScrim();setTimeout(()=>d.querySelector('[data-cmd]').focus({preventScroll:true}),40)}
function closeDrawer(refocus=true){if(!drawerOn)return;drawerOn=false;const d=$('#drawer');d.classList.remove('on');d.inert=true;$('#menuBtn').setAttribute('aria-expanded','false');$('#menuBtn').setAttribute('aria-label','메뉴');syncScrim();if(refocus)$('#menuBtn').focus()}
$('#menuBtn').addEventListener('click',()=>drawerOn?closeDrawer():openDrawer());$('#drawerX').addEventListener('click',()=>closeDrawer());
const CMD={add:()=>openAdd(),pal:()=>openPal(),settings:()=>openSettings(),import:()=>$('#csvIn').click(),export:()=>openExport(),reset:()=>openDanger('reset')};
$$('#drawer [data-cmd]').forEach(b=>b.addEventListener('click',()=>{closeDrawer(false);CMD[b.dataset.cmd]()}));
$$('#grid>.sect').forEach(x=>$('#dnav').append(el('button',{class:'btn sec',type:'button',onclick:()=>{closeDrawer(false);goSect(x.id)}},el('span',{class:'sn','aria-hidden':'true',text:x.querySelector('.sn').textContent}),x.querySelector('h2').textContent)));

/* ---------- 스크림 / 카드 확대(FLIP) ---------- */
let EXP=null;
function syncScrim(){$('#scrim').classList.toggle('on',SH.state!=='closed'||!$('#detail').hidden||!!EXP||!!SECON||drawerOn)}
$('#scrim').addEventListener('click',()=>closeTop());
function closeTop(){if(POP){closePop();return true}if(!$('#detail').hidden){closeDetail();return true}if(SH.state!=='closed'){setSheet('closed');return true}if(EXP){collapse(EXP);return true}if(SECON){closeSec();return true}if(drawerOn){closeDrawer();return true}return false}
/* 확대창: 아래에서 올라오고, 뒤 화면은 완전히 고정. 확대창 안에서만 스크롤 */
/* 아래에서 올라오는 창(기록 입력창·확대창)이 열린 동안 뒤 화면은 완전히 고정 */
function lockBody(on){const bs=document.body.style,n=lockBody.n||0;
  if(on){lockBody.n=n+1;if(n)return;lockBody.y=scrollY;Object.assign(bs,{position:'fixed',top:-lockBody.y+'px',left:'0',right:'0',width:'100%'})}
  else{if(!n)return;lockBody.n=n-1;if(n>1)return;Object.assign(bs,{position:'',top:'',left:'',right:'',width:''});scrollTo({top:lockBody.y||0,behavior:'instant'})}}
// 열린 창 밖을 끌거나, 창 안에 스크롤할 내용이 없거나 끝에 닿았으면 아무것도 움직이지 않게
let xpY=0;
const openBox=()=>EXP||(SH.state!=='closed'?$('#sheetBody'):SECON?$('#secBody'):null);
addEventListener('touchstart',e=>{if(openBox())xpY=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{const box=openBox();if(!box||e.touches.length>1)return;
  if(!EXP&&e.target.closest('#shGrab,#secGrab'))return;
  if(!box.contains(e.target)){e.preventDefault();return}
  const max=box.scrollHeight-box.clientHeight,dy=e.touches[0].clientY-xpY;
  if(max<=1||(dy>0&&box.scrollTop<=0)||(dy<0&&box.scrollTop>=max-1))e.preventDefault()},{passive:false});
function expand(card){if(EXP)return collapse(EXP);const r=card.getBoundingClientRect(),ph=el('div',{class:'ph '+[...card.classList].filter(c=>/^(sp\d|r2)$/.test(c)).join(' '),style:{height:r.height+'px'}});card.before(ph);card._ph=ph;
  lockBody(true);card.classList.add('big');card.scrollTop=0;EXP=card;syncScrim();
  const b=$('.xp',card);b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','작게 보기');b.dataset.tip='작게 보기';
  if(!rm())card.animate([{transform:'translateY(100vh)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});b.focus({preventScroll:true})}
function collapse(card){const ph=card._ph,b=$('.xp',card);
  const fin=()=>{card.classList.remove('big');card.style.opacity='';ph.remove();lockBody(false);EXP=null;syncScrim();b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','크게 보기');b.dataset.tip='크게 보기';b.focus({preventScroll:true})};
  if(rm())return fin();const an=card.animate([{transform:'none',opacity:1},{transform:'translateY(100vh)',opacity:1}],{duration:300,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});an.onfinish=()=>{fin();an.cancel()}}

/* ---------- 명령 팔레트 ---------- */
const SECT=()=>$$('#grid>.sect').map(x=>[x.querySelector('.sn').textContent+' '+x.querySelector('h2').textContent,x.id]);
function goSect(id){showSec(id,true)}
/* ---------- 주사위 6 버튼: 화면을 여섯 묶음으로 나눠 누른 것만 보여 줘요 ---------- */
const SECS=[['secCal','캘린더',ICON.cal],['secFlow','이번 달 흐름','M16 7h6v6M22 7l-8.5 8.5-5-5L2 17'],['secGoal','저축 목표','M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
  ['secTrend','현재 추세','M3 3v16a2 2 0 0 0 2 2h16M19 9l-5 5-4-4-3 3'],['secSpend','소비 분석','M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1zM21.21 15.89A10 10 0 1 1 8 2.83'],['secRec','기록 내역','M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13']];
let CURSEC=(()=>{try{const v=localStorage.getItem('gagyebu.sec');return SECS.some(x=>x[0]===v)?v:'secCal'}catch(e){return'secCal'}})();
function initDice(){const g=$('#grid');let cur=null;
  for(const n of [...g.children]){if(n.classList.contains('sect'))cur=n.id;if(cur)n.dataset.sec=cur}
  const blob=el('span',{class:'dblob','aria-hidden':'true'});
  const dice=el('nav',{id:'dice',class:'dice','aria-label':'보고 싶은 화면 고르기'},blob,...SECS.map(([id,l,d],i)=>{const sub=el('small',{class:'dsub',text:BBSUB[id]||''});
    return el('button',{class:'dpip',type:'button','data-s':id,'aria-haspopup':'dialog',onclick:()=>showSec(id,true)},
      el('span',{class:'dico','aria-hidden':'true'},el('svg',{viewBox:'0 0 24 24',width:24,height:24,class:'ic'},el('path',{d}))),el('span',{class:'dcode',text:BBCODE[id]+' <GO>'}),el('span',{class:'dlab',text:l}),sub,BBSPK[id]?el('svg',{class:'dspk',viewBox:'0 0 100 16',preserveAspectRatio:'none','aria-hidden':'true'},el('polyline',{})):'')}));
  initSkins();g.prepend(dice);dice.before(initTop());dice.after(initInfo());for(const n of g.children)if(n.dataset.sec)n.classList.add('secoff');$$('.dpip',dice).forEach(b=>b.classList.toggle('on',b.dataset.s===CURSEC));initSecSheet()}
// 오버슈트 모핑: 선택 표시가 두 칸을 덮을 만큼 늘어났다가 새 칸으로 튕기며 들어가요
function moveBlob(anim){const dice=$('#dice'),b=dice&&$(`.dpip[data-s="${CURSEC}"]`,dice),blob=dice&&$('.dblob',dice);if(!b||!b.offsetWidth)return;
  const to={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight},fr=blob._r,css=r=>({transform:`translate(${r.x}px,${r.y}px)`,width:r.w+'px',height:r.h+'px'});
  Object.assign(blob.style,css(to));
  if(anim&&fr&&!rm()&&(fr.x!==to.x||fr.y!==to.y)){
    // 사라짐·나타남: 원래 칸에서 작아지며 사라지고, 새 칸에서 커지며 살짝 튕기듯 나타나요(이동 경로 없음)
    const g=(r,d)=>({x:r.x-d,y:r.y-d,w:r.w+2*d,h:r.h+2*d});
    blob.animate([{...css(fr),opacity:1,easing:'cubic-bezier(.4,0,.2,1)'},{...css(g(fr,-24)),opacity:0,offset:.4},{...css(g(to,-16)),opacity:0,offset:.41,easing:'cubic-bezier(.34,1.56,.64,1)'},{...css(g(to,3)),opacity:1,offset:.78},{...css(to),opacity:1}],{duration:340})}
  blob._r=to}
function showSec(id,anim){if(!SECS.some(x=>x[0]===id))return;CURSEC=id;try{localStorage.setItem('gagyebu.sec',id)}catch(e){}
  $$('.dpip').forEach(b=>b.classList.toggle('on',b.dataset.s===id));moveBlob(anim);openSec(id)}
/* ---------- 첫 화면 위: 단말기 머리줄 · 가린 남은 생활비 · 흐르는 소식 줄 ---------- */
const BBCODE={secCal:'CAL',secFlow:'FLW',secGoal:'GOL',secTrend:'TRD',secSpend:'ANL',secRec:'REC'};
const BBSUB={secCal:'날짜별 기록',secFlow:'남은 생활비',secGoal:'500만 원까지',secTrend:'날마다 쓴 돈',secSpend:'어디에 썼나',secRec:'전체 목록'};
const BBSPK={secFlow:'cum',secTrend:'day'};
// 독수리 비행: 출발에서 목표 고지까지 날아가는 길(모은 만큼 실선, 남은 길은 점선)
const FLY='M8 100C72 92 112 62 162 54S252 38 290 24',ICM='M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z';
function renderFly(){const dn=$('#flyDone'),eg=$('#flyEg');if(!dn||!dn.getTotalLength)return;
  const g=S.set.goal,sv=Math.max(0,bal(CUR).net),r=g?Math.min(1,sv/g):0,len=dn.getTotalLength(),pt=dn.getPointAtLength(len*r),pt2=dn.getPointAtLength(Math.min(len,len*r+2));
  dn.style.strokeDasharray=`${len*r} ${len}`;const ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
  eg.setAttribute('transform',`translate(${pt.x.toFixed(1)} ${(pt.y-6).toFixed(1)})`);
  $('#flyGoal').textContent=short(g);$('#flyPct').textContent=`${Math.round(r*100)}% 날아왔어요 · ${mdY(END_D)}까지`}
// 디자인 고르기: 독수리 비행(기본) / 오로라 글래스. 이 브라우저에만 기억해요
function setSkin(k){document.documentElement.dataset.skin=k;try{localStorage.setItem('gagyebu.skin',k)}catch(e){}
  $$('.skb').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skin===k)));requestAnimationFrame(()=>{renderFly();moveBlob(false)})}
function initSkins(){$$('.skb').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.skin===document.documentElement.dataset.skin));b.addEventListener('click',()=>setSkin(b.dataset.skin))})}
function initTop(){const b=el('b',{id:'bbBal'});
  return el('section',{class:'bbtop','aria-label':'오늘 요약'},
    el('div',{class:'bbbar','aria-hidden':'true'},el('span',{text:'BUDGET <HOME>'}),el('span',{id:'bbDate'})),
    el('div',{class:'bbbal'},el('span',{class:'bbkick',text:'독수리 절약작전'}),b,el('small',{text:'남은 생활비'})),
    el('div',{class:'bbfly','aria-hidden':'true'},
      el('svg',{class:'fp',viewBox:'0 0 320 136',preserveAspectRatio:'xMidYMid meet'},el('path',{class:'todo',d:FLY}),el('path',{class:'done',id:'flyDone',d:FLY}),
        el('g',{id:'flyEg'},el('path',{class:'eg',d:'M0 4c-4-8-12-12-22-12 6 3 9 6 10 10-3 0-5 1-6 3 6-1 11 0 14 3 1-2 3-3 4-4 1 1 3 2 4 4 3-3 8-4 14-3-1-2-3-3-6-3 1-4 4-7 10-10-10 0-18 4-22 12z'}))),
      el('span',{class:'bbgoal'},el('svg',{viewBox:'0 0 24 24',width:20,height:20,class:'ic'},el('path',{d:ICM})),el('span',{text:'수술비 고지'}),el('span',{id:'flyGoal'})),
      el('span',{class:'bbpct',id:'flyPct'})),
    el('div',{class:'bbtick','aria-label':'경제 소식'},el('span',{id:'bbTick'})))}
function renderTop(){const b=$('#bbBal');if(!b)return;const d=pd(TODAYS);
  $('#bbDate').textContent='● '+pad2(d.getMonth()+1)+'.'+pad2(d.getDate());
  b.textContent=won(agg(CUR).s);
  const tk=NEWS.map(n=>n[0]).join('  ·  ');$('#bbTick').textContent='> '+tk+'  ·  '+tk;
  // 칸 안의 작은 선: 이번 급여 기간 오늘까지, 날마다 쓴 돈(TRD)과 쌓인 돈(FLW)
  const n=dayOff(TODAYS)+1,day=Array(n).fill(0);
  for(const t of S.tx)if(live(t)&&t.type==='out'&&periodOf(t.date)===CUR){const i=dayOff(t.date);if(i>=0&&i<n)day[i]+=t.amt}
  let acc=0;const cum=day.map(v=>acc+=v);
  for(const [id,k] of Object.entries(BBSPK)){const pl=$(`.dpip[data-s="${id}"] .dspk polyline`);if(!pl)continue;const a=k==='cum'?cum:day,mx=Math.max(1,...a);
    pl.setAttribute('points',a.length<2?'0,15 100,15':a.map((v,i)=>(i/(a.length-1)*100).toFixed(1)+','+(15-v/mx*14).toFixed(1)).join(' '))}}
const pad2=n=>String(n).padStart(2,'0');
/* ---------- 첫 화면 아래: 저축 한 줄 · 금리와 물가 · 나 vs 전국 ----------
   바깥 자료는 앱에 담아 온 공개 통계예요. 인터넷에서 받아 오지 않고, 내 기록도 밖으로 보내지 않아요. */
// 달마다 소식: 키는 'YYYY-MM'. 매달 1일부터 그 달 소식이 나오고, 아직 없는 달은 가장 최근 달 소식을 보여 줘요
const MONTHLY={
  '2026-12':{rate:['3.25%','11.26 인상'],cpi:[2.7,'11월'],news:[
    ['한은 "12월 물가 2%대 중후반, 근원물가 3% 안팎"','외식·서비스처럼 꾸준히 오르는 값이 버티고 있어요. 이번 달 외출비 한도를 먼저 정해 두세요.','한국은행 · 2026.12.2'],
    ['11월 소비자물가 2.7%, 석 달째 둔화','오름폭은 줄었지만 근원물가는 2.9%로 더 올랐어요. 매달 나가는 고정비부터 점검해 보세요.','국가데이터처 · 2026.12.2'],
    ['가공식품 3.2% 올라… 연말 출고가 인상도','즉석·가공식품 대신 재료로 사면 덜 올라요. 장보기 전에 살 것 목록부터 적어 보세요.','국가데이터처 · 2026.12.2'],
    ['김장 할인 끝나고 시설채소 값 오를 듯','배추·무는 출하가 늘어 싸요. 비싸진 채소 대신 제철 배추·무로 집밥을 해 보세요.','언론 보도 · 2026.12.8'],
    ['한은, 내년 물가 전망 2.4%로 올려','물가가 쉽게 안 내려온다는 뜻이에요. 목표 금액에 여유분을 조금 더 잡아 두면 든든해요.','한국은행 · 2026.12.15'],
    ['기준금리 3.25% 유지… 다음 결정은 1월 14일','추가 인상 가능성도 거론돼요. 새 적금은 금리가 높은 곳을 비교하고 가입하세요.','한국은행 · 2026.12'],
  ]},
};
const MON_KEY=(()=>{const now=TODAYS.slice(0,7),ks=Object.keys(MONTHLY).sort(),ok=ks.filter(k=>k<=now);return ok.length?ok[ok.length-1]:ks[0]})();
const MON=MONTHLY[MON_KEY],NEWS=MON.news,CPI=MON.cpi[0];
const MON_FRESH=MON_KEY===TODAYS.slice(0,7);
const INFO_ASOF=(+MON_KEY.slice(0,4))+'년 '+(+MON_KEY.slice(5))+'월 소식'+(MON_FRESH?'':' (이번 달 소식은 앱 업데이트 때 들어와요)');
// 저명한 학자의 말 중 출처(책·글)가 분명한 것만 골랐어요
const QUOTES=[
  ['자본을 늘리는 직접적인 원인은 근면이 아니라 절약이다.','애덤 스미스 · 경제학자 · 『국부론』(1776)'],
  ['이자는 미래의 1달러보다 지금의 1달러를 얼마나 더 원하는지 보여 주는 지표다.','어빙 피셔 · 경제학자 · 『이자론』(1930)'],
  ['공짜 점심 같은 것은 없다.','밀턴 프리드먼 · 경제학자 · 같은 제목의 책(1975)'],
  ['투자자의 가장 큰 문제, 심지어 최악의 적은 바로 자기 자신일 가능성이 크다.','벤저민 그레이엄 · 경제학자 · 『현명한 투자자』(1949)'],
  ['어려움은 새로운 생각에 있지 않고, 낡은 생각에서 벗어나는 데 있다.','존 메이너드 케인스 · 경제학자 · 『일반이론』(1936) 서문'],
];
let newsI=Math.floor(TODAY/864e5)%NEWS.length;
function initInfo(){const w=el('section',{id:'info',class:'info','aria-label':'저축 소식'});
  const n=el('article',{class:'card ic'},el('div',{class:'ih'},el('h3',{text:'오늘의 저축 한 줄'}),el('span',{class:'itag g',text:'뉴스'})),
    el('p',{class:'ihl',id:'nwH'}),el('p',{class:'itx',id:'nwT'}),
    el('div',{class:'ift'},el('span',{class:'isrc',id:'nwS'}),el('button',{class:'btn ghost inx',type:'button','aria-label':'다른 소식 보기',onclick:()=>{newsI=(newsI+1)%NEWS.length;drawNews(true)}},'다음 ›')));
  const k=(id,l,v,sub)=>el('article',{class:'card ic'},el('div',{class:'ih'},el('h3',{text:l}),el('span',{class:'itag',text:sub})),el('div',{class:'ibig',id,text:v}));
  const row=el('div',{class:'irow'},k('irRate','기준금리',MON.rate[0],MON.rate[1]),k('irCpi','물가 상승률',CPI+'%',MON.cpi[1]));
  const tip=el('article',{class:'card ic'},el('div',{class:'ih'},el('h3',{text:'오늘의 경제 명언'})),
    el('blockquote',{class:'iqt',id:'qtT'}),el('span',{class:'isrc',id:'qtS'}));
  const vs=el('article',{class:'card ic'},el('div',{class:'ih'},el('h3',{text:'수술비 목표 vs 물가'}),el('span',{class:'itag',id:'vsTag'})),
    el('div',{class:'icmp',id:'vsRows'}),el('dl',{class:'ikv',id:'vsKv'}),el('p',{class:'itx',id:'vsNote'}),
    el('span',{class:'isrc',text:`물가 반영 금액은 전체 소비자물가 ${CPI}%(국가데이터처 ${MON.cpi[1]})로 어림한 값이에요`+' · 내 기록은 이 기기 안에서만 계산해요'}));
  w.append(n,row,tip,vs,el('p',{class:'iasof',text:INFO_ASOF}));return w}
function drawNews(anim){const [h,t,s2]=NEWS[newsI],box=$('#nwH')?.parentElement;if(!box)return;
  const set=()=>{$('#nwH').textContent=h;$('#nwT').textContent=t;$('#nwS').textContent='출처 · '+s2};
  if(!anim||rm())return set();box.animate([{opacity:1},{opacity:0,transform:'translateY(-4px)'}],{duration:140}).onfinish=()=>{set();box.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}}
function renderInfo(){if(!$('#info'))return;drawNews(false);{const [q,w]=QUOTES[(Math.floor(TODAY/864e5)+2)%QUOTES.length];$('#qtT').textContent='“'+q+'”';$('#qtS').textContent=w}renderVs()}
// 수술비 목표: 지금 모은 돈, 물가가 오르면 목표일에 필요한 돈, 남은 달마다 모아야 할 돈
function renderVs(){const rows=$('#vsRows'),kv=$('#vsKv');if(!rows)return;clear(rows);clear(kv);
  const g=S.set.goal,sv=Math.max(0,bal(CUR).net),r=g?Math.min(1,sv/g):0;
  const yrs=Math.max(0,(pd(END_D)-pd(TODAYS))/(365*864e5)),gi=Math.round(g*Math.pow(1+CPI/100,yrs)/1000)*1000;
  let n=0;for(let k=CUR;k<END_P&&n<240;k=addP(k,1))n++;
  const need=Math.max(0,gi-sv),per=n?Math.ceil(need/n/1000)*1000:need,plan=S.set.saveAmt;
  $('#vsTag').textContent=mdY(END_D)+'까지';
  const bar=(l,v,me)=>rows.append(el('div',{class:'ivr'+(me?' mine':'')},el('span',{text:l}),el('i',{class:'ibar'},el('b',{class:me?'me':'',style:{width:Math.max(2,Math.min(100,v*100))+'%'}})),el('b',{text:Math.round(v*100)+'%'})));
  bar('모은 돈',r,true);bar('물가 반영',gi?Math.min(1,sv/gi):0,false);
  const row=(k,v)=>kv.append(el('div',{},el('dt',{text:k}),el('dd',{text:v})));
  row('목표 수술비',won(g));row('물가 반영하면',won(gi)+' (+'+won(gi-g)+')');row('지금 모은 돈',won(sv));
  row(n?`남은 ${n}달 동안 매달`:'이번 달 안에',won(per));
  $('#vsNote').textContent=need<=0?'물가가 올라도 수술비는 이미 다 모았어요. 정말 잘했어요!':plan>=per?`매달 ${short(plan,true)}씩 저축하는 지금 계획이면 물가가 올라도 제때 모을 수 있어요.`:`지금 계획(매달 ${short(plan,true)})보다 ${won(per-plan)}씩 더 모아야 해요. 외출비부터 줄여 보세요.`}
/* ---------- 바텀시트: 주사위 버튼을 누르면 그 화면이 아래에서 올라와요. 첫 화면에는 숫자가 보이지 않아요 ---------- */
let SECON=null;
function openSec(id){const g=$('#grid'),sh=$('#secSheet'),bd=$('#secBody');if(SECON)closeSec(false);
  const nodes=[...g.children].filter(n=>n.dataset.sec===id);
  nodes.forEach(n=>{const m=document.createComment('sec');n.before(m);n._mk=m;n.classList.remove('secoff');bd.append(n)});
  SECON={id,nodes};sh.setAttribute('aria-label',SECS.find(x=>x[0]===id)[1]);
  sh.hidden=false;lockBody(true);syncScrim();bd.scrollTop=0;render();
  // 기록 시트와 같은 등장: 아래에서 420ms, 튕김·순차 등장 없이
  if(!rm())sh.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  $('#secX').focus({preventScroll:true})}
function closeSec(anim=true){if(!SECON)return;const{id,nodes}=SECON,sh=$('#secSheet');SECON=null;
  const fin=()=>{nodes.forEach(n=>{n.classList.add('secoff');n._mk.replaceWith(n)});sh.hidden=true;sh.style.transform='';lockBody(false);syncScrim();$(`.dpip[data-s="${id}"]`)?.focus({preventScroll:true})};
  if(!anim||rm())return fin();const cur=getComputedStyle(sh).transform;
  const a=sh.animate([{transform:cur==='none'?'none':cur},{transform:'translateY(100%)'}],{duration:225,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});a.onfinish=()=>{fin();a.cancel()}}
function initSecSheet(){const sh=$('#secSheet'),gr=$('#secGrab');$('#secX').addEventListener('click',()=>closeSec());
  // 손잡이를 아래로 끌면 따라 내려오고, 충분히 내리면 닫혀요
  let y0=null,dy=0;
  gr.addEventListener('pointerdown',e=>{if(e.target.closest('#secX'))return;y0=e.clientY;dy=0;sh.getAnimations().forEach(a=>a.cancel());gr.setPointerCapture(e.pointerId)});
  gr.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);sh.style.transform=`translateY(${dy}px)`});
  const up=()=>{if(y0==null)return;y0=null;if(dy>100)return closeSec();sh.style.transform='';if(dy>4&&!rm())sh.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})};
  gr.addEventListener('pointerup',up);gr.addEventListener('pointercancel',up)}
let palMode='',palSel=0,palItems=[];
function cmds(){return[['소비 기록하기','작업',()=>openAdd()],['수입 기록하기','작업',()=>openAdd(false,{type:'in'})],['카테고리 추가','작업',()=>setPalMode('cat')],['구간 주석 추가 ('+pLabelY(refP())+')','작업',()=>setPalMode('note')],['설정 열기','작업',openSettings],['CSV 불러오기','데이터',()=>$('#csvIn').click()],['CSV 내보내기','데이터',openExport],['낮/밤 테마 바꾸기','보기',toggleTheme],['필터 모두 지우기','보기',clearAll],...SECT().map(([n,id])=>[n+'(으)로 이동','이동',()=>goSect(id)])]}
function openPal(){const d=$('#pal');if(d.open)return;palMode='';setPalMode('');d.showModal();$('#palIn').focus()}
function closeDlg(d){if(!d.open)return;if(rm()){d.close();return}d.classList.add('out');setTimeout(()=>{d.classList.remove('out');d.close()},165)}
function setPalMode(m){palMode=m;const i=$('#palIn');i.value='';i.placeholder=m==='cat'?'새 카테고리 이름을 입력하고 Enter':m==='note'?`${pLabelY(refP())}에 붙일 주석 (예: 보너스)`:'명령이나 기록 검색…';$('#palHint').textContent=m?'Enter로 추가해요. Esc로 닫아요.':'↑↓로 고르고 Enter로 실행해요. Esc로 닫아요.';palList();i.focus()}
function palList(){const ul=clear($('#palList')),q=$('#palIn').value.trim().toLowerCase();palItems=[];
  if(!palMode){palItems=cmds().filter(c=>!q||c[0].toLowerCase().includes(q)).map(([n,g,f])=>({n,g,f}));
    if(q)S.tx.filter(t=>live(t)&&[t.memo,catOf(t),String(t.amt)].join(' ').toLowerCase().includes(q)).sort((a,b)=>skey(a)<skey(b)?1:-1).slice(0,6).forEach(t=>palItems.push({n:`${t.memo||catOf(t)} · ${won(t.amt)}`,g:t.date.slice(5).replace('-','.'),f:()=>{F.drill=null;F.q='';render();requestAnimationFrame(()=>openDetail(t.id,$(`[data-id="${CSS.escape(t.id)}"] .ico`)))}}))}
  palSel=Math.min(palSel,Math.max(0,palItems.length-1));
  palItems.forEach((it,i)=>ul.append(el('li',{role:'option',id:'po'+i,'aria-selected':String(i===palSel),onclick:()=>runPal(i),onpointermove:()=>{if(palSel!==i){palSel=i;markPal()}}},el('span',{text:it.n}),el('small',{text:it.g}))));
  if(!palMode&&!palItems.length)ul.append(el('li',{'aria-disabled':'true',text:'결과가 없어요'}));
  $('#palIn').setAttribute('aria-activedescendant',palItems.length?'po'+palSel:'')}
function markPal(){$$('#palList [role=option]').forEach((li,i)=>li.setAttribute('aria-selected',String(i===palSel)));$('#palIn').setAttribute('aria-activedescendant','po'+palSel);$('#po'+palSel)?.scrollIntoView({block:'nearest'})}
function runPal(i){const it=palItems[i];if(!it)return;const keepOpen=/카테고리 추가|구간 주석/.test(it.n);if(!keepOpen)closeDlg($('#pal'));it.f()}
$('#palIn').addEventListener('input',()=>{palSel=0;palList()});
$('#palIn').addEventListener('keydown',e=>{if(palMode&&e.key==='Enter'){e.preventDefault();const v=$('#palIn').value.trim();if(!v){shake($('#palIn'),'이름을 입력해 주세요');return}
    if(palMode==='cat'){if(S.set.cats.includes(v)||v==='미분류'){shake($('#palIn'),'이미 있는 카테고리예요');return}if(v.length>10){shake($('#palIn'),'10자 이내로 입력해 주세요');return}S.set.cats.push(v);save();closeDlg($('#pal'));render();toast(`'${v}' 카테고리를 추가했어요`,{undo:()=>{S.set.cats=S.set.cats.filter(c=>c!==v);save();render()}})}
    else{const n={id:nid(),p:refP(),label:v.slice(0,12),memo:''};S.notes.push(n);save();closeDlg($('#pal'));render();toast(`${pLabelY(n.p)}에 '${n.label}' 주석을 붙였어요`,{undo:()=>{S.notes=S.notes.filter(x=>x!==n);save();render()}})}return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!palItems.length)return;palSel=(palSel+(e.key==='ArrowDown'?1:-1)+palItems.length)%palItems.length;markPal()}
  else if(e.key==='Enter'){e.preventDefault();runPal(palSel)}});
$('#pal').addEventListener('cancel',e=>{e.preventDefault();if(palMode){setPalMode('');return}closeDlg($('#pal'))});
$('#pal').addEventListener('click',e=>{if(e.target===$('#pal'))closeDlg($('#pal'))});

/* ---------- 대화상자: 설정 / 내보내기 / 초기화 ---------- */
const dlg=$('#dlg');dlg.addEventListener('cancel',e=>{e.preventDefault();closeDlg(dlg)});dlg.addEventListener('click',e=>{if(e.target===dlg)closeDlg(dlg)});
function openDialog(title,...body){clear(dlg).append(el('div',{class:'dlg'},el('div',{class:'dlgh'},el('h2',{text:title,id:'dlgT'}),el('button',{class:'ib',type:'button','aria-label':'닫기',onclick:()=>closeDlg(dlg)},icon('close'))),...body));dlg.setAttribute('aria-labelledby','dlgT');dlg.showModal();dlg.querySelector('input,textarea,button:not(.ib)')?.focus()}
function numField(id,label,val){return el('label',{class:'fld',for:id},el('span',{text:label}),el('input',{class:'inp',id,inputmode:'numeric',value:nf.format(val),oninput:e=>{const r=e.target.value.replace(/,/g,'');if(/^\d+$/.test(r))e.target.value=nf.format(+r);e.target.removeAttribute('aria-invalid')}}))}
function accSec(title,...kids){const b=el('div',{class:'accb acs',hidden:true},...kids),h=el('button',{class:'acch',type:'button','aria-expanded':'false'},el('span',{class:'an',text:title}),icon('chev'));h.addEventListener('click',()=>toggleAcc(h,b,()=>{}));return[h,b]}
function openSettings(){const s=S.set;const catBox=el('div',{class:'chips'});let cats=[...s.cats];
  const drawCats=()=>{clear(catBox);cats.forEach(c=>catBox.append(el('button',{class:'chip',type:'button','aria-label':`${c} 카테고리 빼기`},c,el('span',{'aria-hidden':'true',text:' ×'}))));$$('button',catBox).forEach((b,i)=>b.onclick=()=>{cats.splice(i,1);drawCats()})};drawCats();
  const newCat=el('input',{class:'inp',id:'newCat',placeholder:'새 카테고리'}),addCat=()=>{const v=newCat.value.trim();if(!v||cats.includes(v)||v==='미분류'||v.length>10){shake(newCat,'1~10자, 겹치지 않는 이름을 입력해 주세요');return}cats.push(v);newCat.value='';drawCats()};
  newCat.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addCat()}});
  let autoV=s.auto;const autoSw=sw('월급 자동 기록 (매달 10일)',autoV,v=>autoV=v);
  const memo=el('textarea',{class:'inp',id:'acctMemo',text:s.memo});
  const notes=el('div',{class:'chips'});const drawN=()=>{clear(notes);S.notes.forEach(n=>notes.append(el('button',{class:'chip',type:'button','aria-label':`${pLabelY(n.p)} ${n.label} 주석 지우기`,onclick:()=>{S.notes=S.notes.filter(x=>x!==n);save();drawN();render()}},`${pLabelY(n.p)} · ${n.label}`,el('span',{'aria-hidden':'true',text:' ×'}))));if(!S.notes.length)notes.append(el('span',{class:'nt',text:'주석이 없어요. 명령 팔레트에서 추가해요.'}))};drawN();
  const err=el('p',{class:'err','aria-live':'assertive'});
  const saveB=el('button',{class:'btn pri',type:'button',text:'설정 저장',onclick:()=>{const g=id=>{const n=$('#'+id),v=n.value.replace(/[,\s]/g,'');return{n,v:/^\d+$/.test(v)?+v:NaN}};
    const f={budget:g('sBud'),salary:g('sSal'),saveAmt:g('sSave'),startSave:g('sSv'),goal:g('sGoal')};
    for(const [k,o] of Object.entries(f)){const bad=isNaN(o.v)||((k==='budget'||k==='salary'||k==='goal')&&o.v<=0);if(bad){const msg=`${o.n.closest('label').firstChild.textContent}: 0보다 큰 숫자로 입력해 주세요`;err.textContent=msg;o.n.setAttribute('aria-invalid','true');const sec=o.n.closest('.accb');if(sec&&sec.hidden)sec.previousElementSibling.click();shake(o.n,msg);o.n.focus();return}}
    for(const [k,o] of Object.entries(f))s[k]=o.v;s.cats=cats;s.auto=autoV;s.memo=memo.value;
    runAuto();save();closeDlg(dlg);render();toast('설정을 저장했어요',{dur:3000})}});
  openDialog('설정',el('div',{class:'accl'},
    ...accSec('예산과 월급',numField('sBud','한 달 생활비 예산 (원)',s.budget),el('p',{class:'cap',text:'월급이 아닌 수입(용돈, 환급 등)을 기록하면 그 달 예산에 그만큼 더해져요.'}),numField('sSal','월급 (원, 매달 10일)',s.salary),numField('sSave','한 달 저축 목표 (원)',s.saveAmt),el('p',{class:'cap',text:'저축은 따로 기록하지 않아요. 월급에서 쓰고 남은 돈이 그대로 저축이에요.'})),
    ...accSec('기존 자산',el('p',{class:'cap',text:'12월 19일 기준으로 이미 가지고 있던 돈이에요 (이번 달 월급에서 남은 ₩549,125는 빼고).'}),numField('sSv','기존 자산 (원)',s.startSave)),
    ...accSec('저축 목표',numField('sGoal','목표 순자산 (원)',s.goal)),
    ...accSec('카테고리',catBox,el('div',{class:'amtw'},newCat,el('button',{class:'btn sec',type:'button',text:'추가',onclick:addCat}))),
    ...accSec('자동 기록',el('div',{},autoSw),el('p',{class:'cap',text:'켜 두면 1월부터 매달 10일에 월급이 수입으로 자동 기록돼요.'})),
    ...accSec('구간 주석',notes),
    ...accSec('계좌 메모',el('label',{class:'fld',for:'acctMemo'},el('span',{text:'메모'}),memo),el('div',{},copyBtn(()=>memo.value,'계좌 메모 복사')))),
    err,el('div',{class:'navr'},saveB,el('button',{class:'btn ghost',type:'button',text:'취소',onclick:()=>closeDlg(dlg)})));
  dlg.querySelector('.acch').click()}
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s)&&isNaN(+s))s="'"+s;return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function toCSV(){const h=['날짜','구분','금액','카테고리','메모'];return [h.join(','),...S.tx.filter(t=>!t.del).sort((a,b)=>skey(a)<skey(b)?-1:1).map(t=>[t.date,TYPEN[t.type],t.amt,t.type==='out'?catOf(t):'',t.memo].map(csvCell).join(','))].join('\n')}
function openExport(){const ta=el('textarea',{class:'inp',readonly:true,rows:10,'aria-label':'CSV 내용',text:toCSV()});
  openDialog('CSV 내보내기',el('p',{class:'nt',text:'아래 내용을 복사해서 메모장이나 스프레드시트에 붙여 넣으세요. 불러오기에도 같은 형식을 써요.'}),ta,el('div',{class:'navr'},copyBtn(()=>ta.value,'CSV 복사')))}
function openDanger(kind){const word=kind==='reset'?'초기화':null;
  const inp=word&&el('input',{class:'inp',id:'dw',autocomplete:'off',placeholder:word});
  const hb=holdBtn('눌러서 유지: 전체 초기화',1600,()=>{
    try{localStorage.removeItem(KEY)}catch(e){}S=freshState();
    S.set.theme=document.documentElement.dataset.theme||'';save();clearFilters();closeDlg(dlg);render();toast('모든 기록을 지우고 12월 19일 시작 상태로 돌렸어요',{dur:4000})});
  if(word){hb.disabled=true;inp.addEventListener('input',()=>hb.disabled=inp.value.trim()!==word)}
  openDialog('전체 데이터 초기화',el('p',{text:'모든 기록과 설정이 지워지고 12월 19일 시작 상태로 돌아가요. 되돌릴 수 없어요.'}),
    word&&el('label',{class:'fld',for:'dw'},el('span',{text:`확인을 위해 '${word}'를 입력하세요`}),inp),el('p',{class:'cap',text:'버튼을 1.6초 동안 누르고 있으면 실행돼요. 키보드는 Space를 누르고 있어요.'}),el('div',{class:'navr'},hb,el('button',{class:'btn ghost',type:'button',text:'취소',onclick:()=>closeDlg(dlg)})))}
function clearFilters(){DIMS.forEach(d=>F.cross[d].clear());F.q='';$('#q').value='';F.type='all';F.uncat=false;F.hidden.clear();F.drill=null}
function holdBtn(label,ms,onDone){const f=el('span',{class:'hf'}),b=el('button',{class:'btn danger hold',type:'button'},f,el('span',{class:'hl',text:label}));let t0=0,raf=0,done=false;
  const stop=ok=>{cancelAnimationFrame(raf);t0=0;if(!ok){f.style.transition=rm()?'none':'transform 160ms cubic-bezier(.2,.8,.2,1)';f.style.transform='scaleX(0)'}};
  const start=()=>{if(b.disabled||t0||done)return;t0=performance.now();f.style.transition='none';const tick=t=>{const k=Math.min(1,(t-t0)/ms);f.style.transform=`scaleX(${k})`;if(k>=1){done=true;stop(true);onDone();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
  b.addEventListener('pointerdown',start);['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,()=>{if(!done)stop(false)}));
  b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)start()}});b.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&!done)stop(false)});b.addEventListener('click',e=>e.preventDefault());return b}

/* ---------- CSV 불러오기 ---------- */
function parseCSV(txt){const rows=[];let row=[],f='',q=false;txt=txt.replace(/^\uFEFF/,'');for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()))}
const HM={date:['날짜','일자','date','거래일','거래일자','거래일시'],type:['구분','유형','type','종류'],amt:['금액','amount','거래금액','이용금액'],cat:['카테고리','분류','category'],memo:['메모','내용','memo','적요','가맹점','가맹점명']};
function normDate(s){const m=String(s).trim().match(/(\d{4})[.\-/]?\s*(\d{1,2})[.\-/]?\s*(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3]);if(d.getMonth()!==+m[2]-1)return null;return{date:ymd(d),time:m[4]?pad(+m[4])+':'+m[5]:null}}
async function importFile(file){let txt;try{const buf=await file.arrayBuffer();txt=new TextDecoder('utf-8').decode(buf);if(txt.includes('\uFFFD')){try{txt=new TextDecoder('euc-kr').decode(buf)}catch(e){}}}catch(e){toast('파일을 읽지 못했어요');return}
  const rows=parseCSV(txt);if(rows.length<2){toast('불러올 줄이 없어요');return}
  const head=rows[0].map(h=>h.trim().toLowerCase()),col={};for(const k in HM){const i=head.findIndex(h=>HM[k].includes(h));if(i>=0)col[k]=i}
  if(col.date==null||col.amt==null){toast('날짜와 금액 열을 찾지 못했어요. 내보내기 형식을 참고해 주세요',{dur:6000});return}
  const add=[];let bad=0;
  for(const r of rows.slice(1)){const g=k=>col[k]!=null?(r[col[k]]||'').trim():'';const d=normDate(g('date'));let a=+g('amt').replace(/[^\d.\-]/g,'');if(!d||!a){bad++;continue}
    const ty=g('type');const type=/수입|입금|^in$/i.test(ty)?'in':'out';a=Math.abs(a);
    const cat=g('cat');if(type==='out'&&cat&&!S.set.cats.includes(cat)&&cat!=='미분류'&&S.set.cats.length<8)S.set.cats.push(cat);
    if(cat===PRE)continue;
    add.push({id:nid(),date:d.date,type,amt:Math.round(a),cat:type==='out'&&cat!=='미분류'?cat:'',memo:g('memo'),c:Date.now()+add.length})}
  if(!add.length){toast('불러올 수 있는 기록이 없어요');return}
  const wasSample=false;
  S.tx.push(...add);save();clearFilters();render();
  toast(`${wasSample?'샘플을 지우고 ':''}${add.length}건을 불러왔어요${bad?` (${bad}줄은 건너뜀)`:''}`,{dur:5000})}
$('#csvIn').addEventListener('change',e=>{const f=e.target.files[0];if(f)importFile(f);e.target.value=''});

/* ---------- 렌더 ---------- */
function drawCharts(){if($('#grid').hidden)return;renderCal();renderKPIs();renderGauge();drawMain();renderDonut();renderAsset();drawProj()}
function render(){index();renderInfo();renderTop();renderFly();clampRange();renderHeader();$('#pT').textContent=`${md(END_D)} 예상 자산`;renderChips();renderCal();renderKPIs();renderGauge();renderMainHead();drawMain();renderDonut();renderDonutAcc();renderAsset();renderGoal();renderProj();renderList();updFab()}
function updFab(){const empty=!S.tx.some(live),f=$('#fab');f.classList.toggle('ext',scrollY<40||empty);f.classList.toggle('pulse',empty)}

/* ---------- 정적 컨트롤 ---------- */
function buildStatic(){
  $$('[data-ic]').forEach(n=>n.prepend(icon(n.dataset.ic)));
  buildKPI($('#kNet'),true);['kSpend','kRate','kLeft'].forEach(id=>buildKPI($('#'+id)));
  segCtl($('#pctSeg'),[['amt','금액'],['pct','비중']],'amt',v=>{F.pct=v==='pct';drawMain()});
  segCtl($('#assetSeg'),[['amt','금액'],['pct','비중']],'amt',v=>{F.assetPct=v==='pct';renderAsset()});
  segCtl($('#viewSeg'),[['list','목록','목록 보기'],['grid','격자','격자 보기']],'list',v=>{F.view=v;renderList({flip:true})});
  segCtl($('#typeSeg'),Object.entries(TYPEN),'all',v=>{F.type=v;F.limit=40;renderChips();renderList()});
  const sortB=()=>segCtl($('#sortSeg'),[['date',`날짜 ${F.sort.k==='date'?(F.sort.d<0?'↓':'↑'):''}`,'날짜순 정렬'],['amt',`금액 ${F.sort.k==='amt'?(F.sort.d<0?'↓':'↑'):''}`,'금액순 정렬']],F.sort.k,v=>{F.sort=F.sort.k===v?{k:v,d:-F.sort.d}:{k:v,d:-1};sortB();$(`#sortSeg [data-v="${v}"]`).focus({preventScroll:true});$('#live').textContent=`${v==='date'?'날짜':'금액'} ${F.sort.d<0?'내림차순':'오름차순'} 정렬`;renderList({flip:true})});sortB();
  $$('#mainTabs .tab').forEach(b=>{b.addEventListener('click',()=>{F.tab=b.dataset.tab;renderMainHead();drawMain()});b.addEventListener('keydown',e=>{const t=$$('#mainTabs .tab'),i=t.indexOf(b);let j=-1;if(e.key==='ArrowRight')j=(i+1)%t.length;else if(e.key==='ArrowLeft')j=(i-1+t.length)%t.length;if(j>=0){e.preventDefault();t[j].focus();t[j].click()}})});
  $('#backBtn').addEventListener('click',undrill);
  $('#calPrev').addEventListener('click',()=>{calGo(-1);if($('#calPrev').disabled)$('#calNext').focus()});
  $('#calNext').addEventListener('click',()=>{calGo(1);if($('#calNext').disabled)$('#calPrev').focus()});
  calSwipe($('#calVp'),calGo);
  $('#endBtn').addEventListener('click',()=>openEndPick($('#endBtn')));
  $('#palBtn').addEventListener('click',openPal);
  $('#fab').addEventListener('click',()=>openAdd());$$('[data-add]').forEach(b=>b.addEventListener('click',()=>openAdd()));$$('[data-clear]').forEach(b=>b.addEventListener('click',clearAll));
  $('#goalEdit').addEventListener('click',()=>{openSettings();setTimeout(()=>{const s=$('#sGoal');const sec=s.closest('.accb');if(sec.hidden)sec.previousElementSibling.click();s.focus()},50)});
  $('#moreBtn').addEventListener('click',e=>keepPos(e.currentTarget,()=>{F.limit+=40;renderList()}));
  $('#uncatBtn').addEventListener('click',e=>keepPos(e.currentTarget,()=>{F.uncat=!F.uncat;renderChips();renderList()}));
  const srch=$('#srch'),q=$('#q'),sb=$('#srchBtn');
  sb.addEventListener('click',()=>{const o=!srch.classList.contains('open');srch.classList.toggle('open',o);sb.setAttribute('aria-expanded',String(o));if(o)q.focus();else{q.value='';F.q='';renderChips();renderList()}});
  let qt;q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{F.q=q.value;F.limit=40;renderChips();renderList()},150)});
  q.addEventListener('focus',()=>{srch.classList.add('open');sb.setAttribute('aria-expanded','true')});
  q.addEventListener('blur',()=>{if(!q.value){srch.classList.remove('open');sb.setAttribute('aria-expanded','false')}});
  q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.stopPropagation();q.value='';F.q='';renderChips();renderList()}});
  $$('.xp').forEach(b=>b.addEventListener('click',()=>expand(b.closest('.card'))));
  $('#grid').addEventListener('pointermove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')})}

/* ---------- 전역 이벤트 ---------- */
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();return}
  if(e.key==='Escape'){if(!tip.hidden||!ctip.hidden){hideTip();tipHide();return}if($('#pal').open||dlg.open)return;if(closeTop())e.preventDefault()}});
let lastY=scrollY;const SUPS=CSS.supports('animation-timeline: scroll()');
addEventListener('scroll',()=>{if(document.body.style.position==='fixed')return;const y=scrollY,h=$('#hdr');h.classList.toggle('cmp',y>24);if(y>200&&y-lastY>6)h.classList.add('hide');else if(lastY-y>4||y<200)h.classList.remove('hide');lastY=y;updFab();
  if(!SUPS)$('#prog').style.transform=`scaleX(${Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`},{passive:true});
/* ---------- 당겨서 새로고침: 화면이 끌려 내려왔다 튀어 오르고, 위에서 골드 물결이 퍼져요 ---------- */
let ptr=null,PTB=false;const PT=96;
const ptrMove=()=>[$('#hdr'),$('main')];
function ptrPull(d){const y=Math.min(140,d*.5),k=Math.min(1,y/PT),p=$('#ptr');p.style.transition='';
  if(!rm())ptrMove().forEach(n=>{n.classList.add('pull');n.classList.remove('pback');n.style.transform=y?`translateY(${y}px)`:''});
  p.style.opacity=Math.min(1,y/32);p.style.transform=`translateY(${y/2-32}px) scale(${.6+.4*k}) rotate(${k*180}deg)`;
  p.querySelector('.pr1').setAttribute('stroke-dashoffset',75.4*(1-k));
  const ready=y>=PT;if(ready!==p.classList.contains('ready')){p.classList.toggle('ready',ready);if(ready&&navigator.vibrate)navigator.vibrate(8)}
  $('#ptrT').textContent=ready?'놓으면 새로고침':''}
function ptrBack(spin){const p=$('#ptr');ptrMove().forEach(n=>{n.classList.remove('pull');n.classList.add('pback');n.style.transform=spin&&!rm()?'translateY(-8px)':'';if(spin&&!rm())setTimeout(()=>{n.style.transform=''},180);setTimeout(()=>n.classList.remove('pback'),720)});
  p.style.transition='transform 420ms var(--e),opacity 260ms var(--e)';if(spin){p.classList.add('spin');p.style.transform=`translateY(${$('#hdr').offsetHeight}px) scale(1)`;p.style.opacity=1}else{p.style.opacity=0;p.style.transform='translateY(-56px) scale(.6)'}}
function ptrDone(){const p=$('#ptr');p.classList.remove('spin','ready');p.style.transition='transform 260ms var(--e),opacity 260ms var(--e)';p.style.opacity=0;p.style.transform='translateY(-56px) scale(.6)';setTimeout(()=>{p.style.transition=''},300)}
// 위 가운데에서 골드 고리 두 겹과 네이비 빛이 퍼지고, 빛줄기가 부채꼴로 흩어져요
function ripple(){if(rm())return Promise.resolve();const fx=clear($('#ptrFx')),top=($('#hdr').getBoundingClientRect().bottom||0)+'px';
  const mk=c=>{const i=el('i',{class:c});i.style.top=top;fx.append(i);return i};
  const f=mk('f0'),m=mk('f1'),E='cubic-bezier(.35,.3,.45,1)',K=o=>[{transform:'scale(0)',opacity:0},{transform:'scale(.12)',opacity:o,offset:.15},{transform:'scale(.6)',opacity:o*.6,offset:.6},{transform:'scale(1)',opacity:0}];
  const an=[f.animate(K(.9),{duration:1900,easing:E,fill:'both'}),m.animate(K(1),{duration:1900,easing:E,fill:'both'})];
  return Promise.all(an.map(x=>x.finished.catch(()=>{}))).then(()=>clear(fx))}
addEventListener('touchstart',e=>{if(PTB||scrollY>0||SH.state!=='closed'||!$('#detail').hidden||EXP||drawerOn||POP||e.target.closest('svg,.fg,input,.calvp,.pop,dialog'))return;ptr={y:e.touches[0].clientY,x:e.touches[0].clientX,d:0}},{passive:true});
addEventListener('touchmove',e=>{if(!ptr)return;const t=e.touches[0];if(!ptr.d&&Math.abs(t.clientX-ptr.x)>Math.abs(t.clientY-ptr.y)){ptr=null;return}if(scrollY>0){ptrPull(0);ptr=null;return}ptr.d=Math.max(0,t.clientY-ptr.y);ptrPull(ptr.d)},{passive:true});
function ptrEnd(){if(!ptr)return;const ok=Math.min(140,ptr.d*.5)>=PT;ptr=null;ptrBack(ok);if(ok)refresh();else $('#ptrT').textContent=''}
addEventListener('touchend',ptrEnd);addEventListener('touchcancel',ptrEnd);
function refresh(){if(PTB)return;PTB=true;$('#ptrT').textContent='새로고침하는 중';
  try{navigator.serviceWorker?.getRegistration?.().then(r=>r&&r.update()).catch(()=>{})}catch(e){}
  setTimeout(()=>{ripple();skel(true);setTimeout(()=>{runAuto();index();handover(render).then(()=>{ptrDone();PTB=false;$('#ptrT').textContent=''})},rm()?0:520)},rm()?0:200)}
function skel(on){$('#skel').hidden=!on;$('#grid').hidden=on}
// 스켈레톤 블록이 실제 카드 자리·크기로 옮겨 가며 바뀌어요
let HO=false;
async function handover(draw){const sk=$('#skel'),g=$('#grid'),wrap=g.parentElement;
  if(HO)return;if(rm()||sk.hidden||!sk.offsetWidth){skel(false);draw();$('#live').textContent='불러왔어요';return}
  HO=true;const blocks=[...sk.children].filter(b=>b.classList.contains('sk')),W0=wrap.getBoundingClientRect(),from=blocks.map(b=>{const r=b.getBoundingClientRect();return{l:r.left-W0.left,t:r.top-W0.top,w:r.width,h:r.height}});
  sk.classList.add('ov');blocks.forEach((b,i)=>{const f=from[i];Object.assign(b.style,{left:f.l+'px',top:f.t+'px',width:f.w+'px',height:f.h+'px'})});
  const cards=[...g.children].filter(c=>c.classList.contains('card')&&!c.classList.contains('secoff')),hw=cards.slice(0,blocks.length);
  hw.forEach(c=>c.classList.add('hw'));g.classList.add('ho');g.hidden=false;draw();
  const W=wrap.getBoundingClientRect(),E='cubic-bezier(.2,.8,.2,1)';
  await Promise.all(blocks.map((b,i)=>{const c=hw[i],f=from[i];
    if(!c)return b.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).finished.catch(()=>{});
    const r=c.getBoundingClientRect(),t={l:r.left-W.left,t:r.top-W.top,w:r.width,h:r.height},d=i*45;
    const mv=b.animate([{left:f.l+'px',top:f.t+'px',width:f.w+'px',height:f.h+'px'},{left:t.l+'px',top:t.t+'px',width:t.w+'px',height:t.h+'px'}],{duration:420,delay:d,easing:E,fill:'forwards'});
    return mv.finished.then(()=>{c.classList.add('hok');return b.animate([{opacity:1},{opacity:0}],{duration:240,easing:E,fill:'forwards'}).finished}).catch(()=>{})}));
  sk.hidden=true;sk.classList.remove('ov');blocks.forEach(b=>{b.getAnimations().forEach(a=>a.cancel());b.removeAttribute('style')});
  setTimeout(()=>{g.classList.remove('ho');hw.forEach(c=>c.classList.remove('hw','hok'))},360);
  $('#live').textContent='불러왔어요';HO=false}
let rz=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{drawCharts();moveInd();moveBlob(false)})});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{applyTheme();drawCharts()});
RMQ.addEventListener('change',()=>render());

/* ---------- 시작 ---------- */
applyTheme();buildStatic();
setTimeout(()=>{runAuto();index();
  const nSk=$$('#skel>.sk').length;$$('#grid>.card').forEach((c,i)=>{if(i>=nSk)c.classList.add('rv')});
  initDice();handover(render);setTimeout(()=>moveBlob(false),400);setTimeout(ripple,150);
  renderList({stagger:true});renderCal(true);
  if(!CSS.supports('animation-timeline: view()')&&!rm()){document.documentElement.classList.add('io');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});$$('.rv').forEach(n=>io.observe(n))}
  ['#calGrid','#mainSvg','#donutSvg','#assetSvg','#projSvg','#gaugeSvg','.spk'].forEach(s=>$$(s).forEach(n=>ro.observe(n)));ro.observe($('#donutSvg').parentElement);
  const h=window.claude?.hot;if(h){try{h.snapshot(()=>({af:SH.state!=='closed'?{...AF}:null}));h.ready?.(d=>{if(d&&d.af){Object.assign(AF,d.af);openAdd(true)}})}catch(e){}}
},rm()?0:450);
}
