{
/* ===== 서버 연결 ===== */
const SB='https://dlmataxkkozdsnelqxdx.supabase.co',KEY='sb_publishable_n0WvZyQi7lWmPy0G8oFTdg_75ApozD-';
const GAS='https://script.google.com/macros/s/AKfycbxpill_0SXze7nNKWoUxeVI8KtEj5MT22UMDDMvPCLgVjfxFPy1Bho6OB2Q2z7_2AHv/exec';
const GS=true;
/* 사진 저장·계기판 읽기·명령서 PDF는 구글 Apps Script(doPost)가 처리 */
const gs=async(fn,...a)=>{let r;try{r=await fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn,args:a})})}catch(e){throw new Error('인터넷 연결을 확인해 주세요.')}
  const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){throw new Error('구글 서버 응답이 이상해요. 잠시 후 다시 해 주세요.')}if(j.error)throw new Error(j.error);return j.result};
let viaGs=false;
async function rpc(fn,args){
  if(!viaGs){let res;try{res=await fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)})}catch(e){if(GS)viaGs=true;else throw new Error('인터넷 연결을 확인해 주세요.')}
    if(res){const t=await res.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
      if(!res.ok){const er=new Error((j&&(j.hint||j.message))||'서버 오류');er.auth=j&&j.message==='AUTH';throw er}return j}}
  const r=JSON.parse(await gs('rpc',fn,JSON.stringify(args)));if(r&&r.__error){const er=new Error(r.hint||r.__error);er.auth=r.__error==='AUTH';throw er}return r;
}
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let TOKEN=store.get('gw_token');

/* ===== 공통 ===== */
const KINDS=['출장','교육','외출','재택근무','연가','병가','기타'];
const MK=[['oil','엔진오일','km'],['tire','타이어','km'],['brake','브레이크오일','km'],['atf','미션오일','km'],['insp','정기검사','date'],['wash','세차','date'],['etc','기타정비','']];
const SLOT={stf:'담당',tl:'팀장',dir:'사무국장',ceo:'원장',hr:'협조(인사)',cf:'근무확인'};
const COST=[['rail','철도임','km'],['ship','선임','km'],['car','자동차','km'],['air','항공임','등'],['meal','식비','식'],['stay','숙박비','야'],['day','일비','일']];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'';
const won=n=>(+n||0).toLocaleString('ko-KR');
const pad2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>ymd(new Date());
const prevMonth=()=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);return ymd(d).slice(0,7)};
const md=s=>s?(+s.slice(5,7))+'/'+(+s.slice(8,10)):'';
const wd=s=>s?'일월화수목금토'[new Date(s+'T00:00').getDay()]:'';
const days=(a,b)=>Math.round((new Date(b+'T00:00')-new Date(a+'T00:00'))/864e5);
const dt=t=>t.d+' '+(t.t1||'00:00');
const split=s=>String(s||'').split(/\s*,\s*/).filter(Boolean);
function dur(d1,t1,d2,t2){if(!d1||!d2)return'';const a=new Date(d1+'T'+(t1||'09:00')),b=new Date(d2+'T'+(t2||'18:00'));const m=Math.round((b-a)/6e4);if(m<=0)return'';if(d1!==d2)return days(d1,d2)+1+'일';const h=Math.floor(m/60),mm=m%60;return (h?h+'시간':'')+(mm?(h?' ':'')+mm+'분':'')}
const $=s=>document.querySelector(s);
const view=$('#view');
const toast=(m,ms=2600)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),ms)};
const busy=(on,m='저장 중…')=>{$('#busyT').textContent=m;$('#busy').classList.toggle('on',on)};

/* ===== 데이터 ===== */
let wSub='work',otYM='',otWho='';
let D=null,tab='trip',fV='',fM=prevMonth(),tripLim=10,workLim=10,wWho='',wY=String(new Date().getFullYear()),apOnly=null;
const staff=n=>(D.accounts.find(s=>s.n===n))||{n,d:'',p:''};
const names=()=>D.accounts.map(a=>a.n);
const VV=id=>D.vehicles.find(v=>v.id===id)||{id,nm:'',int:{},m:{}};
const vLabel=id=>{const v=VV(id);return `${v.nm} ${v.id}`};
function norm(){['trips','works','orders','reports','vehicles','accounts','posts','ots','otms'].forEach(k=>{if(!Array.isArray(D[k]))D[k]=[]});D.lists=D.lists||{};D.sigs=D.sigs||{};D.owners=D.owners||{tl:{}};D.owners.tl=D.owners.tl||{};D.trips.forEach(t=>{t.pax=t.pax||[];t.work=t.work||[];t.ord=t.ord||''});D.works.forEach(w=>w.sig=w.sig||{});D.orders.forEach(o=>{o.sig=o.sig||{};o.comp=o.comp||[];o.work=o.work||[];o.cost=o.cost||{}});D.reports.forEach(r=>{r.sig=r.sig||{}});D.otms.forEach(m=>{m.sig=m.sig||{};m.ids=m.ids||[]});D.trips.forEach(t=>{t.ot=t.ot||[]});D.vehicles.forEach(v=>{v.int=v.int||{};v.m=v.m||{}});['dests','purps','paxs'].forEach(k=>D.lists[k]=D.lists[k]||[])}
const snap=()=>{const m={};if(D){['trips','works','orders','reports','posts','ots','otms'].forEach(k=>(D[k]||[]).forEach(x=>m[k+x.id]=JSON.stringify(x)))}return m};
let lastAt='';
async function load(quiet){
  if(!TOKEN){showLogin();return null}
  const before=D?snap():null;
  try{if(!quiet&&!D)busy(true,'불러오는 중…');
    const [b,p]=await Promise.all([rpc('api_bootstrap',{p_token:TOKEN}),rpc('api_posts',{p_token:TOKEN}).catch(()=>[])]);
    D=b;D.posts=p||[];norm();if(!otYM)otYM=(D.today||today()).slice(0,7);pushSync();$('#meName').textContent=D.me.name;$('#login').classList.remove('on');syncDL();
    const n=new Date();lastAt=pad2(n.getHours())+':'+pad2(n.getMinutes());render();
    if(!before)return null;const after=snap();let add=0,chg=0,del=0;
    Object.keys(after).forEach(k=>{if(!(k in before))add++;else if(before[k]!==after[k])chg++});Object.keys(before).forEach(k=>{if(!(k in after))del++});
    return{add,chg,del}}
  catch(e){if(e.auth){TOKEN=null;store.set('gw_token',null);showLogin()}else{toast(e.message);if(!D||!quiet)window.__showErr('불러오기 실패: '+(e.stack||e.message))}return null}
  finally{busy(false)}
}
const refreshMsg=r=>!r?'':(r.add||r.chg||r.del)?`새로고침 완료 · 새 기록 ${r.add} · 바뀐 기록 ${r.chg}${r.del?' · 지워진 기록 '+r.del:''}`:'새로고침 완료 · 바뀐 내용 없음 ('+lastAt+')';
async function refresh(){const r=await load(true);if(r)toast(refreshMsg(r),3200)}
$('#rfb').onclick=refresh;
const KMAP={trip:'trips',work:'works',order:'orders',report:'reports',vehicle:'vehicles',ot:'ots',otm:'otms'};
function putLocal(kind,row){const a=D[KMAP[kind]];const i=a.findIndex(x=>x.id===row.id);if(i>=0)a[i]=row;else a.push(row)}
async function saveRows(items){busy(true);try{const out=await rpc('api_save',{p_token:TOKEN,p_items:items});out.forEach(o=>putLocal(o.kind,o.row));norm();return out}finally{busy(false)}}
async function delRow(kind,id){busy(true,'삭제 중…');try{const r=await rpc('api_delete',{p_token:TOKEN,p_kind:kind,p_id:id});if(r.error)throw new Error(r.error);const a=D[KMAP[kind]];const i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1)}finally{busy(false)}}
const saveList=key=>rpc('api_list_save',{p_token:TOKEN,p_key:key,p_items:D.lists[key]}).catch(e=>toast(e.message));

/* ===== 로그인 ===== */
function showLogin(){$('#login').classList.add('on');const n=store.get('gw_name');if(n)$('#lname').value=n}
$('#LF').onsubmit=async e=>{e.preventDefault();const f=e.target;$('#lerr').textContent='';
  try{busy(true,'확인 중…');const r=await rpc('api_login',{p_name:f.name.value,p_pin:f.pin.value});if(r.error){$('#lerr').textContent=r.error;return}
    TOKEN=r.token;store.set('gw_token',TOKEN);store.set('gw_name',r.name);f.pin.value='';busy(false);await load()}
  catch(er){$('#lerr').textContent=er.message}finally{busy(false)}};

/* ===== 당겨서 새로고침 ===== */
{let y0=null,dy=0,busyR=false;const P=$('#ptr');
 const top0=()=>((document.scrollingElement||document.documentElement).scrollTop||window.scrollY||0)<=0;
 const pos=v=>{P.style.transform=`translate(-50%,${Math.min(v,110)-80}px)`};
 addEventListener('touchstart',e=>{y0=(!busyR&&D&&top0()&&!$('#ov').classList.contains('on')&&!$('#pv').classList.contains('on')&&!(e.target.closest&&e.target.closest('canvas')))?e.touches[0].clientY:null;dy=0},{passive:true});
 addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>10){P.classList.add('on');pos(dy);P.textContent=dy>90?'↻ 놓으면 새로고침':'↓ 더 당기면 새로고침'}},{passive:true});
 addEventListener('touchend',async()=>{if(y0==null)return;y0=null;
   if(dy>90){busyR=true;pos(110);P.textContent='새로고침 중…';const r=await load(true);P.textContent=refreshMsg(r)||'새로고침 완료';setTimeout(()=>{P.classList.remove('on');pos(0);busyR=false},1800)}
   else{P.classList.remove('on');pos(0)}});}

/* ===== 누적거리·정비 ===== */
function chain(){const by={};D.trips.forEach(t=>(by[t.v]=by[t.v]||[]).push(t));
  Object.values(by).forEach(a=>{a.sort((x,y)=>dt(x).localeCompare(dt(y))||x.odo-y.odo);let prev=null;a.forEach(t=>{t.bad=false;if(prev){const d=t.odo-prev.odo;if(d<0){t.bad=true;t.dist=0}else{t.dist=d;prev=t}}else{prev=t}})})}
const curOdo=id=>D.trips.filter(t=>t.v===id&&!t.bad).reduce((m,t)=>Math.max(m,+t.odo||0),0);
function lastM(v,k){const c=[v.m[k]].concat(D.trips.filter(t=>t.v===v.id&&t.mk===k).map(t=>({d:t.d,km:t.odo,mt:t.mt}))).filter(x=>x&&x.d);c.sort((a,b)=>b.d.localeCompare(a.d));return c[0]||null}
function mstat(v,k){const cur=curOdo(v.id),L=lastM(v,k),it=+v.int[k];
  if(k==='insp'){if(!v.nextInsp)return{lvl:'none',txt:'예정일 없음',L};const d=days(today(),v.nextInsp);return{lvl:d<0?'bad':d<45?'warn':'ok',txt:d<0?`${-d}일 지남`:`D-${d}`,L,next:v.nextInsp}}
  if(k==='wash'){if(!L)return{lvl:'none',txt:'기록 없음',L};const d=days(L.d,today());return{lvl:d>60?'warn':'ok',txt:`${d}일 전`,L}}
  if(!L||!L.km||!it)return{lvl:'none',txt:'기록 없음',L,it};const next=+L.km+it,rem=next-cur;return{lvl:rem<0?'bad':rem<it*.15?'warn':'ok',txt:rem<0?`${won(-rem)}km 초과`:`${won(rem)}km 남음`,L,it,next}}

/* ===== 초과근무 (근무상황부 탭 안 '초과근무') =====
   ot  = 개인별 초과근무 1건 {id, who, team, d, t1, t2, cls(평일/휴일), work, due, c1, c2, trip, auto, seg}
   otm = 팀·날짜 초과근무명령서 {id:'YYYY-MM-DD_팀', d, ym, team, n, mins, ids, sig{hr,tl,dir,ceo}}
         초과근무를 저장하면 서버가 자동으로 만들고, 비면 지움. 결재는 날짜마다, 인쇄는 한 달치를 한꺼번에.
   내손안의 굿윌 사무실과 같은 데이터(수파베이스 docs)를 함께 씀 */
const OT_AM='09:00',OT_PM='18:00'; /* 출퇴근 시각이 등록되지 않은 직원의 기본값 */
/* 직원별 출근·퇴근 시각: 아미고 직원 명단(출근 시각·퇴근 시각·유연근무제)을 서버가 accounts[].wh 로 내려 줌
   wh = {i:출근, o:퇴근, d:'화,수', fi:유연근무 출근, fo:유연근무 퇴근,
         fx:[{f:시작일, t:끝나는 날, d:'월,화', i:출근, o:퇴근}]} fx = 아미고에서 결재가 끝난 유연근무 신청. 그 기간·요일에만 씀 */
function whOf(n,d){const w=staff(n).wh;let a=OT_AM,b=OT_PM,fx=false;
  if(w&&w.i&&w.o){a=w.i;b=w.o;if(d&&w.fi&&w.fo&&split(w.d).includes(wd(d))){a=w.fi;b=w.fo;fx=true}}
  const p=w&&d&&(w.fx||[]).find(x=>x.f<=d&&d<=x.t&&split(x.d).includes(wd(d)));if(p){a=p.i;b=p.o;fx=true}
  return{a,b,fx}}
const whStr=(n,d)=>{const w=whOf(n,d);return `${w.a}~${w.b}${w.fx?' 유연근무':''}`};
const HOL=new Set(['2026-01-01','2026-02-16','2026-02-17','2026-02-18','2026-03-02','2026-05-05','2026-05-25','2026-06-03','2026-08-17','2026-09-24','2026-09-25','2026-10-05','2026-10-09','2026-12-25',
  '2027-01-01','2027-02-08','2027-02-09','2027-03-01','2027-05-05','2027-05-13','2027-08-16','2027-09-14','2027-09-15','2027-09-16','2027-10-04','2027-10-11','2027-12-27']);
const isHoliday=d=>{if(!d)return false;const w=new Date(d+'T00:00').getDay();return w===0||w===6||HOL.has(d)};
const mins=(a,b)=>{if(!a||!b)return 0;const[h1,m1]=a.split(':').map(Number),[h2,m2]=b.split(':').map(Number);return Math.max(0,h2*60+m2-h1*60-m1)};
const hm=m=>m?`${Math.floor(m/60)?Math.floor(m/60)+'시간':''}${m%60?(Math.floor(m/60)?' ':'')+m%60+'분':''}`:'0분';
/* 초과근무 시간 규칙 (급여 정산용)
   기준은 그 직원의 그 날 출근·퇴근 시각(whOf). 아래는 09:00~18:00 직원의 예
   근무 전: 시작을 30분 단위로 올림 ~ 출근 시각 (예: 08:04 → 08:30~09:00, 운행이 9시 전에 끝나도 9시까지)
   근무 후: 적은 시작 시각 그대로(퇴근 전에 시작했으면 퇴근 시각) ~ 끝을 10분 단위로 내림 (예: 17:00~18:46 → 18:00~18:40, 19:00~20:46 → 19:00~20:40), 30분 미만이면 초과근무 아님
   휴일: 시작 30분 단위 올림 ~ 끝 10분 단위 내림, 30분 미만이면 아님
   반환: [[시작,끝,종류('am'|'pm'|'hol')], …] */
const OT_MINLEN=30;
const tmin=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)},tstr=m=>pad2(Math.floor(m/60))+':'+pad2(m%60);
const up=(m,u)=>Math.ceil(m/u)*u,dn=(m,u)=>Math.floor(m/u)*u;
function otSegs(d,t1,t2,who){if(!d||!t1||!t2)return[];const a=tmin(t1),b=tmin(t2);if(b<=a)return[];
  const out=[],add=(s,e,k)=>{if(e-s>=OT_MINLEN)out.push([tstr(s),tstr(e),k])};
  if(isHoliday(d)){add(up(a,30),dn(b,10),'hol');return out}
  const w=whOf(who,d),AM=tmin(w.a),PM=tmin(w.b);
  if(a<AM)add(up(a,30),AM,'am');
  if(b>PM)add(Math.max(a,PM),dn(b,10),'pm');
  return out}
const otMin=o=>Math.max(0,mins(o.c1||o.t1,o.c2||o.t2)-(+o.brk||0));
const OT_TEAMS=['재활행정팀','영업팀','기증전략팀','물류팀'];
const teamN=t=>!t||t==='총괄'?'재활행정팀':/영업|오금/.test(t)?'영업팀':t;
const otTeam=o=>o.team||teamN(staff(o.who).d);
const segOf=o=>['am','pm','hol'].includes(o.seg)?o.seg:isHoliday(o.d)?'hol':String(o.seg)==='1'?'pm':o.t1<whOf(o.who,o.d).a?'am':'pm';
const otCum=o=>D.ots.filter(x=>x.who===o.who&&(x.d||'').slice(0,7)===(o.d||'').slice(0,7)&&(x.d<o.d||(x.d===o.d&&(x.t1+x.id)<=(o.t1+o.id)))).reduce((s,x)=>s+otMin(x),0);
const otdOf=(team,d)=>D.otms.find(m=>m.id===d+'_'+team);
const anySigned=m=>!!m&&Object.values(m.sig||{}).some(signed);
const otLocked=o=>anySigned(otdOf(otTeam(o),o.d));
function linkedOts(names,t,olds,want){const out=[];
  names.filter((n,i,a)=>n&&a.indexOf(n)===i&&D.accounts.some(x=>x.n===n)).forEach(n=>want(n).forEach(w=>{
    const old=olds.find(x=>x.who===n&&segOf(x)===w.seg);
    out.push(Object.assign({},old||{id:uid()},{who:n,team:teamN(staff(n).d),d:t.d,t1:w.t1,t2:w.t2,cls:isHoliday(t.d)?'휴일':'평일',work:w.work,trip:t.id,auto:true,seg:w.seg}))}));
  return out}
function wsSeg(){if(typeof EMBED!=='undefined'&&EMBED)return '';const b=(k,l)=>`<button type="button" data-ws="${k}" aria-pressed="${wSub===k}" style="flex:1;min-height:44px;border-radius:10px;border:0;font-weight:600;${wSub===k?'background:var(--cell,#fff);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)':'background:transparent;color:var(--mute)'}">${l}</button>`;
  return `<div style="display:flex;gap:4px;padding:3px;margin:0 0 12px;border-radius:12px;background:rgba(118,118,128,.14)">${b('work','근무상황부')}${b('ot','초과근무')}</div>`}
function wsWire(){view.querySelectorAll('[data-ws]').forEach(b=>b.onclick=()=>{wSub=b.dataset.ws;render();scrollTo(0,0)})}

/* 내 초과근무 누적: 이번 주(일~토, 오늘 기준)와 고른 달(1일~말일). 변경된 시간·휴게 제외까지 반영한 인정 시간 */
function myOtSum(){
  const me=D.me.name,t=today(),a=new Date(t+'T00:00');a.setDate(a.getDate()-a.getDay());const b=new Date(a);b.setDate(b.getDate()+6);
  const ws=ymd(a),we=ymd(b),[y,m]=otYM.split('-').map(Number),last=new Date(y,m,0).getDate();
  const L=D.ots.filter(o=>o.who===me),W=L.filter(o=>o.d>=ws&&o.d<=we),M=L.filter(o=>(o.d||'').startsWith(otYM));
  const sum=x=>x.reduce((s,o)=>s+otMin(o),0),cur=otYM===t.slice(0,7);
  const tile=(h,r,x)=>`<div style="flex:1;min-width:140px;padding:12px 14px;border-radius:12px;background:var(--cell,#fff);border:1px solid var(--sep,#ddd)"><div class="t2">${h} <span style="opacity:.75">${r}</span></div><div data-myot style="font-size:22px;font-weight:700;margin-top:4px;font-variant-numeric:tabular-nums">${hm(sum(x))}</div><div class="t2">${x.length}건</div></div>`;
  return `<div style="margin:0 0 12px"><div class="t2" style="margin:0 0 6px;font-weight:600">${esc(me)} 님의 초과근무 누적</div><div style="display:flex;gap:8px;flex-wrap:wrap">${tile('이번 주',`${md(ws)}(일)~${md(we)}(토)`,W)}${tile(cur?'이번 달':`${y}년 ${m}월`,`${m}/1~${m}/${last}`,M)}</div></div>`}
function rOt(){
  const all=D.ots.filter(o=>(o.d||'').startsWith(otYM));
  const rows=all.filter(o=>!otWho||o.who===otWho);
  const [y,m]=otYM.split('-');
  const keys=[...new Set(rows.map(o=>o.d+'_'+otTeam(o)))].sort().reverse();
  const teams=[...new Set(all.map(otTeam))].filter(Boolean).sort();
  const dayCard=k=>{const [d,tm]=[k.slice(0,10),k.slice(11)];const L=all.filter(o=>o.d===d&&otTeam(o)===tm).sort((a,b)=>(a.t1+a.who).localeCompare(b.t1+b.who));const M=otdOf(tm,d);
    const done=M&&slotsOf('m',M).every(s=>signed(M.sig[s]));
    return `<div class="card otc" data-otone="${L.length===1?esc(L[0].id):''}"><div><div class="t2">${md(d)}(${wd(d)}) · ${esc(tm)} · ${isHoliday(d)?'휴일':'평일'} · ${done?'<b style="color:var(--ok)">결재 완료</b>':anySigned(M)?'결재 진행 중':'결재 대기'}</div>
    ${L.filter(o=>!otWho||o.who===otWho).map(o=>`<div class="nod otr" data-k="ot" data-id="${esc(o.id)}" role="button" tabindex="0" title="눌러서 수정"><span class="otx">수정 ›</span><div class="t1">${esc(o.who)} · ${esc(o.t1)}–${esc(o.t2)} <span class="tag g">${hm(otMin(o))}</span> <span class="t2">이달 누적 ${hm(otCum(o))}</span>${o.c1||o.c2?` <span class="t2">변경 ${esc(o.c1||o.t1)}–${esc(o.c2||o.t2)}</span>`:''}</div><div class="t2">${esc(o.work||'')}${o.due?` · 처리시한 ${md(o.due)}`:''}${isHoliday(o.d)||whStr(o.who,o.d)===OT_AM+'~'+OT_PM?'':` · 근무시간 ${whStr(o.who,o.d)}`}</div><div class="tags">${o.trip?'<span class="tag">차량운행</span>':''}${o.trip&&D.works.some(w=>w.trip===o.trip&&w.who===o.who)?'<span class="tag">근무상황부</span>':''}</div></div>`).join('')}
    ${M?sigBoxes(M,'m'):''}<div class="row" style="margin:10px 0 0">${anySigned(M)?`<button data-otmx="${esc(M.id)}" style="color:var(--red)">결재 수정</button>`:''}<button class="grow" data-otpd="${esc(k)}">${isPC()?'이 날 인쇄':'이 날 미리보기'}</button></div></div></div>`};
  view.innerHTML=wsSeg()+myOtSum()+`<div class="row"><select id="ow" class="grow" aria-label="직원"><option value="">전체 직원</option>${D.accounts.map(s=>`<option ${s.n===otWho?'selected':''}>${esc(s.n)}</option>`).join('')}</select><input type="month" id="oym" value="${esc(otYM)}" aria-label="월" style="max-width:170px"></div>
  <p class="msg" style="margin:0 0 12px">평일은 <b>직원마다 등록된 출근 시각 전이나 퇴근 시각 후</b>(유연근무 요일은 그 요일 시각), 토·일·공휴일 근무가 초과근무예요. 명령서는 <b>날짜·팀마다</b> 만들어져 협조(인사) → 팀장 → 사무국장 → 원장 순으로 결재하고, 근무한 날부터 원장이 명령서 맨 아래 <b>시간외 근무 확인</b>에도 서명해요. 운행일지에서 <b>초과근무명령서 작성</b>을 체크하면 운전자·동승자 것이 자동으로 들어와요.</p>
  <div class="row" style="flex-wrap:wrap">${OT_TEAMS.map(tm=>{const n=all.filter(o=>teamN(otTeam(o))===tm).length;return `<button class="grow" data-otpm="${esc(tm)}" ${n?'':'disabled'}>${esc(tm)} ${+m}월 ${isPC()?'인쇄':'보기'} (${n})</button>`}).join('')}<button class="grow pri" data-otpm="*" ${all.length?'':'disabled'}>${+m}월 모든 팀 ${isPC()?'인쇄':'보기'}</button></div>
  <h2 class="sec">${y}년 ${+m}월 초과근무명령서 ${keys.length}장 · ${rows.length}건 · ${hm(rows.reduce((s,o)=>s+otMin(o),0))}</h2>
  <div class="list">${keys.length?keys.map(dayCard).join(''):'<p class="empty">기록이 없어요. 아래 + 초과근무로 적어 주세요.</p>'}</div>`;
  wsWire();
  $('#ow').onchange=e=>{otWho=e.target.value;render()};$('#oym').onchange=e=>{if(e.target.value){otYM=e.target.value;render()}};
  view.querySelectorAll('.otc').forEach(c=>c.onclick=e=>{if(e.target.closest('button,a,[data-k],.sigs'))return;if(c.dataset.otone)openForm('ot',c.dataset.otone)});
  view.querySelectorAll('[data-otmx]').forEach(b=>b.onclick=e=>{e.stopPropagation();otmForm(b.dataset.otmx)});
  view.querySelectorAll('[data-otpd]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.otpd;printOt([[k.slice(0,10),k.slice(11)]])});
  view.querySelectorAll('[data-otpm]').forEach(b=>b.onclick=e=>{e.stopPropagation();const tm=b.dataset.otpm;
    const ks=[...new Set(all.filter(o=>tm==='*'||teamN(otTeam(o))===tm).map(o=>o.d+'_'+otTeam(o)))].sort();printOt(ks.map(k=>[k.slice(0,10),k.slice(11)]))});
}

async function otmReset(list){busy(true,'결재 취소 중…');
  try{for(const m of list){const r=await rpc('api_unsign',{p_token:TOKEN,p_kind:'otm',p_id:m.id,p_slot:null});if(r&&r.error)throw new Error(r.error)}}finally{busy(false)}}
/* 날짜·팀 명령서 결재 수정 (서명 취소) */
function otmForm(id){
  const M=D.otms.find(m=>m.id===id);if(!M||!anySigned(M)){close();render();return}
  open();
  sh.innerHTML=`<h2>초과근무명령서 결재 수정</h2><p class="sub">${md(M.d)}(${wd(M.d)}) · ${esc(M.team)} · ${+M.n||0}건 ${hm(+M.mins||0)}</p><form class="f" id="F">
  ${unsignHtml('otm',M)}
  <p class="msg">서명을 취소하면 그 칸부터 다시 결재해요. 기록 내용을 고치려면 명령서의 직원 줄을 눌러 고친 뒤 저장하세요. 저장하면 이 날 명령서 서명이 모두 취소돼요.</p>
  <div class="act"><button type="button" id="cx" class="pri">닫기</button></div></form>`;
  $('#cx').onclick=close;
  wireUnsign($('#F'),'otm',M,()=>{render();otmForm(id)});
}

function otForm(id){
  const o0=D.ots.find(o=>o.id===id),e=!!o0;
  const o=o0?JSON.parse(JSON.stringify(o0)):{who:otWho||D.me.name,d:today(),t1:whOf(otWho||D.me.name,today()).b,t2:'20:00',work:'',due:'',c1:'',c2:''};
  const M0=e?otdOf(otTeam(o0),o0.d):null,lk=e&&anySigned(M0);
  sh.innerHTML=`<h2>${e?'초과근무 수정':'초과근무 기록'}</h2><p class="sub">날짜·팀별 명령서로 묶여 협조(인사) → 팀장 → 사무국장 → 원장 결재</p><form class="f" id="F">
  <label>성명<select name="who" required>${staffOpt(o.who)}</select></label>
  <label>날짜<input type="date" name="d" value="${esc(o.d)}" required></label>
  <div class="two"><label>명령 시작<input type="time" name="t1" value="${esc(o.t1)}" required></label><label>명령 종료<input type="time" name="t2" value="${esc(o.t2)}" required></label></div>
  <p class="msg" style="margin:0">저녁 휴게 등으로 늦게 시작했으면 <b>실제 시작 시각</b>으로 고쳐 주세요. 적은 시각부터 계산해요.</p>
  <div class="msg" id="oth"></div>
  <label>해야 할 일 (구체적으로)<input name="work" value="${esc(o.work)}" maxlength="80" required placeholder="예) 기증 물품 정리, 행사 준비"></label>
  <label>처리시한<input type="date" name="due" value="${esc(o.due)}"></label>
  <fieldset><legend>변경된 시간 (실제로 다르게 일했을 때만)</legend><div class="two"><label>시작<input type="time" name="c1" value="${esc(o.c1)}"></label><label>종료<input type="time" name="c2" value="${esc(o.c2)}"></label></div></fieldset>
  ${o.trip?`<p class="msg">차량운행일지와 연동된 기록이에요.${D.works.some(w=>w.trip===o.trip&&w.who===o.who)?' 근무상황부에도 같은 운행이 ‘출장’으로 있어요.':''}</p>`:''}
  ${lk?`${unsignHtml('otm',M0)}<p class="msg warn">이 날 ${esc(M0.team)} 초과근무명령서에 결재 서명이 있어요. 고치거나 지우면 <b>이 날 명령서 서명이 모두 취소</b>되고 처음부터 다시 결재해요.</p>`:''}
  ${actions(e)}</form>`;
  const f=$('#F');
  if(lk)wireUnsign(f,'otm',M0,()=>openForm('ot',o.id));
  /* 새 기록: 시작 시각을 손대지 않았으면 고른 직원의 퇴근 시각으로 맞춤 */
  let t1Touched=e;f.t1.addEventListener('input',()=>{t1Touched=true});
  const reT1=()=>{if(!t1Touched&&f.who.value&&f.d.value)f.t1.value=whOf(f.who.value,f.d.value).b;upd()};
  f.who.addEventListener('change',reT1);f.d.addEventListener('change',reT1);
  const upd=()=>{const d=f.d.value,a=f.t1.value,b=f.t2.value,h=$('#oth'),who=f.who.value,W=whOf(who,d);
    if(!d||!a||!b){h.className='msg';h.textContent='';return false}
    if(b<=a){h.className='msg bad';h.textContent='종료가 시작보다 늦어야 해요.';return false}
    if(isHoliday(d)){const hs=otSegs(d,a,b)[0];if(!hs){h.className='msg bad';h.textContent='휴일 근무는 30분 이상이어야 해요.';return false}h.className=hs[0]===a&&hs[1]===b?'msg ok':'msg warn';h.textContent=`휴일 근무 · ${hs[0]}~${hs[1]} (${hm(mins(hs[0],hs[1]))})${hs[0]===a&&hs[1]===b?'':'로 저장돼요 (시작 30분·끝 10분 단위)'}`;return true}
    const sg=otSegs(d,a,b,who);if(!sg.length){h.className='msg bad';h.textContent=`${who?who+'님의 ':''}이 날 근무시간은 ${W.a}~${W.b}${W.fx?'(유연근무)':''}이에요. ${W.a} 전(30분 단위)이나 ${W.b} 후(10분 단위) 30분 이상만 초과근무예요.`;return false}
    const t=sg.reduce((s,[x,y])=>s+mins(x,y),0);h.className=t===mins(a,b)?'msg ok':'msg warn';
    h.textContent=`근무시간 ${W.a}~${W.b}${W.fx?'(유연근무)':''} · `+(t===mins(a,b)?`평일 초과근무 · ${hm(t)}`:`규칙(근무 전 30분 단위·근무 후 10분 단위, 30분 이상)에 맞춰 ${sg.map(x=>x[0]+'~'+x[1]).join(', ')} (${hm(t)})로 저장돼요.`);return true};
  f.oninput=upd;upd();
  wire(async()=>{if(lk){if(!confirm(`이 기록을 지우면 ${md(o0.d)} ${M0.team} 초과근무명령서의 결재 서명이 모두 취소돼요. 지울까요?`))throw new Error('삭제를 멈췄어요');await otmReset([M0])}
    await delRow('ot',o.id);await load(true)});
  f.onsubmit=async ev=>{ev.preventDefault();if(!upd()){toast('시간을 확인해 주세요');return}
    const who=val(f,'who');const r=Object.assign(o,{id:o.id||uid(),who,team:staff(who).d,d:val(f,'d'),t1:val(f,'t1'),t2:val(f,'t2'),cls:isHoliday(val(f,'d'))?'휴일':'평일',work:val(f,'work'),due:val(f,'due'),c1:val(f,'c1'),c2:val(f,'c2')});
    r.team=teamN(r.team);
    const hit=[...new Set([M0,otdOf(r.team,r.d)])].filter(anySigned);
    if(hit.length){if(!confirm(`저장하면 ${hit.map(m=>md(m.d)+' '+m.team).join(', ')} 초과근무명령서의 결재 서명이 모두 취소되고 처음부터 다시 결재해요. 저장할까요?`))return;
      try{await otmReset(hit)}catch(er){toast(er.message);return}}const rows=[r];{const sg=otSegs(r.d,r.t1,r.t2,r.who);if(sg.length){r.t1=sg[0][0];r.t2=sg[0][1];r.seg=sg[0][2];if(sg[1])rows.push(Object.assign({},r,{id:uid(),t1:sg[1][0],t2:sg[1][1],seg:sg[1][2],c1:'',c2:''}))}}
    rows.forEach(x=>{if(x.c1&&x.c2){const cs=otSegs(x.d,x.c1,x.c2,x.who),c=cs.find(y=>y[2]===x.seg)||cs[0];if(c){x.c1=c[0];x.c2=c[1]}}});
    try{await saveRows(rows.map(x=>({kind:'ot',row:x})));otYM=r.d.slice(0,7);await load(true);close();render();toast('저장했어요. 그 날 명령서로 결재가 올라가요')}catch(er){toast(er.message)}};
}

/* 인쇄: [날짜, 팀] 목록 → 날짜·팀마다 A4 한 장 '초과근무명령 및 확인서'
   팀 직원 이름이 직급 순으로 미리 적혀 있고, 위 8줄은 출근 시각 전, 아래 8줄은 그 밖(퇴근 후·휴일). 8줄이 넘으면 기록 없는 사람부터 뺌 */
const OT_RK=['원장','국장','팀장','과장','대리','매니저','담당','선임','직원'];
const rkOf=a=>a.p==='시설장'?'원장':a.p==='사무국장'?'국장':a.r||a.p||'담당';
const OTCSS=`<style>.pg.otf{padding:27mm 23mm 8mm;font:12px/1.3 "Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Noto Sans KR",sans-serif}
.pg.otf h3{font-size:26px;letter-spacing:.2em;margin:0 0 17px;font-weight:700}
.pg.otf table{table-layout:fixed}.pg.otf td,.pg.otf th{border:1px solid #000;background:#fff;padding:0 4px;text-align:center;vertical-align:middle}
.pg.otf .oh{display:flex;justify-content:space-between;align-items:flex-end;margin:0 0 17px}
.pg.otf .oi{width:202px}.pg.otf .oi div{border-bottom:1px solid #000;height:31px;padding:0 4px 1px;display:flex;align-items:flex-end;font-size:13px;white-space:nowrap}.pg.otf .oi b{width:61px}
.pg.otf .oa{width:348px}.pg.otf .oa th{height:25px;font-size:13px}.pg.otf .oa td{height:79px}
.pg.otf .om th{height:20px;font-size:13px}.pg.otf .om td{height:31px}.pg.otf .om .ok{font-size:13px}
.pg.otf .om tr.od1 td{border-top:3px double #000}
.pg.otf .oh2{display:flex;justify-content:space-between;line-height:15px;font-size:11.5px;padding:0 3px 0 5px}
.pg.otf .om td.ow{text-align:left;font-size:12px}.pg.otf .om td.ow.s{font-size:10px;line-height:1.2;word-break:break-all}.pg.otf .om td.ow.xs{font-size:8.5px;line-height:1.15;word-break:break-all}
.pg.otf .on{border:1px solid #000;border-top:3px double #000;margin-top:-1px;padding:18px 6px;font-size:11.5px;line-height:14px}
.pg.otf .oc{width:236px;margin:21px 0 0 auto}.pg.otf .oc th{height:32px;font-size:13px}.pg.otf .oc td{height:73px;font-size:13px}
.pg.otf .psig{max-width:70px;max-height:56px}.pg.otf .pnm{font-size:12px}</style>`;
/* 휴일 근무에 휴게 60분이 있으면 양식처럼 오전(~13:00)·오후(14:00~)로 나눠 적음 */
function otPrintRows(d,tm){
  const L=D.ots.filter(o=>o.d===d&&otTeam(o)===tm).sort((a,b)=>(a.t1+a.who).localeCompare(b.t1+b.who)),up={},dn={},put=(g,o)=>(g[o.who]=g[o.who]||[]).push(o);
  L.forEach(o=>{if(isHoliday(d)){if(+o.brk===60&&!o.c1&&!o.c2&&o.t1<'13:00'&&o.t2>'14:00'){put(up,{...o,t2:'13:00',brk:0});put(dn,{...o,t1:'14:00',brk:0})}else put(dn,o)}else put(segOf(o)==='am'?up:dn,o)});
  const has=n=>!!(up[n]||dn[n]);
  const P=D.accounts.filter(a=>has(a.n)||(teamN(a.d)===tm&&a.p!=='시설장'));L.forEach(o=>{if(!P.some(a=>a.n===o.who))P.push(staff(o.who))});
  const ix=a=>{const i=OT_RK.indexOf(rkOf(a));return i<0?OT_RK.length:i};
  let R=P.map((a,i)=>({a,i})).sort((x,y)=>ix(x.a)-ix(y.a)||x.i-y.i).flatMap(({a})=>{const u=up[a.n]||[],w=dn[a.n]||[];return Array.from({length:Math.max(1,u.length,w.length)},(_,k)=>({rk:rkOf(a),n:a.n,up:u[k],dn:w[k]}))});
  for(let i=R.length-1;i>=0&&R.length>8;i--)if(!R[i].up&&!R[i].dn)R.splice(i,1);
  while(!R.length||R.length%8)R.push({rk:'담당',n:''});
  return R}
function printOt(list){
  const tc=(a,b)=>`<td><div class="oh2"><span>${esc(a||'')}</span><span>부터</span></div><div class="oh2"><span>${esc(b||'')}</span><span>까지</span></div></td>`;
  const blk=(R,k)=>R.map((r,i)=>{const o=r[k],w=o?(o.work||'')+(+o.brk?` (휴게 ${+o.brk}분 제외)`:''):'',ch=o&&(o.c1||o.c2);
    return `<tr class="${k==='dn'?'od'+(i?'':' od1'):'ou'}"><td class="ok">${esc(r.rk)}</td><td class="ok">${esc(r.n)}</td>${tc(o&&o.t1,o&&o.t2)}<td class="ow${w.length>50?' xs':w.length>38?' s':''}">${esc(w)}</td><td class="ok">${o&&o.due?md(o.due):''}</td>${tc(ch&&(o.c1||o.t1),ch&&(o.c2||o.t2))}</tr>`}).join('');
  const html=OTCSS+list.map(([d,tm])=>{const all=otPrintRows(d,tm),M=otdOf(tm,d),g=s=>M?psigS('m',M,s):'',np=all.length/8;
    return Array.from({length:np},(_,k)=>all.slice(k*8,k*8+8)).map((R,k)=>`<div class="pg otf"><h3>초과근무명령 및 확인서</h3>
  <div class="oh"><div class="oi"><div><b>시설명 :</b>굿윌스토어 송파점</div><div><b>부서 :</b>${esc(tm)}</div><div><b>날짜 :</b>${d.slice(0,4)}년 ${+d.slice(5,7)}월 ${+d.slice(8,10)}일 (${wd(d)})</div></div>
  <table class="oa"><colgroup><col style="width:33px"><col><col><col><col></colgroup><tr><th rowspan="2">결<br><br>재</th><th>담 당</th><th>팀 장</th><th>국 장</th><th>원 장</th></tr><tr>${['hr','tl','dir','ceo'].map(s=>`<td data-s="${s}">${g(s)}</td>`).join('')}</tr></table></div>
  <table class="om"><colgroup><col style="width:61px"><col style="width:59px"><col style="width:81px"><col><col style="width:78px"><col style="width:81px"></colgroup>
  <tr><th rowspan="2">직급</th><th rowspan="2">성명</th><th colspan="4">초과근무 명령사항</th></tr><tr><th>근무시간</th><th>해야 할 일<span style="color:#e00">(구체적으로)</span></th><th>처리시한</th><th>변경된시간</th></tr>
  ${blk(R,'up')}${blk(R,'dn')}</table>
  <div class="on">※ 연번은 초과근무명령대장의 연번과 일치하게 기재, 구분란은 시간외, 야간, 휴일로 기재<br>※ 결재권자는 반드시 자필서명에 의하여 결재<br>※ 명령받은 시간과 실제 근무한 시간이 상이한 경우에는 실제 근무시간을 ‘변경시간’란에 기재</div>
  <table class="oc"><tr><th rowspan="2">시간외<br>근무 확인</th><th>확인일자</th><th>원장</th></tr><tr><td data-s="cfd">${+d.slice(0,4)}.<br>${+d.slice(5,7)}. ${+d.slice(8,10)}.</td><td data-s="cf">${g('cf')}</td></tr></table>${np>1?`<div style="font-size:11px;margin-top:-14px">${k+1} / ${np}쪽</div>`:''}</div>`).join('')}).join('');
  const one=list.length===1;showPrint(one?`${list[0][1]} ${md(list[0][0])} 초과근무명령서`:`초과근무명령서 ${list.length}장`,html,false);
}

/* ===== 결재 푸시 알림 ===== */
const VAPID='BEWultCDmqaSx6Hzlh3fRMXvgEkdkiIuIJHX2LwU_1zkF98Vx2l80cfv8rWAdKT0M9wcryxuHwZea3X8qVUTdVI';
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function b64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function pushSub(){if(!pushOK())return null;const r=await navigator.serviceWorker.ready;return r.pushManager.getSubscription()}
async function pushOn(){
  if(!pushOK())throw new Error(isIOS&&!standalone()?'아이폰은 사파리 공유 버튼 → 홈 화면에 추가 후, 홈 화면의 굿윌 로드북 아이콘으로 열어서 켜 주세요.':'이 브라우저는 알림을 지원하지 않아요. 크롬이나 삼성 인터넷으로 열어 주세요.');
  const p=await Notification.requestPermission();
  if(p!=='granted')throw new Error('알림이 허용되지 않았어요. 휴대폰 설정에서 이 앱의 알림을 켜 주세요.');
  const r=await navigator.serviceWorker.ready;let sub=await r.pushManager.getSubscription();
  if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
  await rpc('api_push_subscribe',{p_token:TOKEN,p_sub:sub.toJSON(),p_ua:navigator.userAgent});store.set('gw_push','1')}
async function pushOff(){try{const sub=await pushSub();if(sub){try{await rpc('api_push_unsubscribe',{p_token:TOKEN,p_endpoint:sub.endpoint})}catch(e){}await sub.unsubscribe()}}catch(e){}store.set('gw_push',null)}
async function pushUI(){const st=$('#pst'),bn=$('#pn'),bt=$('#pt');if(!st)return;
  let on=false;try{on=pushOK()&&Notification.permission==='granted'&&!!(await pushSub())}catch(e){}
  st.textContent=on?'이 기기로 결재 알림을 받고 있어요.':!pushOK()?(isIOS&&!standalone()?'아이폰은 홈 화면에 추가한 앱으로 열었을 때만 알림을 켤 수 있어요. (사파리 공유 버튼 → 홈 화면에 추가)':'이 브라우저는 알림을 지원하지 않아요. 크롬이나 삼성 인터넷으로 열어 주세요.'):Notification.permission==='denied'?'알림이 차단돼 있어요. 휴대폰 설정 → 알림에서 굿윌 로드북(또는 브라우저)을 허용해 주세요.':'결재할 문서가 생기면 휴대폰으로 알려 드려요.';
  bn.textContent=on?'알림 끄기':'알림 켜기';bn.className=on?'':'pri';bt.hidden=!on;
  bn.onclick=async()=>{bn.disabled=true;try{if(on){await pushOff();toast('알림을 껐어요.')}else{await pushOn();toast('알림을 켰어요.')}}catch(e){toast(e.message)}bn.disabled=false;pushUI()};
  bt.onclick=async()=>{try{await rpc('api_push_test',{p_token:TOKEN});toast('시험 알림을 보냈어요. 몇 초 안에 도착해요.')}catch(e){toast(e.message)}}}
/* 홈 화면 아이콘 숫자 = 내 결재 대기 건수 (지원하는 기기에서만) */
function setBadge(n){postParent(n);try{if(n>0&&navigator.setAppBadge)navigator.setAppBadge(n).catch(()=>{});else if(navigator.clearAppBadge)navigator.clearAppBadge().catch(()=>{})}catch(e){}}
let pushSynced=false;
function pushSync(){if(pushSynced||!TOKEN)return;pushSynced=true;
  pushSub().then(sub=>{if(sub&&Notification.permission==='granted')return rpc('api_push_subscribe',{p_token:TOKEN,p_sub:sub.toJSON(),p_ua:navigator.userAgent})
    if(!store.get('gw_push_hint')&&pushOK()&&D&&D.me&&['팀장','사무국장','시설장'].includes(D.me.level)){store.set('gw_push_hint','1');setTimeout(()=>toast('내 정보에서 결재 알림을 켤 수 있어요.'),1500)}}).catch(()=>{})}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='open-ap'){tab='ap';if(D)render();refresh()}else if(e.data==='refresh')refresh()});
if(location.hash==='#ap'){tab='ap';history.replaceState(null,'',location.pathname+location.search)}

/* ===== 결재 ===== */
/* cf = 초과근무명령서 맨 아래 '시간외 근무 확인' 원장 서명. 근무한 날부터 서명할 수 있음 */
const cfWait=(r,s)=>s==='cf'&&(r.d||'')>today();
const owner=(r,slot)=>slot==='cf'?(D.owners.ceo||''):slot==='stf'?(r.who||''):slot==='tl'?(D.owners.tl[r.team||staff(r.who).d]||''):(D.owners[slot]||'');
/* 원장(시설장) 본인 문서는 다른 결재자 없이 원장 서명만. 초과근무명령서는 그 날 명단이 원장 한 사람일 때만 */
const soloCeo=(k,r)=>{const c=D&&D.owners&&D.owners.ceo;if(!c||!r)return false;if(k!=='m')return r.who===c;const L=D.ots.filter(o=>(r.ids||[]).includes(o.id));return L.length>0&&L.every(o=>o.who===c)};
const psigS=(k,r,s)=>signed(r.sig[s])||slotsOf(k,r).includes(s)?psig(r.sig[s]):'<span style="color:#888">─</span>';
const slotsOf=(k,r)=>k==='m'?(soloCeo(k,r)?['ceo','cf']:['hr','tl','dir','ceo','cf']):soloCeo(k,r)?['ceo']:k==='w'?['tl','dir','ceo']:k==='r'?['stf','tl','dir','ceo']:['hr','tl','dir','ceo'];
const signed=g=>g&&typeof g==='object'&&g.n;
/* 결재 순서 지키기: 앞 칸을 아직 서명하지 않은 다른 사람이 있으면 내 차례가 아님.
   담당자가 없는 칸은 건너뛰고, 앞 칸도 내 것이면(원장 결재와 근무확인) 한꺼번에 서명할 수 있음 */
const blocked=(k,r,s)=>{const L=slotsOf(k,r),me=owner(r,s);return L.slice(0,Math.max(0,L.indexOf(s))).some(x=>{const o=owner(r,x);return !signed((r.sig||{})[x])&&!!o&&o!==me})};
function pending(all){const out=[];D.works.forEach(w=>slotsOf('w',w).forEach(s=>{if(!signed(w.sig[s])&&(all||!blocked('w',w,s)))out.push({k:'w',r:w,s,o:owner(w,s)})}));D.orders.forEach(o=>slotsOf('o',o).forEach(s=>{if(!signed(o.sig[s])&&(all||!blocked('o',o,s)))out.push({k:'o',r:o,s,o:owner(o,s)})}));D.reports.forEach(rp=>slotsOf('r',rp).forEach(s=>{if(!signed(rp.sig[s])&&(all||!blocked('r',rp,s)))out.push({k:'r',r:rp,s,o:owner(rp,s)})}));D.otms.forEach(m=>slotsOf('m',m).forEach(s=>{if(!signed(m.sig[s])&&!cfWait(m,s)&&(all||!blocked('m',m,s)))out.push({k:'m',r:m,s,o:owner(m,s)})}));return out}
function sigBoxes(r,k){return `<div class="sigs">${slotsOf(k,r).map(s=>{const g=r.sig[s],ow=owner(r,s);
  if(signed(g))return `<div class="sb done">${SLOT[s]}${g.img&&D.sigs[g.img]?`<img alt="${esc(g.n)} 서명" src="${esc(D.sigs[g.img])}">`:`<span class="nm">${esc(g.n)}</span>`}</div>`;
  if(cfWait(r,s))return `<div class="sb">${SLOT[s]}<span class="nm">${esc(ow||'미지정')}<br>${md(r.d)}부터</span></div>`;
  if(blocked(k,r,s))return `<div class="sb" style="opacity:.55">${SLOT[s]}<span class="nm">${esc(ow||'미지정')}<br>앞 결재 대기</span></div>`;
  if(ow&&ow===D.me.name)return `<div class="sb mine" data-go="${k}|${r.id}|${s}">${SLOT[s]}<span class="nm">서명하기</span></div>`;
  return `<div class="sb">${SLOT[s]}<span class="nm">${esc(ow||'미지정')}<br>대기</span></div>`}).join('')}</div>`}

/* ===== 화면 ===== */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b||!D)return;tab=b.dataset.t;apOnly=null;render();scrollTo(0,0)};
$('#fab').onclick=()=>D&&openForm({trip:'trip',work:wSub==='ot'?'ot':'work',ord:'ord',bd:'post'}[tab]);
view.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.stopPropagation();apOnly=g.dataset.go;tab='ap';render();scrollTo(0,0);return}
  if(e.target.closest('a,[data-eo],[data-po],[data-pdf]'))return;const c=e.target.closest('[data-k]');if(c)openForm(c.dataset.k,c.dataset.id)});

function render(){if(!D)return;chain();if(tab!=='ap')document.documentElement.classList.remove('apwide');
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===tab));
  const mine=pending().filter(p=>p.o===D.me.name).length;const b=$('#apb');b.hidden=!mine;b.textContent=mine;setBadge(mine);
  $('#sub').textContent={trip:'차량운행일지',work:wSub==='ot'?'초과근무':'근무상황부',ord:'출장명령서',bd:'게시판',ap:'결재함'}[tab];$('#subt').textContent=lastAt?lastAt+' 기준':'';
  
  const fab=$('#fab');fab.hidden=tab==='ap';fab.textContent={trip:'+ 운행 기록',work:wSub==='ot'?'+ 초과근무':'+ 근무상황',ord:'+ 출장명령서',bd:'+ 글쓰기'}[tab]||'';
  ({trip:rTrip,work:()=>wSub==='ot'?rOt():rWork(),ord:rOrd,bd:rBoard,ap:rAp})[tab]();
}

function rTrip(){
  const rows=D.trips.filter(t=>!fV||t.v===fV).sort((a,b)=>dt(b).localeCompare(dt(a))||(+b.odo||0)-(+a.odo||0));
  const curM=today().slice(0,7),mRows=rows.filter(t=>t.d.startsWith(curM));
  const km=mRows.reduce((s,t)=>s+(+t.dist||0),0),fuel=mRows.reduce((s,t)=>s+(+t.ft||0),0);
  let top='';
  if(fV){const v=VV(fV),st=['oil','insp','wash'].map(k=>[k,mstat(v,k)]);
    top=`<button class="vbox" id="vinfo"><div class="h"><b>${esc(v.nm)}</b><span>${esc(v.id)}</span></div><div class="odo">${won(curOdo(v.id))}<small>km 누적</small></div><div class="pills">${st.map(([k,s])=>`<span class="pill ${s.lvl}">${MK.find(m=>m[0]===k)[1]} ${s.txt}</span>`).join('')}</div><span class="more">차량 정보 보고서 보기 ›</span></button>`}
  else{const al=[];D.vehicles.forEach(v=>['oil','tire','brake','atf','insp'].forEach(k=>{const s=mstat(v,k);if(s.lvl==='bad'||s.lvl==='warn')al.push({v,k,s})}));
    top=al.length?`<div class="alerts"><h3>정비 알림 ${al.length}건</h3>${al.map(a=>`<button data-vv="${esc(a.v.id)}"><span>${esc(a.v.nm)} · ${MK.find(m=>m[0]===a.k)[1]}</span><span class="pill ${a.s.lvl}">${a.s.txt}</span></button>`).join('')}</div>`:''}
  const notes=D.posts.filter(p=>p.is_notice);
  let prevYm='';
  const cards=rows.slice(0,tripLim).map(t=>{
    const ym=(t.d||'').slice(0,7);let div='';
    if(ym&&ym!==prevYm){prevYm=ym;const[yy,mm]=ym.split('-');div=`<div class="mdiv">${yy}년 ${+mm}월</div>`}
    return `${div}<button class="card" data-k="trip" data-id="${esc(t.id)}"><div class="dt"><b>${md(t.d)}</b><small>${wd(t.d)}</small></div><div><div class="t1">${esc(t.dest)} · ${esc(t.purp)}</div><div class="t2">${fV?'':esc(VV(t.v).nm)+' · '}${esc(t.drv)}${t.pax.length?' 외 '+t.pax.length+'명':''}${t.t1?' · '+esc(t.t1)+'–'+esc(t.t2):''}</div><div class="tags">${t.bad?'<span class="tag bad">누적거리 확인 필요</span>':''}${t.ph_url?'<span class="tag g">계기판 사진</span>':''}${t.ft?`<span class="tag g">주유 ${won(t.ft)}원</span>`:''}${t.mt?`<span class="tag g">${esc(t.mt)}</span>`:''}${t.work.length?'<span class="tag">근무상황부</span>':''}${t.ord?'<span class="tag">출장명령서</span>':''}${t.drv_sig?'<span class="tag g">작성자 서명</span>':''}</div></div><div class="km"><b>${t.bad?'?':won(t.dist)}</b><small>km</small><span>${won(t.odo)}</span></div></button>`;
  }).join('');
  view.innerHTML=`${notes.length?`<div class="notice"><h3>공지사항</h3>${notes.slice(0,3).map(p=>`<button data-post="${p.id}">${esc(p.title)}<small>${esc(p.author)} · ${esc(String(p.created_at).slice(5,10).replace('-','/'))} · ${esc(String(p.body).replace(/\s+/g,' ').slice(0,60))}</small></button>`).join('')}${notes.length>3?`<button data-gobd="1"><small>공지 ${notes.length-3}개 더 보기 ›</small></button>`:''}</div>`:''}<div class="chips" id="vc"><button aria-pressed="${!fV}" data-v="">전체</button>${D.vehicles.map(v=>`<button aria-pressed="${fV===v.id}" data-v="${esc(v.id)}">${esc(v.nm)}<small>${esc(v.id)}</small></button>`).join('')}</div>
  ${top}
  <div class="row"><input type="month" id="fm" value="${fM}" aria-label="보고서 월" class="grow"><button id="rep">월간 보고서${isPC()?' 인쇄':''}</button></div>
  <p class="sum"><span>이번 달 <b>${mRows.length}</b>건</span><span><b>${won(km)}</b>km</span><span><b>${won(fuel)}</b>원 주유</span><span>전체 <b>${rows.length}</b>건</span></p>
  <div class="list">${rows.length?cards:'<p class="empty">운행 기록이 없어요.</p>'}${rows.length>tripLim?`<button id="tmore" style="width:100%">이전 기록 더 보기 (${rows.length-tripLim}건 남음)</button>`:''}</div>`;
  $('#vc').onclick=e=>{const b=e.target.closest('button');if(b){fV=b.dataset.v;tripLim=10;render()}};
  view.querySelectorAll('[data-post]').forEach(b=>b.onclick=e=>{e.stopPropagation();openForm('view',b.dataset.post)});
  view.querySelectorAll('[data-gobd]').forEach(b=>b.onclick=()=>{tab='bd';render();scrollTo(0,0)});
  view.querySelectorAll('[data-vv]').forEach(b=>b.onclick=()=>{fV=b.dataset.vv;tripLim=10;render()});
  $('#fm').onchange=e=>{fM=e.target.value};$('#rep').onclick=printMonthly;
  const tm=$('#tmore');if(tm)tm.onclick=()=>{tripLim+=10;render()};
  const vi=$('#vinfo');if(vi)vi.onclick=()=>printVehicle(VV(fV));
}

function rWork(){
  const rows=D.works.filter(w=>(!wWho||w.who===wWho)&&(w.d1||'').startsWith(wY)).sort((a,b)=>(b.d1+b.t1).localeCompare(a.d1+a.t1));
  view.innerHTML=wsSeg()+`<div class="row"><select id="ww" class="grow" aria-label="직원"><option value="">전체 직원</option>${D.accounts.map(s=>`<option ${s.n===wWho?'selected':''}>${esc(s.n)}</option>`).join('')}</select><select id="wy" aria-label="연도">${[2025,2026,2027,2028].map(y=>`<option ${String(y)===wY?'selected':''}>${y}</option>`).join('')}</select><button id="wp">${isPC()?'연간 인쇄':'연간 보기'}</button></div>
  <div class="list">${rows.length?rows.slice(0,workLim).map(w=>`<div class="card nod" data-k="work" data-id="${esc(w.id)}" role="button" tabindex="0"><div><div class="t1">${esc(w.who)} · ${esc(w.kind)} <span class="tag g">${dur(w.d1,w.t1,w.d2,w.t2)}</span></div><div class="t2">${md(w.d1)}(${wd(w.d1)}) ${esc(w.t1)} – ${w.d2!==w.d1?md(w.d2)+' ':''}${esc(w.t2)} · ${esc(staff(w.who).d)}</div><div style="margin-top:4px">${esc(w.why)}</div><div class="tags">${w.trip?'<span class="tag">차량운행</span>':''}${w.ord?'<span class="tag">출장명령서</span>':''}${w.trip&&D.ots.some(o=>o.trip===w.trip&&o.who===w.who)?'<span class="tag">초과근무</span>':''}</div>${sigBoxes(w,'w')}</div></div>`).join(''):'<p class="empty">기록이 없어요.</p>'}${rows.length>workLim?`<button id="wmore" style="width:100%">이전 기록 더 보기 (${rows.length-workLim}건 남음)</button>`:''}</div>`;
  wsWire();$('#ww').onchange=e=>{wWho=e.target.value;workLim=10;render()};$('#wy').onchange=e=>{wY=e.target.value;workLim=10;render()};$('#wp').onclick=printWorkYear;
  const wm=$('#wmore');if(wm)wm.onclick=()=>{workLim+=10;render()};
}

function rOrd(){
  const rows=[...D.orders].sort((a,b)=>b.d1.localeCompare(a.d1)||b.no-a.no);
  view.innerHTML=`<div class="list">${rows.length?rows.map(o=>{const done=slotsOf('o',o).every(s=>signed(o.sig[s]));const pdf=safeUrl(o.pdf_url);
    return `<div class="card nod" data-k="ord" data-id="${esc(o.id)}" role="button" tabindex="0"><div><div class="t2">제${esc(o.d1.slice(0,4))}-${esc(o.no)}호 · ${esc(o.cat)} · ${done?'<b style="color:var(--ok)">결재 완료</b>':'결재 진행 중'}</div><div class="t1">${esc(o.dest)} · ${esc(o.purp)}</div><div class="t2">${esc(o.who)}${o.comp.length?' 외 '+o.comp.length+'명':''} · ${md(o.d1)} ${esc(o.t1)} – ${md(o.d2)} ${esc(o.t2)} · ${esc(o.tr)}</div><div class="tags">${o.trip?'<span class="tag">차량운행</span>':''}${o.work.length?'<span class="tag">근무상황부</span>':''}</div>${sigBoxes(o,'o')}
    <div class="row" style="margin:10px 0 0"><button data-eo="${esc(o.id)}">수정</button><button class="grow" data-po="${esc(o.id)}">${isPC()?'인쇄':'미리보기'}</button>${pdf?`<a class="grow" href="${esc(pdf)}" target="_blank" rel="noopener" style="display:grid;place-items:center;min-height:48px;border:1px solid var(--line);border-radius:12px;font-weight:600;color:var(--blue);text-decoration:none">명령서 파일 보기</a>`:`<button class="grow" data-pdf="${esc(o.id)}">명령서 파일 만들기</button>`}</div></div></div>`}).join(''):'<p class="empty">출장명령서가 없어요.</p>'}</div>`;
  view.querySelectorAll('[data-eo]').forEach(b=>b.onclick=e=>{e.stopPropagation();openForm('ord',b.dataset.eo)});
  view.querySelectorAll('[data-po]').forEach(b=>b.onclick=e=>{e.stopPropagation();printOrder(D.orders.find(o=>o.id===b.dataset.po))});
  view.querySelectorAll('[data-pdf]').forEach(b=>b.onclick=async e=>{e.stopPropagation();busy(true,'명령서 파일 만드는 중…');try{const url=await gs('makeOrderPdf',TOKEN,b.dataset.pdf);const o=D.orders.find(x=>x.id===b.dataset.pdf);if(o)o.pdf_url=url;render();toast('드라이브 폴더에 저장했어요')}catch(er){toast(er.message||String(er))}finally{busy(false)}});
}

function rBoard(){
  const ps=D.posts;
  view.innerHTML=`<div class="list">${ps.length?ps.map(p=>`<button class="card nod" data-post="${p.id}"><div><div class="tags" style="margin:0 0 4px">${p.is_notice?'<span class="tag bad">공지</span>':''}</div><div class="t1">${esc(p.title)}</div><div class="t2">${esc(p.author)} · ${esc(String(p.created_at).slice(0,10).replace(/-/g,'. '))}</div><div class="t2" style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(String(p.body).replace(/\s+/g,' ').slice(0,80))}</div></div></button>`).join(''):'<p class="empty">아직 글이 없어요.</p>'}</div>`;
  view.querySelectorAll('[data-post]').forEach(b=>b.onclick=()=>openForm('view',b.dataset.post));
}
function postView(id){const p=D.posts.find(x=>String(x.id)===String(id));if(!p){close();return}
  sh.innerHTML=`<div class="post"><div class="tags" style="margin:0 0 6px">${p.is_notice?'<span class="tag bad">공지</span>':''}</div><h2>${esc(p.title)}</h2><p class="sub">${esc(p.author)} · ${esc(String(p.created_at).slice(0,16).replace('T',' '))}${p.updated_at&&p.updated_at!==p.created_at?' (수정됨)':''}</p><div class="body">${esc(p.body)}</div></div>
  <div class="act"><button type="button" id="cx">닫기</button>${p.mine?'<button type="button" class="del" id="del">삭제</button><button type="button" class="pri" id="ed">고치기</button>':''}</div>`;
  $('#cx').onclick=close;if(p.mine){$('#ed').onclick=()=>postForm(p.id);const d=$('#del');d.onclick=async()=>{if(!d.dataset.sure){d.dataset.sure=1;d.textContent='한 번 더 누르면 삭제';return}
    busy(true,'삭제 중…');try{await rpc('api_post_delete',{p_token:TOKEN,p_id:p.id});D.posts=D.posts.filter(x=>x.id!==p.id);close();render();toast('삭제했어요')}catch(e){toast(e.message)}finally{busy(false)}}}}
function postForm(id){const p=id?D.posts.find(x=>String(x.id)===String(id)):{title:'',body:'',is_notice:false};
  sh.innerHTML=`<h2>${id?'글 고치기':'글쓰기'}</h2><p class="sub">공지로 체크하면 운행일지 맨 위에 보여요.</p><form class="f" id="F">
  <label>제목<input name="title" value="${esc(p.title)}" required maxlength="200"></label>
  <label>내용<textarea name="body" rows="10">${esc(p.body)}</textarea></label>
  <fieldset class="link"><label><input type="checkbox" name="nt" ${p.is_notice?'checked':''}><span>공지사항으로 올리기<small>운행일지 화면 맨 위 공지란에 보여요</small></span></label></fieldset>
  ${actions(false,id?'저장':'올리기')}</form>`;
  const f=$('#F');$('#cx').onclick=close;
  f.onsubmit=async ev=>{ev.preventDefault();busy(true);try{const r=await rpc('api_post_save',{p_token:TOKEN,p_post:{id:id||'',title:val(f,'title'),body:f.body.value,is_notice:f.nt.checked}});
    D.posts=await rpc('api_posts',{p_token:TOKEN});close();render();toast(id?'고쳤어요':'올렸어요')}catch(e){toast(e.message)}finally{busy(false)}}}

/* PC(마우스, 넓은 화면): 왼쪽 목록·서명, 오른쪽 서류 */
const WIDE=matchMedia('(min-width:820px) and (hover:hover) and (pointer:fine)');
let apCur='';
WIDE.addEventListener('change',()=>{if(D&&tab==='ap')render()});
function apFit(){const b=$('#apd'),pg=b&&b.querySelector('.pg');if(!pg)return;const w=pg.classList.contains('land')?1123:794;b.style.zoom=Math.min(1.15,Math.max(.3,(b.parentElement.clientWidth-24)/w)).toFixed(3)}
addEventListener('resize',apFit);
function apShow(mine,key,k){
  const i=Math.max(0,mine.findIndex(p=>key(p)===k)),p=mine[i];if(!p)return;apCur=key(p);
  view.querySelectorAll('#apl .ap').forEach(l=>{const on=l.dataset.ap===apCur;l.classList.toggle('cur',on);if(on)l.scrollIntoView({block:'nearest'})});
  const c=capPrint(p),b=$('#apd');b.innerHTML=c?c.h:'<p class="empty">서류를 불러오지 못했어요.</p>';
  $('#apt').textContent=(c?c.t:'')+` (${i+1}/${mine.length})`;
  const box=b.parentElement;box.scrollTop=0;
  if(p.k==='w'){const tr=[...b.querySelectorAll('tr[data-w]')].find(t=>t.dataset.w===p.r.id);if(tr){const pg=tr.closest('.pg');[...b.children].forEach(x=>{if(x!==pg)x.remove()});tr.classList.add('hl')}}
  apFit();const hl=b.querySelector('.hl');if(hl){const d=hl.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom;if(d>-20)box.scrollTop=d+80}
  $('#apv0').disabled=i===0;$('#apv1').disabled=i===mine.length-1;
  $('#apv0').onclick=()=>apShow(mine,key,key(mine[i-1]));$('#apv1').onclick=()=>apShow(mine,key,key(mine[i+1]))}
/* 아미고 '내 서명' 가져오기: 아미고(부모 iframe 또는 새 창을 연 창)에 물어보고, 없으면 이 기기에 저장된 지난 서명 */
function askOfficeSig(){
  return new Promise(resolve=>{
    let done=false,timer=null,onMsg=null,name='';
    const saved=()=>{try{const s=store.get('gw_mysig_'+name);return typeof s==='string'&&s.startsWith('data:image/png;base64,')?s:''}catch(_){return ''}};
    const finish=v=>{if(done)return;done=true;if(timer)clearTimeout(timer);if(onMsg)try{removeEventListener('message',onMsg)}catch(_){}resolve(v||'')};
    try{
      name=D&&D.me&&D.me.name;
      if(!name){finish('');return}
      const target=EMBED?parent:window.opener;
      if(!target||target===window){finish(saved());return}
      const id=Date.now()+'-'+Math.random().toString(36).slice(2);
      onMsg=e=>{
        try{
          if(e.origin!==location.origin||!e.data||!e.data.gwSig)return;
          const g=e.data.gwSig;
          if(g.id!==id||g.name!==name)return;
          const png=typeof g.png==='string'&&g.png.startsWith('data:image/')?g.png:'';
          finish(png||saved());
        }catch(_){finish('')}
      };
      addEventListener('message',onMsg);
      timer=setTimeout(()=>finish(saved()),1500);
      target.postMessage({gwSigReq:{name,id}},location.origin);
    }catch(_){finish(saved())}
  });
}
function rAp(){
  const all=pending();const mine=all.filter(p=>p.o===D.me.name);
  const allAll=pending(true);const waitMine=allAll.filter(p=>p.o===D.me.name&&blocked(p.k,p.r,p.s)).length;
  const wide=WIDE.matches&&mine.length>0;document.documentElement.classList.toggle('apwide',wide);
  const cnt={};all.forEach(p=>{if(p.o)cnt[p.o]=(cnt[p.o]||0)+1});
  const key=p=>`${p.k}|${p.r.id}|${p.s}`;
  if(apOnly&&!mine.some(p=>key(p)===apOnly))apOnly=null;
  view.innerHTML=`<div class="apw"><div class="apc"><h2 class="sec">${esc(D.me.name)} 님 서명 대기 ${mine.length}건</h2>
  <div class="who">${Object.entries(cnt).map(([n,c])=>`<span>${esc(n)} <b>${c}</b>건</span>`).join('')||(allAll.length?'<span>담당자가 없는 칸만 남았어요</span>':'<span>모든 결재가 끝났어요</span>')}</div>
  <p style="margin:0 0 10px;font-size:13px;color:var(--label2);flex:none">결재는 <b>협조(인사) → 팀장 → 사무국장 → 원장</b> 순서로 돌아가요. 앞 차례가 끝나야 내 결재함에 올라와요. (초과근무명령서는 원장 결재 뒤 근무확인)</p>
  ${waitMine?`<p style="margin:0 0 10px;padding:8px 12px;border-radius:12px;background:var(--cell);border:1px solid var(--sep);font-size:13.5px;color:var(--label2);flex:none">앞 결재를 기다리는 내 건 <b style="color:var(--accent-text)">${waitMine}건</b> — 앞 차례가 끝나면 여기 올라와요.</p>`:''}
  ${mine.length?`<label class="row" style="font-size:15px;gap:10px"><input type="checkbox" id="all" style="width:22px;height:22px" ${apOnly?'':'checked'}>전체 선택${wide?'<span class="aph">줄을 누르면 서류가 보여요</span>':''}</label>
  <div class="list" id="apl">${mine.map(p=>{const r=p.r;return `<label class="ap" data-ap="${esc(key(p))}"${wide?' tabindex="0"':''}><input type="checkbox" value="${esc(key(p))}" ${!apOnly||apOnly===key(p)?'checked':''}><div><span class="tag">${p.k==='w'?'근무상황부':p.k==='r'?'월간보고서':p.k==='m'?'초과근무명령서':'출장명령서'}</span> <span class="tag g">${p.s==='cf'?'시간외 근무 확인':SLOT[p.s]+' 결재'}</span><div class="t1" style="margin-top:4px">${p.k==='m'?esc(r.team)+' · '+md(r.d)+'('+wd(r.d)+') 초과근무':esc(r.who)+' · '+(p.k==='w'?esc(r.kind):p.k==='r'?esc(r.ym)+' 차량운행 보고서':esc(r.dest))}</div><div class="t2">${p.k==='m'?`${D.ots.filter(o=>o.d===r.d&&otTeam(o)===r.team).map(o=>esc(o.who)+' '+esc(o.t1)+'~'+esc(o.t2)).join(', ')||(r.n||0)+'건'} · 총 ${hm(r.mins||0)} <button type="button" data-otp="${esc(r.id)}" style="min-height:32px;padding:0 10px;margin-left:6px">내용 보기</button>`:p.k==='r'?`운행 ${r.n||0}건 · ${won(r.km||0)}km`:`${md(r.d1)}(${wd(r.d1)}) ${esc(r.t1)}–${esc(r.t2)} · ${esc(p.k==='w'?r.why:r.purp)}`}</div></div></label>`}).join('')}</div>
  <div class="apg" style="height:16px"></div>
  <div class="padbox"><div style="font-weight:700">여기에 직접 서명하거나, 「내 서명 불러오기」를 눌러 주세요</div><canvas id="pad" aria-label="서명 칸"></canvas><div class="btns"><button id="clr">지우기</button><button id="mysig" type="button">내 서명 불러오기</button><button class="pri" id="sign" disabled>선택한 0건에 서명</button></div></div>`:'<p class="empty">서명할 건이 없어요.</p>'}</div>${wide?'<div class="apr"><div class="aprb"><b id="apt"></b><button type="button" id="apv0">◀ 이전</button><button type="button" id="apv1">다음 ▶</button></div><div class="aprv"><div id="apd"></div></div></div>':''}</div>`;
  if(!mine.length)return;
  if(wide){const ap=$('#apl');
    /* 체크칸은 서명 선택, 나머지 자리는 서류 보기 */
    ap.addEventListener('click',e=>{const l=e.target.closest('.ap');if(!l||e.target.matches('input'))return;e.preventDefault();apShow(mine,key,l.dataset.ap)});
    ap.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.ap')){e.preventDefault();apShow(mine,key,e.target.dataset.ap)}});
    apShow(mine,key,apOnly||apCur)}
  const P=sigPad($('#pad')),btn=$('#sign');
  const sel=()=>[...view.querySelectorAll('#apl input:checked')].map(i=>i.value);
  const upd=()=>{const n=sel().length;btn.textContent=`선택한 ${n}건에 서명`;btn.disabled=!n||!P.dirty()};
  view.querySelectorAll('[data-otp]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const m=D.otms.find(x=>x.id===b.dataset.otp);if(m)printOt([[m.d,m.team]])});
  P.onchange=upd;$('#apl').onchange=upd;$('#all').onchange=e=>{view.querySelectorAll('#apl input').forEach(i=>i.checked=e.target.checked);upd()};
  $('#clr').onclick=()=>{P.clear();upd()};
  const mb=$('#mysig');
  mb.onclick=async()=>{mb.disabled=true;try{const s=await askOfficeSig();if(s){await P.load(s);upd();toast('저장된 내 서명을 넣었어요. 확인하고 서명 버튼을 눌러 주세요')}else toast('저장된 서명이 없어요. 아미고 왼쪽 아래 「내 서명」에서 먼저 등록해 주세요')}catch(_){toast('내 서명을 불러오지 못했어요. 직접 서명해 주세요')}finally{mb.disabled=false}};
  btn.onclick=async()=>{const items=sel().map(v=>{const[k,id,s]=v.split('|');return{k,id,s}});const png=P.png();busy(true,'서명 저장 중…');
    try{const r=await rpc('api_sign',{p_token:TOKEN,p_items:items,p_png:png});if(r.error)throw new Error(r.error);try{store.set('gw_mysig_'+D.me.name,png)}catch(_){}apOnly=null;await load(true);toast(`${r.signed}건 서명했어요`+(r.skipped?` (${r.skipped}건은 권한이 없어 건너뜀)`:''))}catch(e){toast(e.message)}finally{busy(false)}};
  upd();
}
function sigPad(cv){const ctx=cv.getContext('2d');let on=false,dirty=false;const api={onchange:()=>{}};
  const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineWidth=2.8;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#111'};fit();
  const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{on=true;try{cv.setPointerCapture(e.pointerId)}catch(_){};const[x,y]=pt(e);ctx.beginPath();ctx.moveTo(x,y)};
  cv.onpointermove=e=>{if(!on)return;const[x,y]=pt(e);ctx.lineTo(x,y);ctx.stroke();if(!dirty){dirty=true;api.onchange()}};
  cv.onpointerup=cv.onpointercancel=()=>{on=false};
  api.clear=()=>{ctx.clearRect(0,0,cv.width,cv.height);dirty=false};api.dirty=()=>dirty;
  api.png=()=>{const o=document.createElement('canvas');o.width=300;o.height=120;o.getContext('2d').drawImage(cv,0,0,300,120);return o.toDataURL('image/png')};
  api.load=src=>new Promise((res,rej)=>{
    if(!src){rej(new Error('서명 이미지가 없어요'));return}
    const img=new Image();
    img.onload=()=>{
      if(!cv.width||!cv.height)fit();
      const r=cv.getBoundingClientRect(),w=r.width,h=r.height;
      if(!w||!h||!img.naturalWidth||!img.naturalHeight){rej(new Error('서명 이미지를 그릴 수 없어요'));return}
      const pad=Math.min(w,h)*0.08,mw=Math.max(1,w-pad*2),mh=Math.max(1,h-pad*2);
      const s=Math.min(mw/img.naturalWidth,mh/img.naturalHeight),dw=img.naturalWidth*s,dh=img.naturalHeight*s;
      ctx.clearRect(0,0,w,h);ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
      dirty=true;api.onchange();res();
    };
    img.onerror=()=>rej(new Error('서명 이미지를 불러오지 못했어요'));
    img.src=src;
  });
  return api}

/* ===== 입력 시트 ===== */
const ov=$('#ov'),sh=$('#sh');
ov.onclick=e=>{if(e.target===ov)close()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();$('#pv').classList.remove('on')}});
const close=()=>{ov.classList.remove('on');document.body.style.overflow=''};
function fitOv(){if(!document.documentElement.classList.contains('embed'))return;
  try{const fe=window.frameElement;if(!fe)return;let r=fe.getBoundingClientRect();const H=parent.innerHeight;
    if(ov.classList.contains('on')&&(Math.min(r.bottom,H)-Math.max(r.top,0))<480){fe.scrollIntoView({block:'start'});r=fe.getBoundingClientRect()}
    const st=document.documentElement.style;st.setProperty('--ovt',Math.max(0,-r.top)+'px');st.setProperty('--ovb',Math.max(0,r.bottom-H)+'px')}catch(e){}}
const open=()=>{ov.classList.add('on');fitOv();sh.scrollTop=0;document.body.style.overflow='hidden'};
const opt=(arr,sel)=>arr.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');
const staffOpt=sel=>`<option value="">선택</option>`+D.accounts.map(s=>`<option value="${esc(s.n)}" ${s.n===sel?'selected':''}>${esc(s.n)} · ${esc(s.d)} ${esc(s.p)}</option>`).join('');
const val=(f,n)=>f.elements[n]?.value?.trim()??'';
function actions(isEdit,label='저장'){return `<div class="act"><button type="button" id="cx">취소</button>${isEdit?'<button type="button" class="del" id="del">삭제</button>':''}<button class="pri" type="submit" id="ok">${label}</button></div>`}
function wire(onDel){$('#cx').onclick=close;const d=$('#del');if(d)d.onclick=async()=>{if(d.dataset.sure){try{await onDel();close();render()}catch(e){toast(e.message)}}else{d.dataset.sure=1;d.textContent='한 번 더 누르면 삭제'}}}
function openForm(k,id){open();({trip:tripForm,work:workForm,ord:ordForm,veh:vehForm,set:setForm,view:postView,post:postForm,rep:repForm,ot:otForm})[k](id)}
$('#gear').onclick=()=>D&&openForm('set');

/* 저장 목록에서 여러 개 고르기 (행선지·운행목적·동승자). 목록은 모두가 함께 씀 */
function presets(box,key,io,label){let edit=false,all=false;
  const usage=()=>{const c={};D.trips.forEach(t=>{const vs=key==='dests'?split(t.dest):key==='purps'?split(t.purp):t.pax;vs.forEach(v=>c[v]=(c[v]||0)+1)});return c};
  const L=()=>D.lists[key];const commit=()=>{saveList(key);syncDL()};
  const draw=()=>{const c=usage(),sel=io.get();const list=[...L()].sort((a,b)=>(c[b]||0)-(c[a]||0));
    const extra=sel.filter(x=>!L().includes(x));const show=all?list:list.slice(0,12);
    box.innerHTML=edit?`<div class="pe">${L().map((x,i)=>`<div><input value="${esc(x)}" data-i="${i}" aria-label="${label} 이름"><button type="button" data-rm="${i}">삭제</button></div>`).join('')}<div><input class="pnew" placeholder="새 ${label} 입력"><button type="button" class="padd" style="color:var(--blue)">추가</button></div><button type="button" class="pdone" style="min-height:44px;border:0;background:none;color:var(--blue);font-weight:700">편집 끝내기</button></div>`
      :`<div class="pc">${[...extra,...show.filter(x=>!extra.includes(x))].map(x=>`<button type="button" data-p="${esc(x)}" aria-pressed="${sel.includes(x)}">${sel.includes(x)?'✓ ':''}${esc(x)}</button>`).join('')}${list.length>12?`<button type="button" class="ed pmore">${all?'접기':'더 보기 '+(list.length-12)}</button>`:''}<button type="button" class="ed ped">목록 편집</button></div>
       <div class="add" style="margin-top:8px"><input class="pq" placeholder="새 ${label} 입력 후 추가"><button type="button" class="pqa">추가</button></div>`;
    if(edit){box.querySelectorAll('[data-i]').forEach(i=>i.onchange=()=>{const v=i.value.trim(),old=L()[+i.dataset.i];if(v&&!L().includes(v)){L()[+i.dataset.i]=v;const s=io.get();const k=s.indexOf(old);if(k>=0){s[k]=v;io.set(s)}commit()}});
      box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{L().splice(+b.dataset.rm,1);commit();draw()});
      const add=()=>{const v=box.querySelector('.pnew').value.trim();if(v&&!L().includes(v)){L().push(v);commit()}draw();box.querySelector('.pnew').focus()};
      box.querySelector('.padd').onclick=add;box.querySelector('.pnew').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
      box.querySelector('.pdone').onclick=()=>{edit=false;draw()}}
    else{box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const s=io.get(),v=b.dataset.p,k=s.indexOf(v);if(k>=0)s.splice(k,1);else s.push(v);io.set(s);draw()});
      box.querySelector('.ped').onclick=()=>{edit=true;draw()};const m=box.querySelector('.pmore');if(m)m.onclick=()=>{all=!all;draw()};
      const q=box.querySelector('.pq'),qa=()=>{const v=q.value.trim();if(!v)return;if(!L().includes(v)){L().push(v);commit()}const s=io.get();if(!s.includes(v)){s.push(v);io.set(s)}draw()};
      box.querySelector('.pqa').onclick=qa;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();qa()}}}};
  draw();return{redraw:draw}}
const syncDL=()=>{$('#dl-dests').innerHTML=D.lists.dests.map(x=>`<option value="${esc(x)}">`).join('');$('#dl-purps').innerHTML=D.lists.purps.map(x=>`<option value="${esc(x)}">`).join('');$('#staffList').innerHTML=names().map(n=>`<option value="${esc(n)}">`).join('')};
function inputIO(inp,onAdd){return{get:()=>split(inp.value),set:a=>{const before=split(inp.value).length;inp.value=a.join(', ');if(a.length>before&&onAdd)onAdd(a[a.length-1]);inp.dispatchEvent(new Event('input',{bubbles:true}))}}}
function paxUI(box,list){return presets(box,'paxs',{get:()=>[...list],set:a=>{list.splice(0,list.length,...a)}},'이름')}
const addToLists=(dest,purp,pax)=>{const ch=new Set();split(dest).forEach(x=>{if(!D.lists.dests.includes(x)){D.lists.dests.push(x);ch.add('dests')}});split(purp).forEach(x=>{if(!D.lists.purps.includes(x)){D.lists.purps.push(x);ch.add('purps')}});(pax||[]).forEach(x=>{if(!D.lists.paxs.includes(x)){D.lists.paxs.push(x);ch.add('paxs')}});ch.forEach(saveList)};

async function shrink(file,max){const url=URL.createObjectURL(file);const img=new Image();await new Promise((r,j)=>{img.onload=r;img.onerror=j;img.src=url});const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);return c}

/* 운행 + 연동 문서(근무상황부·출장명령서)를 한 번에 만든다 */
function linkedWorks(names,base,ids){const out=[];names.filter(n=>D.accounts.some(a=>a.n===n)).forEach(n=>{const old=(ids||[]).map(i=>D.works.find(w=>w.id===i)).find(w=>w&&w.who===n);out.push(Object.assign({},old||{id:uid(),who:n,kind:'출장'},base))});return out}

function tripForm(id){
  const t0=D.trips.find(t=>t.id===id),e=!!t0;
  const nw=new Date(),nh=nw.getHours(),nm=pad2(nw.getMinutes());
  const t=t0?JSON.parse(JSON.stringify(t0)):{v:fV,d:today(),t1:(nh>0?pad2(nh-1)+':'+nm:'00:00'),t2:pad2(nh)+':'+nm,dest:'',purp:'',odo:'',drv:D.me.name,pax:[],fl:'',fp:'',ft:'',mk:'',mt:'',mc:'',ph_url:'',drv_sig:'',work:[],ord:''};
  t.ot=t.ot||[];t.work=t.work||[];
  const pax=[...t.pax];const fixed=!!t.v;let photoUrl=t.ph_url||'',confirmed=false,uploading=null,seq=0,mine='',autoOdo=null;
  sh.innerHTML=`<h2>${e?'운행 기록 수정':'운행 기록'}</h2><p class="sub">${fixed?esc(vLabel(t.v)):'차량을 골라 주세요'}</p><form class="f" id="F">
  ${fixed?`<input type="hidden" name="veh" value="${esc(t.v)}">`:`<label>차량<select name="veh" required><option value="">선택</option>${D.vehicles.map(v=>`<option value="${esc(v.id)}">${esc(v.nm)} ${esc(v.id)}</option>`).join('')}</select></label>`}
  <label>사용일자<input type="date" name="d" value="${esc(t.d)}" required></label>
  <div class="two"><label>출발 시각<input type="time" name="t1" value="${esc(t.t1)}"></label><label>도착 시각<input type="time" name="t2" value="${esc(t.t2)}"></label></div>
  <fieldset><legend>계기판</legend>
   <div class="cams"><label class="cam"><input type="file" accept="image/*" capture="environment" id="cam">사진 찍기</label><label class="cam"><input type="file" accept="image/*" id="alb">앨범에서 고르기</label></div>
   <div class="ph" id="phv"></div><div class="msg" id="ocr" hidden></div>
   <label class="big">누적 주행거리 (km, 꼭 입력)<input type="number" name="odo" value="${esc(t.odo)}" required inputmode="numeric" placeholder="예: 134715"></label>
   <div class="msg" id="kmh"></div></fieldset>
  <label>행선지<input name="dest" list="dl-dests" value="${esc(t.dest)}" required placeholder="아래에서 여러 곳 고르기 가능"></label><div id="pd"></div>
  <label>운행목적<input name="purp" list="dl-purps" value="${esc(t.purp)}" required placeholder="아래에서 여러 개 고르기 가능"></label><div id="pp"></div>
  <label>운전자<select name="drv" required>${staffOpt(t.drv)}</select></label>
  <div class="lb">동승자<div id="paxb"></div></div>
  <fieldset><legend>주유 (있을 때만)</legend><div class="three"><label>주유량 L<input type="number" step="0.01" name="fl" value="${esc(t.fl)}" inputmode="decimal"></label><label>단가<input type="number" name="fp" value="${esc(t.fp)}" inputmode="numeric"></label><label>총액<input type="number" name="ft" value="${esc(t.ft)}" inputmode="numeric"></label></div></fieldset>
  <fieldset><legend>정비·세차 (있을 때만)</legend><label>종류<select name="mk"><option value="">없음</option>${MK.map(([k,n])=>`<option value="${k}" ${t.mk===k?'selected':''}>${n}</option>`).join('')}</select></label><div class="two"><label>내역<input name="mt" value="${esc(t.mt)}"></label><label>금액<input type="number" name="mc" value="${esc(t.mc)}" inputmode="numeric"></label></div></fieldset>
  <fieldset class="link"><legend>함께 작성</legend>
   <label><input type="checkbox" name="lw" ${t.work.length?'checked disabled':''}><span>근무상황부에 ‘출장’ 기록<small>운전자·동승자(직원) 각각${t.work.length?' · 연동됨, 고치면 함께 고쳐져요':''}</small></span></label>
   <label><input type="checkbox" name="lo" ${t.ord?'checked disabled':''}><span>출장명령서 작성<small>관용차량·주행거리 자동 입력${t.ord?' · 연동됨':''}</small></span></label>
   <label><input type="checkbox" name="lt" ${t.ot.length?'checked':''}><span>초과근무명령서 작성<small id="lth"></small></span></label>
   <div id="otbox" class="otbox" hidden style="margin:4px 0 2px 30px;padding:10px 12px;border-radius:12px;background:rgba(118,118,128,.1)"></div></fieldset>
  <fieldset><legend>작성자 서명</legend><div class="tsigw" id="tsigb"></div></fieldset>
  ${actions(e)}</form>`;
  const f=$('#F');if(!fixed&&e)f.veh.value=t.v;
  paxUI($('#paxb'),pax);
  const purpFor=d=>{const c={};D.trips.filter(x=>split(x.dest).includes(d)).forEach(x=>c[x.purp]=(c[x.purp]||0)+1);return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]};
  const PP=presets($('#pp'),'purps',inputIO(f.purp),'목적');
  const PD=presets($('#pd'),'dests',inputIO(f.dest,d=>{if(!f.purp.value){const p=purpFor(d);if(p){f.purp.value=p;PP.redraw()}}}),'행선지');
  f.dest.addEventListener('change',()=>PD.redraw());f.purp.addEventListener('change',()=>PP.redraw());
  const check=()=>{const v=f.veh.value,o=+f.odo.value,box=$('#kmh');
    if(!v){box.className='msg';box.textContent='차량을 먼저 골라 주세요.';return null}
    const key=f.d.value+' '+(f.t1.value||'00:00');const L=D.trips.filter(x=>x.v===v&&x.id!==t.id&&!x.bad).sort((a,b)=>dt(a).localeCompare(dt(b)));
    const prev=[...L].reverse().find(x=>dt(x)<=key),next=L.find(x=>dt(x)>key);
    const who=x=>`${md(x.d)} ${esc(x.drv)} ${won(x.odo)}km`;
    if(!o){box.className='msg';box.innerHTML=prev?`날짜순 직전 기록: ${who(prev)}`:'이 차량의 첫 기록이에요.';return null}
    const late=next?`<br>날짜순으로 보면 ${md(next.d)} 기록보다 앞에 들어가요(늦게 적는 기록).`:'';
    if(prev&&o<prev.odo){box.className='msg bad';box.innerHTML=`직전 기록(${who(prev)})보다 작아요. 계기판 숫자를 다시 확인해 주세요.${late}`;return 'bad'}
    if(next&&o>next.odo){box.className='msg bad';box.innerHTML=`날짜상 다음 기록(${who(next)})보다 커요. 날짜나 숫자를 확인해 주세요.`;return 'bad'}
    const d=prev?o-prev.odo:0;
    if(d>1000){box.className='msg warn';box.innerHTML=`이번 주행이 ${won(d)}km예요. 숫자가 맞는지 확인해 주세요.${late}`;return 'warn'}
    box.className='msg ok';box.innerHTML=prev?`이번 주행 <b>${won(d)}km</b> 자동 계산 (직전 ${won(prev.odo)}km)${late}`:'이 차량의 첫 기록이에요.';return null};
  f.addEventListener('input',e2=>{if(['odo','d','t1','veh'].includes(e2.target.name)){confirmed=false;$('#ok').textContent='저장';check()}const L=+f.fl.value,P=+f.fp.value;if(L&&P&&e2.target.name!=='ft')f.ft.value=Math.round(L*P)});
  f.addEventListener('change',e2=>{if(e2.target.name==='veh')check()});
  check();
  /* 초과근무 패널: 규칙대로 계산한 시간을 보여 주고, 체크하면 시간·할 일을 고칠 수 있음. 연동된 것은 체크를 풀면 지워짐 */
  const SEGN={am:'근무 전',pm:'근무 후',hol:'휴일'};
  const otOlds=()=>t.ot.map(i=>D.ots.find(x=>x.id===i)).filter(Boolean);
  /* 근무시간이 같은 사람끼리 묶어 계산 (묶음 이름: '09:00~18:00', 휴일은 'hol'). 줄 이름 = 묶음|종류 */
  const gOf=(n,d)=>isHoliday(d)?'hol':(w=>w.a+'~'+w.b)(whOf(n,d));
  const SEGK=['am','pm','hol'];
  let otRows={};{const o0=otOlds();o0.forEach(o=>{const k=gOf(o.who,t.d)+'|'+segOf(o);if(!otRows[k])otRows[k]={seg:segOf(o),t1:o.t1,t2:o.t2,work:o.work||'',on:true,fix:true}})}
  const otPeople=()=>[f.drv.value,...pax].filter((n,i,a)=>n&&a.indexOf(n)===i&&D.accounts.some(x=>x.n===n));
  const otGroups=()=>{const g=new Map();const P=otPeople();(P.length?P:['']).forEach(n=>{const k=gOf(n,f.d.value);if(!g.has(k))g.set(k,[]);g.get(k).push(n)});return g};
  const otCalc=()=>{const G=otGroups(),live=new Set();
    G.forEach((ns,g)=>otSegs(f.d.value,f.t1.value,f.t2.value,ns[0]).forEach(([a,b,s])=>{const k=g+'|'+s,r=otRows[k];live.add(k);if(!r)otRows[k]={seg:s,t1:a,t2:b,work:`${f.dest.value} ${f.purp.value} (차량운행)`.trim(),on:true};else if(!r.fix){r.t1=a;r.t2=b}}));
    Object.keys(otRows).forEach(k=>{if(!live.has(k)&&(!otRows[k].fix||!G.has(k.split('|')[0])))delete otRows[k]});
    return{G,sg:[...live],keys:[...G.keys()].flatMap(g=>SEGK.map(s=>g+'|'+s)).filter(k=>otRows[k])}};
  const otDraw=()=>{const{G,sg,keys}=otCalc(),h=$('#lth'),box=$('#otbox');
    if(t.ot.length)h.textContent=f.lt.checked?'연동됨 · 시간을 고치면 명령서도 함께 고쳐지고, 체크를 풀고 저장하면 지워져요':'체크를 풀었어요. 저장하면 연결된 초과근무명령서가 지워져요';
    else if(sg.length)h.innerHTML=`<b style="color:var(--accent-text,#0062ce)">${isHoliday(f.d.value)?'휴일':'근무시간 밖'} 운행이에요.</b> 초과근무명령서로 넣으려면 체크해 주세요`;
    else h.textContent=`근무시간(${[...G.keys()].filter(g=>g!=='hol').join(', ')||'휴일'}) 밖 30분 이상이거나 휴일 운행일 때 체크 (근무 전 30분 단위, 근무 후 10분 단위)`;
    box.hidden=!f.lt.checked||!keys.length;
    if(!box.hidden)box.innerHTML=keys.map((k,i)=>{const r=otRows[k],g=k.split('|')[0],head=g!=='hol'&&(!i||keys[i-1].split('|')[0]!==g)?`<div class="t2" style="margin:2px 0 4px"><b>${esc(G.get(g).join(', ')||'운전자 미선택')}</b> · 근무시간 ${esc(g)}</div>`:'';return `${head}<div style="margin-bottom:8px"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-ots="${k}" ${r.on?'checked':''}> ${SEGN[r.seg]} 초과근무</label>
      <div class="two"><label>시작<input type="time" data-ott1="${k}" value="${esc(r.t1)}" ${r.on?'':'disabled'}></label><label>끝<input type="time" data-ott2="${k}" value="${esc(r.t2)}" step="600" ${r.on?'':'disabled'}></label></div>
      <div class="t2" data-otm="${k}">${r.on?'인정 '+hm(mins(r.t1,r.t2)):'넣지 않음'}</div></div>`}).join('')+`<label>해야 할 일<input data-otw value="${esc((otRows[keys[0]]||{}).work||'')}" maxlength="80"></label><div class="t2">대상: ${esc(otPeople().join(', ')||'운전자를 먼저 골라 주세요')} (각각 기록)</div>`;
    box.querySelectorAll('[data-ots]').forEach(c=>c.onchange=()=>{otRows[c.dataset.ots].on=c.checked;otRows[c.dataset.ots].fix=true;otDraw()});
    box.querySelectorAll('[data-ott1],[data-ott2]').forEach(i=>i.onchange=()=>{const k=i.dataset.ott1||i.dataset.ott2;otRows[k][i.dataset.ott1?'t1':'t2']=i.value;otRows[k].fix=true;const m=box.querySelector(`[data-otm="${k}"]`);if(m)m.textContent='인정 '+hm(mins(otRows[k].t1,otRows[k].t2))});
    const w=box.querySelector('[data-otw]');if(w)w.oninput=()=>keys.forEach(k=>otRows[k].work=w.value)};
  f.lt.addEventListener('change',otDraw);['d','t1','t2'].forEach(n=>f[n].addEventListener('input',otDraw));otDraw();
  f.drv.addEventListener('change',otDraw);['click','change','input'].forEach(ev=>$('#paxb').addEventListener(ev,()=>setTimeout(()=>{if($('#otbox')&&$('#F')===f)otDraw()},0)));
  /* 사람마다 넣을 초과근무 목록을 돌려주는 함수 */
  const otWant=()=>{if(!f.lt.checked)return()=>[];const{G,keys}=otCalc(),by={};G.forEach((ns,g)=>{by[g]=[];keys.filter(k=>k.split('|')[0]===g).forEach(k=>{const r=otRows[k];if(!r.on)return;
      const S=otSegs(f.d.value,r.t1,r.t2,ns[0]),sg=S.find(x=>x[2]===r.seg);
      if(!sg)throw new Error(`${g==='hol'?'':ns.join(', ')+' · '}${SEGN[r.seg]} 초과근무 시간이 규칙에 맞지 않아요 (근무 전 30분 단위·근무 후 10분 단위, 30분 이상)`);
      by[g].push({seg:r.seg,t1:sg[0],t2:sg[1],work:r.work})})});
    return n=>by[gOf(n,f.d.value)]||[]};
  const drop=u=>{if(u&&GS)gs('deletePhoto',TOKEN,u).catch(()=>{})};
  const phView=img=>{const b=$('#phv');
    if(!img&&!safeUrl(photoUrl)){b.innerHTML='';return}
    b.innerHTML=(img?`<img alt="계기판 사진" src="${img}">`:`<a href="${esc(photoUrl)}" target="_blank" rel="noopener">저장된 계기판 사진 보기</a>`)+`<button type="button" class="phx" id="phx">사진만 지우기 · 다시 올리기</button>`;
    $('#phx').onclick=clearPhoto};
  const clearPhoto=()=>{seq++;uploading=null;
    if(mine){drop(mine);mine=''}photoUrl='';
    if(autoOdo!==null&&+f.odo.value===autoOdo){f.odo.value='';confirmed=false;$('#ok').textContent='저장';check()}autoOdo=null;
    $('#cam').value='';$('#alb').value='';$('#ocr').hidden=true;phView(null);toast('사진을 지웠어요. 다시 찍거나 앨범에서 골라 주세요')};
  phView(null);
  const pick=async ev=>{const file=ev.target.files[0];ev.target.value='';if(!file)return;
    if(mine){drop(mine);mine=''}const my=++seq;const m=$('#ocr');m.hidden=false;m.className='msg';
    try{const small=await shrink(file,1000);const data=small.toDataURL('image/jpeg',.7);if(my!==seq)return;phView(data);
      if(!GS){m.textContent='사진 저장과 숫자 읽기는 구글 웹앱에서만 돼요. 누적거리를 직접 입력해 주세요.';return}
      m.textContent='사진 저장하고 누적거리 읽는 중…';
      uploading=gs('savePhoto',TOKEN,data,f.veh.value||'차량').then(u=>{if(my===seq){photoUrl=u;mine=u}else drop(u)}).catch(()=>{if(my===seq){phView(null);toast('사진 저장에 실패했어요. 다시 올려 주세요')}});
      const r=await gs('readOdometer',TOKEN,data).catch(()=>null);if(my!==seq)return;
      if(r&&r.odo){f.odo.value=r.odo;autoOdo=r.odo;confirmed=false;$('#ok').textContent='저장';
        /* 읽은 숫자가 어느 차량의 마지막 기록에 이어지는지 보고 차량을 골라 줌 (직전 누적보다 크고 1,000km 이내) */
        const fits=D.vehicles.filter(v=>{const c=curOdo(v.id);return c>0&&r.odo>=c&&r.odo-c<=1000});
        const cur=f.veh.value,curV=cur?VV(cur):null,curOk=cur&&fits.some(v=>v.id===cur);
        let vmsg='';
        if(!cur){
          if(fits.length===1&&r.sure){f.veh.value=fits[0].id;f.veh.dispatchEvent(new Event('change',{bubbles:true}));vmsg=` 차량은 기록이 이어지는 ${esc(vLabel(fits[0].id))}(으)로 골랐어요. 다른 차량이면 바꿔 주세요.`}
          else if(fits.length>1)vmsg=` 기록이 이어지는 차량이 여러 대예요(${fits.map(v=>esc(v.nm+' '+v.id)).join(', ')}). 차량을 직접 골라 주세요.`;
          else if(fits.length===1)vmsg=` ${esc(vLabel(fits[0].id))}와 이어지는 숫자 같아요. 차량을 확인해 주세요.`;
          else vmsg=' 기존 기록과 이어지는 차량을 찾지 못했어요. 차량을 직접 골라 주세요.'}
        else if(!curOk&&fits.length===1&&fits[0].id!==cur)vmsg=` 다만 이 숫자는 ${esc(vLabel(fits[0].id))}의 직전 기록에 더 잘 이어져요. 차량이 맞는지 확인해 주세요.`;
        check();m.className=r.sure?'msg ok':'msg warn';m.innerHTML=`사진에서 ${won(r.odo)}km를 읽었어요. ${r.sure?'':'확실하지 않아요. '}계기판과 같은지 꼭 확인해 주세요.${vmsg}`}
      else{m.className='msg warn';m.textContent=r&&r.reason==='off'?'사진을 담았어요. 숫자 자동 읽기가 꺼져 있어 누적거리를 직접 입력해 주세요.':r&&r.reason==='err'?'숫자 자동 읽기에 실패했어요(키나 모델 확인 필요). 누적거리를 직접 입력해 주세요.':'누적거리를 읽지 못했어요. 직접 입력해 주세요.'}}
    catch(err){if(my!==seq)return;m.className='msg warn';m.textContent='사진 처리에 실패했어요. 다시 올리거나 누적거리를 직접 입력해 주세요.'}};
  $('#cam').onchange=pick;$('#alb').onchange=pick;
  const sigKey='gw_mysig_'+D.me.name;
  let drvSig=String(t.drv_sig||'').startsWith('data:image/png;base64,')?t.drv_sig:'',tPad=null;
  const drawTSig=()=>{const box=$('#tsigb');tPad=null;
    if(drvSig){box.innerHTML=`<div class="simg"><img alt="작성자 서명" src="${drvSig}"></div><div class="sbtns"><button type="button" id="tsigRe">다시 서명 · 지우기</button></div>`;
      $('#tsigRe').onclick=()=>{drvSig='';drawTSig()};return}
    const saved=String(store.get(sigKey)||'').startsWith('data:image/png;base64,')?store.get(sigKey):'';
    box.innerHTML=`<canvas id="tsig" aria-label="작성자 서명 칸"></canvas><div class="sbtns"><button type="button" id="tsigClr">지우기</button>${saved?'<button type="button" id="tsigUse">이전 서명 불러오기</button>':''}</div>`;
    tPad=sigPad($('#tsig'));
    $('#tsigClr').onclick=()=>{tPad&&tPad.clear()};
    const ub=$('#tsigUse');if(ub)ub.onclick=()=>{drvSig=saved;drawTSig()}};
  drawTSig();
  wire(()=>delRow('trip',t.id));
  f.onsubmit=async ev=>{ev.preventDefault();const c=check();
    if(c&&!confirmed){confirmed=true;$('#ok').textContent='확인했어요 · 그대로 저장';$('#kmh').scrollIntoView({block:'center',behavior:'smooth'});return}
    if(uploading){busy(true,'사진 올리는 중…');await uploading;busy(false)}
    const r=Object.assign(t,{id:t.id||uid(),v:f.veh.value,d:val(f,'d'),t1:val(f,'t1'),t2:val(f,'t2'),dest:val(f,'dest'),purp:val(f,'purp'),odo:+val(f,'odo'),drv:val(f,'drv'),pax:[...pax],fl:val(f,'fl'),fp:val(f,'fp'),ft:val(f,'ft'),mk:val(f,'mk'),mt:val(f,'mt'),mc:val(f,'mc'),ph_url:photoUrl,drv_sig:(tPad&&tPad.dirty()?tPad.png():drvSig)});if(r.drv_sig)store.set(sigKey,r.drv_sig);
    delete r.bad;
    const prev=D.trips.filter(x=>x.v===r.v&&x.id!==r.id&&!x.bad&&dt(x)<=dt(r)).reduce((m,x)=>Math.max(m,+x.odo||0),0);r.dist=prev&&r.odo>prev?r.odo-prev:0;
    const items=[];let o=null;
    if(f.lo.checked&&!r.ord){o={id:uid(),who:r.drv,comp:r.pax.filter(n=>names().includes(n)),cat:'기증/물류',d1:r.d,t1:r.t1,d2:r.d,t2:r.t2,dest:r.dest,purp:r.purp,tr:'관용차량',v:r.v,cost:{car:{q:r.dist,u:'',a:''}},acct:'',work:[],trip:r.id};r.ord=o.id}
    const base={d1:r.d,t1:r.t1,d2:r.d,t2:r.t2||r.t1,why:r.dest+' '+r.purp,trip:r.id,ord:r.ord};
    let ws=[];if((f.lw.checked&&!r.work.length)||r.work.length){ws=linkedWorks([r.drv,...r.pax],base,r.work);r.work=ws.map(w=>w.id);if(o)o.work=[...r.work]}
    let os=[],otSkip=false,otDel=[];{const olds=r.ot.map(i=>D.ots.find(x=>x.id===i)).filter(Boolean);
      if(olds.some(otLocked)){otSkip=true}else{let want;try{want=otWant()}catch(er){toast(er.message);return}
        os=linkedOts([r.drv,...r.pax],r,olds,want);otDel=olds.filter(o=>!os.some(x=>x.id===o.id)).map(o=>o.id);r.ot=os.map(x=>x.id)}}
    items.push({kind:'trip',row:r});ws.forEach(w=>items.push({kind:'work',row:w}));if(o)items.push({kind:'order',row:o});os.forEach(x=>items.push({kind:'ot',row:x}));
    try{await saveRows(items);for(const id of otDel)await delRow('ot',id);addToLists(r.dest,r.purp,r.pax);if(fV&&r.v!==fV)fV=r.v;close();render();if(os.length||otDel.length)load(true);toast(otSkip?'저장했어요. 초과근무는 이미 결재 서명이 있어 고치지 않았어요':os.length?'저장했어요. 초과근무명령서도 결재로 올라가요':'저장했어요')}catch(er){toast(er.message)}};
}

function workForm(id){
  const w0=D.works.find(w=>w.id===id),e=!!w0;const w=w0?JSON.parse(JSON.stringify(w0)):{who:D.me.name,kind:'출장',d1:today(),t1:'09:00',d2:today(),t2:'12:00',why:''};
  const anySig=e&&slotsOf('w').some(s=>signed(w.sig[s]));
  sh.innerHTML=`<h2>${e?'근무상황 수정':'근무상황 기록'}</h2><p class="sub">결재: 팀장 · 사무국장 · 원장 (각자 결재함에서 직접 서명) · 원장 본인 것은 원장 서명만</p><form class="f" id="F">
  <div class="two"><label>성명<select name="who" required>${staffOpt(w.who)}</select></label><label>종별<select name="kind">${opt(KINDS,w.kind)}</select></label></div>
  <div class="two"><label>부터<input type="date" name="d1" value="${esc(w.d1)}" required></label><label>시각<input type="time" name="t1" value="${esc(w.t1)}"></label></div>
  <div class="two"><label>까지<input type="date" name="d2" value="${esc(w.d2)}" required></label><label>시각<input type="time" name="t2" value="${esc(w.t2)}"></label></div>
  <div class="msg" id="dh"></div>
  <label>사유<textarea name="why" rows="2" required placeholder="예: 이천창고 정리, 우체국 방문(기증봉투 발송)">${esc(w.why)}</textarea></label>
  ${anySig?`${unsignHtml('work',w)}<p class="msg warn">결재 서명이 들어간 기록이에요. 내용을 고치거나 서명을 취소하면 결재권자에게 알려 주세요.</p>`:''}
  ${e&&(w.trip||w.ord)?`<p class="msg">${w.trip?'차량운행일지와 ':''}${w.ord?'출장명령서와 ':''}연동된 기록이에요.</p>`:''}
  ${actions(e&&!anySig)}</form>`;
  const f=$('#F');const upd=()=>{$('#dh').textContent='일수·시간: '+(dur(f.d1.value,f.t1.value,f.d2.value,f.t2.value)||'—')};f.oninput=upd;upd();
  wire(()=>delRow('work',w.id));if(anySig)wireUnsign(f,'work',w);
  f.onsubmit=async ev=>{ev.preventDefault();const r=Object.assign(w,{id:w.id||uid(),trip:w.trip||'',ord:w.ord||'',who:val(f,'who'),kind:val(f,'kind'),d1:val(f,'d1'),t1:val(f,'t1'),d2:val(f,'d2'),t2:val(f,'t2'),why:val(f,'why')});
    try{await saveRows([{kind:'work',row:r}]);close();render();toast('저장했어요')}catch(er){toast(er.message)}};
}

function unsignHtml(kind,doc){
  const slots=slotsOf(kind==='order'?'o':kind==='otm'?'m':'w').filter(s=>signed(doc.sig[s]));
  if(!slots.length)return '';
  return `<fieldset><legend>결재 수정 (서명 취소)</legend><div style="display:grid;gap:8px">${slots.map(s=>{const g=doc.sig[s];return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span><b>${SLOT[s]}</b> · ${esc(g.n)} (${md(g.at)})</span><button type="button" data-unsign="${s}" style="min-height:38px;padding:0 12px;color:var(--red)">서명 취소</button></div>`}).join('')}${slots.length>1?`<button type="button" data-unsign="ALL" style="min-height:42px;color:var(--red)">결재 전체 초기화</button>`:''}</div></fieldset>`;
}
function wireUnsign(form,kind,doc,reopen){
  form.querySelectorAll('[data-unsign]').forEach(b=>b.onclick=async()=>{
    const s=b.dataset.unsign;
    if(!confirm(s==='ALL'?'이 문서의 모든 결재 서명을 취소할까요?':`${SLOT[s]} 결재 서명을 취소할까요?`))return;
    busy(true,'결재 수정 중…');
    try{
      const r=await rpc('api_unsign',{p_token:TOKEN,p_kind:kind,p_id:doc.id,p_slot:s==='ALL'?null:s});
      if(r&&r.error)throw new Error(r.error);
      if(kind==='order'&&doc.pdf_url){try{await gs('makeOrderPdf',TOKEN,doc.id)}catch(e){}}
      await load(true);
      if(reopen)reopen();else openForm(kind==='order'?'ord':'work',doc.id);
      toast('결재를 취소했어요. 다시 결재할 수 있어요');
    }catch(er){toast((er.message||'').includes('api_unsign')?'수파베이스에 결재 수정 SQL을 먼저 적용해 주세요':er.message)}finally{busy(false)}
  });
}
function ordForm(id){
  const o0=D.orders.find(o=>o.id===id),e=!!o0;const o=o0?JSON.parse(JSON.stringify(o0)):{who:D.me.name,comp:[],cat:'기증/물류',d1:today(),t1:'09:00',d2:today(),t2:'18:00',dest:'',purp:'',tr:'관용차량',v:'',cost:{},acct:'',work:[],trip:''};
  const comp=[...o.comp];const c=k=>o.cost[k]||{q:'',u:'',a:''};const anySig=e&&slotsOf('o').some(s=>signed(o.sig[s]));
  sh.innerHTML=`<h2>${e?`출장명령서 제${esc(o.d1.slice(0,4))}-${esc(o.no)}호`:'출장명령서'}</h2><p class="sub">결재: 협조(인사) · 팀장 · 사무국장 · 원장 · 원장 본인 것은 원장 서명만</p><form class="f" id="F">
  <label>출장자<select name="who" required>${staffOpt(o.who)}</select></label>
  <div class="lb">수행 및 동행자<div id="cb"></div></div>
  <label>출장구분<select name="cat">${opt(['기증/물류','국내','국외'],o.cat)}</select></label>
  <div class="two"><label>시작일<input type="date" name="d1" value="${esc(o.d1)}" required></label><label>시각<input type="time" name="t1" value="${esc(o.t1)}"></label></div>
  <div class="two"><label>종료일<input type="date" name="d2" value="${esc(o.d2)}" required></label><label>시각<input type="time" name="t2" value="${esc(o.t2)}"></label></div>
  <div class="msg" id="dh"></div>
  <label>행선지 (경유지)<input name="dest" list="dl-dests" value="${esc(o.dest)}" required></label><div id="od"></div>
  <label>출장목적<input name="purp" list="dl-purps" value="${esc(o.purp)}" required></label><div id="op"></div>
  <div class="two"><label>교통수단<select name="tr">${opt(['관용차량','개인차량','대중교통'],o.tr)}</select></label><label>관용차량<select name="veh"><option value="">-</option>${D.vehicles.map(v=>`<option value="${esc(v.id)}" ${v.id===o.v?'selected':''}>${esc(v.nm)} ${esc(v.id)}</option>`).join('')}</select></label></div>
  <fieldset><legend>여비 명세 (개산급)</legend><table class="cost"><tr><th></th><th>수량</th><th>단가</th><th>금액</th></tr>
  ${COST.map(([k,n,u])=>`<tr><td style="white-space:nowrap;font-weight:600">${n}</td><td><input type="number" name="q_${k}" value="${esc(c(k).q)}" placeholder="${u}" inputmode="decimal"></td><td><input type="number" name="u_${k}" value="${esc(c(k).u)}" inputmode="numeric"></td><td><input type="number" name="a_${k}" value="${esc(c(k).a)}" inputmode="numeric"></td></tr>`).join('')}</table></fieldset>
  <label>여비입금 계좌<input name="acct" value="${esc(o.acct)}" placeholder="은행 / 예금주 / 계좌번호"></label>
  <fieldset class="link"><legend>함께 작성</legend>
   <label><input type="checkbox" name="lw" ${o.work.length?'checked disabled':''}><span>근무상황부에 ‘출장’ 기록<small>출장자·동행자 각각${o.work.length?' · 연동됨':''}</small></span></label>
   <label><input type="checkbox" name="lt" ${o.trip?'checked disabled':''}><span>차량운행일지에 기록<small>관용차량을 고른 경우. 누적거리는 운행일지에서 꼭 확인해 주세요${o.trip?' · 연동됨':''}</small></span></label></fieldset>
  ${anySig?`${unsignHtml('order',o)}<p class="msg warn">결재 서명이 들어간 명령서예요. 내용을 고치거나 서명을 취소하면 결재권자에게 알려 주세요.</p>`:''}
  ${actions(e&&!anySig)}</form>`;
  const f=$('#F');paxUI($('#cb'),comp);presets($('#od'),'dests',inputIO(f.dest),'행선지');presets($('#op'),'purps',inputIO(f.purp),'목적');
  const upd=()=>{$('#dh').textContent='명령일수: '+(dur(f.d1.value,f.t1.value,f.d2.value,f.t2.value)||'—');COST.forEach(([k])=>{const q=+f['q_'+k].value,u=+f['u_'+k].value;if(q&&u&&document.activeElement!==f['a_'+k])f['a_'+k].value=Math.round(q*u)})};
  f.oninput=upd;upd();
  wire(()=>delRow('order',o.id));if(anySig)wireUnsign(f,'order',o);
  f.onsubmit=async ev=>{ev.preventDefault();
    const cost={};COST.forEach(([k])=>{const q=val(f,'q_'+k),u=val(f,'u_'+k),a=val(f,'a_'+k);if(q||u||a)cost[k]={q,u,a}});
    const r=Object.assign(o,{id:o.id||uid(),who:val(f,'who'),comp:[...comp],cat:val(f,'cat'),d1:val(f,'d1'),t1:val(f,'t1'),d2:val(f,'d2'),t2:val(f,'t2'),dest:val(f,'dest'),purp:val(f,'purp'),tr:val(f,'tr'),v:val(f,'veh'),cost,acct:val(f,'acct')});
    const items=[];let t=null;
    if(f.lt.checked&&!r.trip&&r.tr==='관용차량'&&r.v){const km=+(cost.car?.q)||0;t={id:uid(),v:r.v,d:r.d1,t1:r.t1,t2:r.t2,dest:r.dest,purp:r.purp,dist:km,odo:curOdo(r.v)+km,drv:r.who,pax:[...r.comp],fl:'',fp:'',ft:'',mk:'',mt:'',mc:'',ph_url:'',work:[],ord:r.id};r.trip=t.id}
    const base={d1:r.d1,t1:r.t1,d2:r.d2,t2:r.t2,why:r.dest+' '+r.purp,ord:r.id,trip:r.trip};
    let ws=[];if((f.lw.checked&&!r.work.length)||r.work.length){ws=linkedWorks([r.who,...r.comp],base,r.work);r.work=ws.map(w=>w.id);if(t)t.work=[...r.work]}
    items.push({kind:'order',row:r});ws.forEach(w=>items.push({kind:'work',row:w}));if(t)items.push({kind:'trip',row:t});
    const hadPdf=!!r.pdf_url;try{await saveRows(items);addToLists(r.dest,r.purp,r.comp);if(hadPdf){busy(true,'명령서 파일 새로 만드는 중…');try{const url=await gs('makeOrderPdf',TOKEN,r.id);const cur=D.orders.find(x=>x.id===r.id);if(cur)cur.pdf_url=url}finally{busy(false)}}close();render();toast(hadPdf?'저장하고 명령서 파일도 새로 교체했어요':t?'저장했어요. 운행일지의 누적거리를 확인해 주세요':'저장했어요')}catch(er){toast(er.message)}};
}

function vehForm(id){
  const v=JSON.parse(JSON.stringify(VV(id)));const mm=k=>v.m[k]||{};
  sh.innerHTML=`<h2>차량 정보 수정</h2><p class="sub">${esc(v.nm)} ${esc(v.id)}</p><form class="f" id="F">
  <div class="two"><label>차종(이름)<input name="nm" value="${esc(v.nm)}"></label><label>유종<select name="fuel"><option value=""></option>${opt(['휘발유','경유','LPG','하이브리드','전기'],v.fuel)}</select></label></div>
  <label>담당자<input name="mgr" list="staffList" value="${esc(v.mgr)}"></label>
  <div class="two"><label>보험사<input name="ins" value="${esc(v.ins)}"></label><label>긴급출동 전화<input name="insTel" value="${esc(v.insTel)}" inputmode="tel"></label></div>
  <div class="two"><label>보험 만기<input type="date" name="insEnd" value="${esc(v.insEnd||'')}"></label><label>다음 정기검사<input type="date" name="nextInsp" value="${esc(v.nextInsp||'')}"></label></div>
  <fieldset><legend>교체 주기 (km)</legend><div class="two">${['oil','tire','brake','atf'].map(k=>`<label>${MK.find(m=>m[0]===k)[1]}<input type="number" name="int_${k}" value="${esc(v.int[k]||'')}" inputmode="numeric"></label>`).join('')}</div></fieldset>
  <fieldset><legend>최근 정비 (운행일지에 정비로 적으면 자동으로 최신값이 반영돼요)</legend>
  ${['oil','tire','brake','atf'].map(k=>`<div class="two"><label>${MK.find(m=>m[0]===k)[1]} 날짜<input type="date" name="md_${k}" value="${esc(mm(k).d||'')}"></label><label>당시 누적km<input type="number" name="mk_${k}" value="${esc(mm(k).km||'')}" inputmode="numeric"></label></div>`).join('')}
  <div class="two"><label>최근 정기검사<input type="date" name="md_insp" value="${esc(mm('insp').d||'')}"></label><label>최근 세차<input type="date" name="md_wash" value="${esc(mm('wash').d||'')}"></label></div></fieldset>
  <label>메모<textarea name="memo" rows="2">${esc(v.memo)}</textarea></label>
  ${actions(false)}</form>`;
  const f=$('#F');wire(()=>{});
  f.onsubmit=async ev=>{ev.preventDefault();['nm','fuel','mgr','ins','insTel','insEnd','nextInsp','memo'].forEach(n=>v[n]=val(f,n));
    ['oil','tire','brake','atf'].forEach(k=>{v.int[k]=+val(f,'int_'+k)||v.int[k];const d=val(f,'md_'+k);v.m[k]=d?{d,km:+val(f,'mk_'+k)||''}:null});
    ['insp','wash'].forEach(k=>{const d=val(f,'md_'+k);v.m[k]=d?{d}:null});
    try{await saveRows([{kind:'vehicle',row:v}]);close();render();printVehicle(VV(v.id))}catch(er){toast(er.message)}};
}

function setForm(){
  const o=D.owners;const me=D.me;
  sh.innerHTML=`<h2>내 정보</h2><p class="sub">${esc(me.name)} · ${esc(me.dept)} · ${esc(me.level)}</p><div class="f">
  <fieldset><legend>결재선</legend>
   <div>원장(시설장): <b>${esc(o.ceo||'미지정')}</b></div><div>사무국장: <b>${esc(o.dir||'미지정')}</b></div>
   ${Object.entries(o.tl||{}).map(([d,n])=>`<div>${esc(d)} 팀장: <b>${esc(n)}</b></div>`).join('')}
   <div>출장명령서 협조(인사): <b>${esc(o.hr||'미지정')}</b></div>
   <p class="msg">PIN·소속·결재레벨은 구글 시트 ‘웹앱 계정’에서 바뀌어요.</p></fieldset>
  <fieldset><legend>결재 알림</legend><p class="msg" id="pst" style="margin:0 0 10px">확인 중…</p><div class="row"><button type="button" id="pn" class="grow">알림 켜기</button><button type="button" id="pt" hidden>시험 알림</button></div></fieldset>
  <button type="button" id="rl">지금 새로고침</button>
  <p class="msg" style="text-align:center;font-size:13px">앱 버전: v2026.12.28e</p>
  <button type="button" id="lo" style="color:var(--red)">로그아웃</button>
  <div class="act"><button type="button" id="cx" class="pri">닫기</button></div></div>`;
  $('#cx').onclick=close;pushUI();$('#rl').onclick=async()=>{close();await refresh()};
  $('#lo').onclick=async()=>{await pushOff();try{await rpc('api_logout',{p_token:TOKEN})}catch(e){}TOKEN=null;store.set('gw_token',null);D=null;close();view.innerHTML='';showLogin()};
}

/* ===== 인쇄 ===== */
const pv=$('#pv'),pvb=$('#pvb');let pvEditFn=null;
$('#pvClose').onclick=()=>pv.classList.remove('on');
const isPC=()=>!matchMedia('(pointer:coarse)').matches&&innerWidth>=900;
let pvTitle='인쇄',pvLand=false,pvRepFn=null;
const printCss=land=>`@page{size:A4 ${land?'landscape':'portrait'};margin:0}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#000;font:11.5px/1.4 "Pretendard Variable",Pretendard,-apple-system,"Noto Sans KR",sans-serif;word-break:keep-all;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{background:#fff;color:#000;width:${land?'297mm':'210mm'};margin:0 auto;padding:${land?'22mm 11mm 12mm 11mm':'13mm 11mm 12mm 22mm'};page-break-after:always;break-after:page}
.pg:last-child{page-break-after:auto;break-after:auto}
.pg h3{font-size:20px;font-weight:800;text-align:center;margin:0 0 10px;letter-spacing:.14em}
.pg table{width:100%;border-collapse:collapse}
.pg thead{display:table-header-group}
.pg tr{break-inside:avoid;page-break-inside:avoid}
.pg td,.pg th{border:0.5pt solid #333;padding:3.5px 5px;font-weight:400}
.pg.rep-det{padding:2mm 11mm 12mm 11mm}
.th-sp th{height:20mm;border:0!important;background:transparent!important;padding:0!important}
.th-hd th{border:0!important;background:transparent!important;padding:0 0 8px!important;text-align:left!important}
.pg th{background:#eef0f6;font-weight:700}
.pg .r{text-align:right}.pg .c{text-align:center}
.appr{float:right;width:auto!important;margin-bottom:8px}.appr th{width:78px;text-align:center;font-size:12px;padding:4px 3px}.appr td{width:78px;height:60px;text-align:center;vertical-align:middle}
.psig{max-width:54px;max-height:28px;display:block;margin:0 auto}.appr .psig{max-width:72px;max-height:40px}
.pnm{color:#c22;font-weight:700;font-size:10px}
.vh{font-weight:700;font-size:13.5px;margin:14px 0 6px;clear:both}
.blue{color:#1d2bd8}.pgnote{font-size:11px;color:#333}
.st-ok{color:#1b7a45;font-weight:700}.st-warn{color:#a35d00;font-weight:700}.st-bad{color:#c22;font-weight:700}
.pghd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #1d2bd8;padding-bottom:6px;margin-bottom:10px}
.pghd b{font-size:15px}.pghd span{font-size:11px;color:#555}
.totrow th,.totrow td{background:#f5f6fa;font-weight:700}
.rep-sum{font-size:13.5px}
.rep-sum h3{font-size:26px;margin:0 0 14px;letter-spacing:.16em}
.rep-sum .appr th{width:92px;font-size:13.5px;padding:6px 4px}
.rep-sum .appr td{width:92px;height:72px}
.rep-sum .appr .psig{max-width:84px;max-height:46px}
.rep-sum .pgnote{font-size:13px;line-height:1.6}
.rep-sum .vh{font-size:16px;margin:18px 0 8px}
.rep-sum table:not(.appr) td,.rep-sum table:not(.appr) th{padding:9px 10px;font-size:13.5px}`;
let printing=false;
$('#pvPrint').onclick=()=>{
  if(printing)return;printing=true;setTimeout(()=>{printing=false},1500);
  const doc=`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(pvTitle)}</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>${printCss(pvLand)}</style></head><body>${pvb.innerHTML}</body></html>`;
  const old=document.getElementById('pframe');if(old)old.remove();
  const fr=document.createElement('iframe');fr.id='pframe';
  fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(fr);
  fr.onload=()=>{setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){try{window.print()}catch(e2){toast('브라우저 인쇄를 이용해 주세요')}}setTimeout(()=>{fr.remove()},60000)},350)};
  fr.srcdoc=doc;
};
$('#pvEdit').onclick=()=>{pv.classList.remove('on');pvEditFn&&pvEditFn()};
$('#pvRep').onclick=()=>{pvRepFn&&pvRepFn()};
const fitZoom=()=>{const pg=pvb.querySelector('.pg');if(!pg)return;const w=pg.classList.contains('land')?1123:794;pvb.style.setProperty('--z',Math.min(1,(innerWidth-16)/w).toFixed(3))};
addEventListener('resize',fitZoom);
/* 결재함(PC): 인쇄 양식을 새 창 없이 그대로 가져와 옆에 보여 줌 */
let pvCap=null;
function capPrint(p){
  const o=[wWho,wY,fM],r=p.r;let c=null;pvCap=(t,h,l)=>{c={t,h,l}};
  try{if(p.k==='w'){wWho=r.who;wY=(r.d1||'').slice(0,4);printWorkYear()}else if(p.k==='o')printOrder(r);else if(p.k==='r'){fM=r.ym||r.id;printMonthly()}else printOt([[r.d,r.team]])}
  finally{pvCap=null;[wWho,wY,fM]=o}
  return c}
function showPrint(title,html,land,edit,rep){if(pvCap){pvCap(title,html,!!land);return}pvTitle=title;pvLand=!!land;pvEditFn=edit||null;pvRepFn=rep?.fn||null;$('#pvEdit').hidden=!edit;const rb=$('#pvRep');rb.hidden=!rep;if(rep){rb.textContent=rep.txt;rb.disabled=!!rep.dis}
  $('#pvPrint').hidden=!isPC();$('#pvt').textContent=title+(isPC()?'':' · 인쇄는 컴퓨터에서 해 주세요');pvb.innerHTML=html;pv.classList.add('on');pv.scrollTop=0;fitZoom();
  let st=document.getElementById('pgsize');if(!st){st=document.createElement('style');st.id='pgsize';document.head.appendChild(st)}
  st.textContent=`@page{size:A4 ${land?'landscape':'portrait'};margin:0}`}
const psig=g=>signed(g)?(g.img&&D.sigs[g.img]?`<img class="psig" alt="" src="${esc(D.sigs[g.img])}">`:`<span class="pnm">${esc(g.n)}</span>`):'';
const apprBox=(cols,sig,keys)=>`<table class="appr"><tr><th rowspan="2" style="width:24px">결<br>재</th>${cols.map(n=>`<th>${n}</th>`).join('')}</tr><tr>${cols.map((_,i)=>`<td>${sig&&keys?psig(sig[keys[i]]):''}</td>`).join('')}</tr></table>`;

function printVehicle(v){
  const cur=curOdo(v.id),ym=today().slice(0,7);const mon=D.trips.filter(t=>t.v===v.id&&t.d.startsWith(ym)).reduce((s,t)=>s+(+t.dist||0),0);
  const rows=MK.filter(m=>m[2]).map(([k,n,ty])=>{const s=mstat(v,k);const L=s.L;
    return `<tr><td>${n}</td><td class="c">${L?L.d.replace(/-/g,'. '):'-'}</td><td class="r">${L&&L.km?won(L.km):'-'}</td><td class="r">${ty==='km'&&v.int[k]?won(v.int[k])+'km':'-'}</td><td class="c">${k==='insp'?esc((v.nextInsp||'-').replace(/-/g,'. ')):s.next?won(s.next)+'km':'-'}</td><td class="c st-${s.lvl}">${s.txt}</td></tr>`}).join('');
  const hist=D.trips.filter(t=>t.v===v.id&&(t.mt||t.ft)).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,12);
  const html=`<div class="pg"><h3>차량 정보 보고서</h3><p class="c" style="margin:-4px 0 12px;font-size:14px"><b>${esc(v.id)}</b> (${esc(v.nm)}) · 작성일 ${today().replace(/-/g,'. ')}</p>
  <div class="vh">1. 기본 정보</div><table><tr><th style="width:17%">차량번호</th><td>${esc(v.id)}</td><th style="width:17%">차종</th><td>${esc(v.nm)}</td></tr>
  <tr><th>담당자</th><td>${esc(v.mgr)}</td><th>유종</th><td>${esc(v.fuel)}</td></tr>
  <tr><th>보험사</th><td>${esc(v.ins)}</td><th>긴급출동</th><td>${esc(v.insTel)}</td></tr>
  <tr><th>보험 만기</th><td>${esc((v.insEnd||'-').replace(/-/g,'. '))}</td><th>현재 누적</th><td><b>${won(cur)} km</b> (이번 달 ${won(mon)}km)</td></tr></table>
  <div class="vh">2. 정비 현황</div><table><tr><th>항목</th><th>최근 교체·점검</th><th>당시 누적</th><th>주기</th><th>다음 예정</th><th>상태</th></tr>${rows}</table>
  <p class="pgnote">상태: 초록 양호 · 주황 곧 교체(주기의 15% 이내) · 빨강 교체 시기 지남. 세차는 60일이 지나면 주황.</p>
  <div class="vh">3. 최근 정비·주유 내역</div><table><tr><th>일자</th><th>내역</th><th>누적(km)</th><th>운전자</th><th>주유</th><th>정비 금액</th></tr>${hist.map(t=>`<tr><td class="c">${t.d.replace(/-/g,'. ')}</td><td>${esc(t.mt||'주유')}</td><td class="r">${won(t.odo)}</td><td class="c">${esc(t.drv)}${String(t.drv_sig||"").startsWith("data:image/png;base64,")?`<img class="psig" alt="서명" src="${t.drv_sig}">`:""}</td><td class="r">${t.ft?won(t.ft)+'원':''}</td><td class="r">${t.mc?won(t.mc)+'원':''}</td></tr>`).join('')||'<tr><td colspan="6" class="c">기록 없음</td></tr>'}</table>
  ${v.memo?`<div class="vh">4. 메모</div><p>${esc(v.memo)}</p>`:''}</div>`;
  showPrint(`차량 정보 · ${v.nm} ${v.id}`,html,false,()=>openForm('veh',v.id));
}

function printMonthly(){
  const [y,m]=fM.split('-');const rows=D.trips.filter(t=>t.d.startsWith(fM)).sort((a,b)=>dt(a).localeCompare(dt(b)));
  const by=D.vehicles.map(v=>({v,r:rows.filter(t=>t.v===v.id)})).filter(x=>x.r.length);
  const tot=r=>({n:r.length,km:r.reduce((s,t)=>s+(+t.dist||0),0),fl:r.reduce((s,t)=>s+(+t.fl||0),0),ft:r.reduce((s,t)=>s+(+t.ft||0),0),mc:r.reduce((s,t)=>s+(+t.mc||0),0)});
  const all=tot(rows);
  const rep=D.reports.find(x=>x.id===fM);const keys=slotsOf('r'),need=slotsOf('r',rep);const doneCnt=rep?need.filter(k=>signed(rep.sig[k])).length:0;
  const head=`<h3>${y}년 ${+m}월 차량운행일지 보고</h3>${apprBox(['담 당','팀 장','사무국장','원 장'],rep?.sig,keys)}<p class="pgnote" style="margin-top:8px"><b>작성자:</b> ${esc(rep?.who||D.me.name)} &nbsp;&nbsp; <b>작성일:</b> ${today().replace(/-/g,'. ')}<br><b>첨부:</b> 차량별 운행 내역서 (${by.length}대)</p>`;
  const summary=`<div class="vh">1. 차량별 운행 요약</div><table><thead><tr><th style="width:18%">차량</th><th style="width:9%">운행</th><th style="width:14%">주행거리(km)</th><th style="width:15%">월말 누적(km)</th><th style="width:12%">주유량(L)</th><th style="width:16%">주유액(원)</th><th style="width:16%">정비액(원)</th></tr></thead><tbody>
   ${by.map(({v,r})=>{const s=tot(r);return `<tr><td><b>${esc(v.id)}</b> (${esc(v.nm)})</td><td class="r">${s.n}건</td><td class="r">${won(s.km)}</td><td class="r">${won(Math.max(...r.map(t=>+t.odo||0)))}</td><td class="r">${s.fl?s.fl.toFixed(1):''}</td><td class="r">${s.ft?won(s.ft):''}</td><td class="r">${s.mc?won(s.mc):''}</td></tr>`}).join('')||'<tr><td colspan="7" class="c">해당 월 운행 기록이 없습니다.</td></tr>'}
   <tr class="totrow"><th>합 계</th><th class="r">${all.n}건</th><th class="r">${won(all.km)}</th><th></th><th class="r">${all.fl?all.fl.toFixed(1):'0.0'}</th><th class="r">${won(all.ft)}</th><th class="r">${won(all.mc)}</th></tr></tbody></table>`;
  const detail=by.map(({v,r},i)=>{
    const chunks=[];for(let j=0;j<r.length;j+=25)chunks.push(r.slice(j,j+25));
    const vs=tot(r);
    return chunks.map((cr,ci)=>`<div class="pg land rep-det"><table><thead><tr class="th-sp"><th colspan="11"></th></tr><tr class="th-hd"><th colspan="11"><div class="pghd" style="margin-bottom:0"><b>${i+2}. ${esc(v.id)} (${esc(v.nm)}) 운행 내역</b><span>${y}년 ${+m}월${chunks.length>1?` · ${ci+1}/${chunks.length}`:''} · 총 ${vs.n}건 / ${won(vs.km)}km</span></div></th></tr><tr><th style="width:6%">일자</th><th style="width:14%">행선지</th><th style="width:14%">운행목적</th><th style="width:8%">주행(km)</th><th style="width:9%">누적(km)</th><th style="width:8%">운전자</th><th style="width:11%">동승자</th><th style="width:6%">주유(L)</th><th style="width:8%">주유액</th><th style="width:9%">정비내역</th><th style="width:7%">정비액</th></tr></thead><tbody>
    ${cr.map(t=>`<tr><td class="c">${md(t.d)}</td><td>${esc(t.dest)}</td><td>${esc(t.purp)}</td><td class="r">${t.bad?'확인 필요':won(t.dist)}</td><td class="r">${won(t.odo)}</td><td class="c">${esc(t.drv)}${String(t.drv_sig||'').startsWith('data:image/png;base64,')?`<img class="psig" alt="서명" src="${t.drv_sig}">`:''}</td><td>${esc(t.pax.join(', '))}</td><td class="r">${esc(t.fl)}</td><td class="r">${t.ft?won(t.ft):''}</td><td>${esc(t.mt)}</td><td class="r">${t.mc?won(t.mc):''}</td></tr>`).join('')}
    ${ci===chunks.length-1?`<tr class="totrow"><th colspan="3">차량 소계 (${vs.n}건)</th><th class="r">${won(vs.km)}</th><th></th><th></th><th></th><th class="r">${vs.fl?vs.fl.toFixed(1):''}</th><th class="r">${vs.ft?won(vs.ft):''}</th><th></th><th class="r">${vs.mc?won(vs.mc):''}</th></tr>`:''}</tbody></table></div>`).join('');
  }).join('');
  const repOpt=rep?(doneCnt===need.length?{txt:`결재 완료 (${doneCnt}/${need.length})`,dis:true}:{txt:`결재 진행중 (${doneCnt}/${need.length})`,dis:true}):{txt:'결재 올리기',fn:()=>openForm('rep',fM)};
  showPrint(`${y}년 ${+m}월 차량운행 보고서`,`<div class="pg land rep-sum">${head}${summary}</div>${detail}`,true,null,repOpt);
}


function repForm(ym){
  const [y,m]=ym.split('-');const rows=D.trips.filter(t=>t.d.startsWith(ym));
  const km=rows.reduce((s,t)=>s+(+t.dist||0),0);const sigKey='gw_mysig_'+D.me.name;
  const saved=String(store.get(sigKey)||'').startsWith('data:image/png;base64,')?store.get(sigKey):'';
  sh.innerHTML=`<h2>${y}년 ${+m}월 운행 보고서 결재 올리기</h2><p class="sub">담당자(${esc(D.me.name)}) 서명 후 팀장·사무국장·원장 결재함으로 올라가요.</p>
  <form class="f" id="F"><div class="msg">대상: ${y}년 ${+m}월 운행 <b>${rows.length}</b>건 · 총 <b>${won(km)}km</b></div>
  <fieldset><legend>담당자 서명</legend><div class="tsigw" id="rsigb"></div></fieldset>
  ${actions(false,'서명하고 결재 올리기')}</form>`;
  let mySig='',rPad=null;
  const draw=()=>{const box=$('#rsigb');rPad=null;
    if(mySig){box.innerHTML=`<div class="simg"><img alt="담당자 서명" src="${mySig}"></div><div class="sbtns"><button type="button" id="rsigRe">다시 서명</button></div>`;$('#rsigRe').onclick=()=>{mySig='';draw()};return}
    box.innerHTML=`<canvas id="rsig" aria-label="담당자 서명 칸"></canvas><div class="sbtns"><button type="button" id="rsigClr">지우기</button><button type="button" id="rsigMine">내 서명 불러오기</button>${saved?'<button type="button" id="rsigUse">이전 서명 불러오기</button>':''}</div>`;
    rPad=sigPad($('#rsig'));$('#rsigClr').onclick=()=>rPad&&rPad.clear();const mb=$('#rsigMine');mb.onclick=async()=>{mb.disabled=true;try{const s=await askOfficeSig();if(s){mySig=s;draw()}else toast('저장된 서명이 없어요. 아미고 왼쪽 아래 「내 서명」에서 먼저 등록해 주세요')}finally{mb.disabled=false}};const ub=$('#rsigUse');if(ub)ub.onclick=()=>{mySig=saved;draw()}};
  draw();$('#cx').onclick=close;
  $('#F').onsubmit=async ev=>{ev.preventDefault();
    const png=rPad&&rPad.dirty()?rPad.png():mySig;if(!png){toast('서명을 먼저 그려 주세요');return}
    store.set(sigKey,png);busy(true,'결재 올리는 중…');
    try{
      await saveRows([{kind:'report',row:{id:ym,ym,who:D.me.name,n:rows.length,km}}]);
      const r=await rpc('api_sign',{p_token:TOKEN,p_items:[{k:'r',id:ym,s:'stf'}],p_png:png});
      if(r.error)throw new Error(r.error);
      await load(true);close();printMonthly();toast('월간 보고서 결재를 올렸어요');
    }catch(er){toast((er.message||'').includes('BAD')?'수파베이스에 월간보고서 결재 SQL을 먼저 적용해 주세요':er.message)}finally{busy(false)}};
}

function printWorkYear(){
  const people=wWho?[wWho]:[...new Set(D.works.filter(w=>(w.d1||'').startsWith(wY)).map(w=>w.who))];
  const html=people.map(n=>{const s=staff(n);const r=D.works.filter(w=>w.who===n&&(w.d1||'').startsWith(wY)).sort((a,b)=>(a.d1+a.t1).localeCompare(b.d1+b.t1));
    const pages=[];for(let i=0;i<Math.max(1,r.length);i+=25)pages.push(r.slice(i,i+25));
    return pages.map((pr,pi)=>`<div class="pg"><h3>근무상황부</h3><p style="margin:0 0 8px">부서 : <b>${esc(s.d)}</b> &nbsp;&nbsp; 직급 : <b>${esc(s.p)}</b> &nbsp;&nbsp; 성명 : <b>${esc(n)}</b> <span style="float:right">${esc(wY)}년${pages.length>1?` (${pi+1}/${pages.length})`:''}</span></p>
    <table><thead><tr><th rowspan="2" style="width:9%">종별</th><th colspan="3">기간 또는 일시</th><th rowspan="2">사유</th><th colspan="3">결재</th></tr><tr><th style="width:13%">부터</th><th style="width:13%">까지</th><th style="width:11%">일수·시간</th><th style="width:9%">팀장</th><th style="width:9%">사무국장</th><th style="width:9%">원장</th></tr></thead><tbody>
    ${pr.map(w=>`<tr style="height:31px" data-w="${esc(w.id)}"><td class="c">${esc(w.kind)}</td><td class="c">${md(w.d1)} ${esc(w.t1)}</td><td class="c">${md(w.d2)} ${esc(w.t2)}</td><td class="c">${dur(w.d1,w.t1,w.d2,w.t2)}</td><td>${esc(w.why)}</td>${['tl','dir','ceo'].map(k=>`<td class="c">${psigS('w',w,k)}</td>`).join('')}</tr>`).join('')}
    ${'<tr style="height:31px"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(Math.max(0,25-pr.length))}</tbody></table></div>`).join('')}).join('');
  showPrint(`${wY}년 근무상황부${wWho?' · '+wWho:''}`,html||'<div class="pg"><p>기록이 없습니다.</p></div>',false);
}

function printOrder(o){
  const s=staff(o.who),y=o.d1.slice(0,4);const ck=b=>b?'☑':'☐';const c=k=>o.cost[k]||{};
  const sumA=COST.reduce((t,[k])=>t+(+c(k).a||0),0);const comp=[...o.comp,'','','',''].slice(0,4);
  const row=(n,mid,k)=>`<tr style="height:32px"><th>${n}</th><td colspan="3">${mid}</td><td class="r">${c(k).u?won(c(k).u):''}</td><td class="r">${c(k).a?won(c(k).a):''}</td><td></td><td></td></tr>`;
  const html=`<div class="pg"><p style="margin:0">제${esc(y)} - ${esc(o.no)} 호</p><h3 style="font-size:26px;letter-spacing:.05em">출장신청·명령서</h3>
  <p class="pgnote">※ 출장구분 : 기증/물류(기증관련업무, 창고작업 등), 국내(4시간 이상 소요되는 경우), 국외(미국굿윌연수 등)</p>
  <table style="margin-top:6px;table-layout:fixed"><colgroup><col style="width:9%"><col style="width:14%"><col style="width:11%"><col style="width:12%"><col style="width:12%"><col style="width:12%"><col style="width:15%"><col style="width:15%"></colgroup>
  <tr><th rowspan="2">출장자</th><th>소 속</th><th>직 위</th><th>성 명</th><th style="font-size:10px">여비일괄수령<br>동의서명</th><th>출장구분</th><td colspan="2">${ck(o.cat==='기증/물류')} 기증/물류 ${ck(o.cat==='국내')} 국내 ${ck(o.cat==='국외')} 국외</td></tr>
  <tr style="height:30px"><td class="c blue">${esc(s.d)}</td><td class="c blue">${esc(s.p)}</td><td class="c blue">${esc(o.who)}</td><td></td><th rowspan="2">출장기간</th><td colspan="2" class="blue">${esc(o.d1.replace(/-/g,'. '))} ${esc(o.t1)} 부터</td></tr>
  ${comp.map((n,i)=>{const x=staff(n);const right=[`<td colspan="2" class="blue">${esc(o.d2.replace(/-/g,'. '))} ${esc(o.t2)} 까지</td>`,`<th>명령일수</th><td colspan="2" class="blue">${dur(o.d1,o.t1,o.d2,o.t2)}</td>`,`<th>행 선 지<br>(경유지)</th><td colspan="2" class="blue">${esc(o.dest)}</td>`,`<th>출장목적</th><td colspan="2" class="blue">${esc(o.purp)}</td>`][i];
    return `<tr style="height:30px">${i===0?'<th rowspan="4">수 행<br>및<br>동행자</th>':''}<td class="c blue">${n?esc(x.d):''}</td><td class="c blue">${n?esc(x.p):''}</td><td class="c blue">${esc(n)}</td><td></td>${right}</tr>`}).join('')}
  <tr><th colspan="8" style="font-size:16px;letter-spacing:.4em;background:#fff">여 비 명 세<div style="font-size:12px;letter-spacing:0;font-weight:400">[ ${ck(o.tr==='관용차량')} 관용차량 ${ck(o.tr==='개인차량')} 개인차량 ${ck(o.tr==='대중교통')} 대중교통 ]${o.v?' · '+esc(vLabel(o.v)):''}</div></th></tr>
  <tr><th>종 별</th><th colspan="3">거리/등급</th><th>단 가</th><th>개 산 급</th><th>정 산 급<br><small>(정산시 기입)</small></th><th>비 고</th></tr>
  ${row('철도임',`${esc(c('rail').q)} ㎞ &nbsp; 일반 등 실비`,'rail')}${row('선 임',`${esc(c('ship').q)} ㎞ &nbsp; 등 실비`,'ship')}${row('자동차',`${esc(c('car').q)} ㎞ &nbsp; 연비 &nbsp; km/l`,'car')}${row('항공임','등 실비','air')}${row('식 비',`(식수) ${esc(c('meal').q)} 식`,'meal')}${row('숙박비',`(야수) ${esc(c('stay').q)} 야`,'stay')}${row('일 비',`(일수) ${esc(c('day').q)} 일`,'day')}
  <tr style="height:32px"><th colspan="4">합 &nbsp;&nbsp; 계</th><td></td><td class="r">${sumA?won(sumA):''}</td><td></td><td></td></tr>
  <tr style="height:32px"><th colspan="4">여비입금 계좌</th><td colspan="4" class="blue">${esc(o.acct)}</td></tr>
  <tr><td colspan="3" rowspan="2" class="c">신청자 성명 : <b>${esc(o.who)}</b> (서명)<br><br>위와 같이 출장을 신청하오니 허가하여 주시기 바랍니다.<br><br>${esc(y)}년 &nbsp; 월 &nbsp; 일</td><th rowspan="2">결<br>재</th><th>협조(인사)</th><th>팀 장</th><th>사무국장</th><th>원 장</th></tr>
  <tr style="height:70px">${['hr','tl','dir','ceo'].map(k=>`<td class="c">${psigS('o',o,k)}</td>`).join('')}</tr>
  <tr style="height:32px"><th>여비 지급일</th><td colspan="3">&nbsp; 년 &nbsp;&nbsp; 월 &nbsp;&nbsp; 일</td><th>지급액</th><td colspan="3">￦</td></tr></table></div>`;
  showPrint(`출장명령서 제${y}-${o.no}호`,html,false);
}

/* ===== 내손안의 굿윌 사무실 연결 =====
   ?sso=코드 : 사무실 앱이 보낸 한 번 쓰는 코드로 자동 로그인
   ?embed=1&tab=work|ord|ap|trip&sub=ot : 사무실 앱 안(iframe)에서 한 화면만 보여 줌(아래 탭바 숨김) */
const QS=new URLSearchParams(location.search),EMBED=QS.get('embed')==='1';
const postParent=n=>{if(EMBED)try{parent.postMessage({gwRoadbook:{pending:n,name:D&&D.me&&D.me.name}},location.origin)}catch(e){}};
(async()=>{
  const t=QS.get('tab');if(['trip','work','ord','ap','bd'].includes(t))tab=t;
  if(QS.get('sub')==='ot'){tab='work';wSub='ot'}else if(tab==='work')wSub='work';
  if(EMBED){document.documentElement.classList.add('embed');try{parent.addEventListener('scroll',fitOv,{passive:true});parent.addEventListener('resize',fitOv);addEventListener('resize',fitOv);fitOv();setTimeout(fitOv,800)}catch(e){}}
  const code=QS.get('sso');
  if(code){QS.delete('sso');history.replaceState(null,'',location.pathname+(QS.toString()?'?'+QS:'')+location.hash);
    try{const r=await rpc('api_sso',{p_code:code});
      if(r&&r.token){TOKEN=r.token;store.set('gw_token',TOKEN);store.set('gw_name',r.name)}else if(r&&r.error)toast(r.error)}catch(e){toast(e.message)}}
  load();
})();

}
/* 아래로 스크롤하면 + 버튼을 잠시 숨겨 목록 오른쪽 숫자를 가리지 않게 함 */
(()=>{let y=scrollY;addEventListener('scroll',()=>{const f=document.getElementById('fab');if(!f)return;const n=scrollY;if(n>y+6&&n>120)f.classList.add('hide');else if(n<y-6||n<=120)f.classList.remove('hide');y=n},{passive:true})})();
