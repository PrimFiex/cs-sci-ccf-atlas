"use strict";
const $=id=>document.getElementById(id), all=(selector,ctx=document)=>Array.from(ctx.querySelectorAll(selector));
const raw=window.ATLAS_DATA, memory=new Map(), keyPrefix="cs-atlas-1/";
function readLocal(key,d){try{return JSON.parse(localStorage.getItem(keyPrefix+key))??d}catch{return memory.get(key)??d}}
function saveLocal(k,v){try{localStorage.setItem(keyPrefix+k,JSON.stringify(v));return true}catch{memory.set(k,v);return false}}
function removeLocal(k){try{localStorage.removeItem(keyPrefix+k)}catch{}memory.delete(k)}
let lang=readLocal('language','zh'),theme=readLocal('theme','dark'),db=raw;
const t=(zh,en)=>lang==='zh'?zh:en;
const text=v=>String(v??"").replace(/[<>&"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const defined=v=>typeof v==='number' && Number.isFinite(v);
const nf=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const fmt=(n,d)=>!defined(n)?'—':d!=null?n.toFixed(d):nf.format(n);
const pct=(n,d=1)=>defined(n)?`${fmt(n,d)}%`:'—';
const up=(n,d=1)=>!defined(n)?'—':(n>0?'+':'')+pct(n,d);
const days=n=>defined(n)?fmt(n)+t(' 天',' d'):'—';
const val=(n,s='')=>n!=null&&n!==''?text(n)+s:'—';
const meanMedian=a=>{a=a.filter(defined).slice().sort((a,b)=>a-b);let m=a.length>>1;return a.length?(a.length%2?a[m]:(a[m]+a[m-1])/2):null};
const sum=a=>a.filter(defined).reduce((a,b)=>a+b,0);
const uniq=a=>Array.from(new Set(a.filter(Boolean)));
const norm=s=>String(s??"").normalize("NFKD").toLowerCase().replace(/&/g,"and").replace(/[\s\p{M}\p{P}\p{S}]+/gu,"");
const icon=(k,size=17)=>`<svg class="icon i-${k}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${window.SYMS[k]||''}</svg>`;
const urlok=u=>typeof u=='string'&&/^https?:\/\/[^\s<>"']+$/i.test(u);
const link=(u,label,ic='',cls='link')=>urlok(u)?`<a target="_blank" rel="noopener noreferrer" class="${cls}" href="${text(u)}">${ic?icon(ic,16):''}${text(label)}</a>`:'';
function btn(action,label,it='',arg='',cls='btn',tooltip=''){
 return `<button type="button" class="${cls}" data-do="${action}" data-id="${text(arg)}"${tooltip?` title="${text(tooltip)}" aria-label="${text(tooltip)}"`:''}>${it?icon(it):''}${label}</button>`
}
const ib=(a,i,h,id='',extra='')=>btn(a,'',i,id,'iconbtn '+extra,h);
const opt=(a,val)=>a.map(([v,l])=>`<option value="${text(v)}" ${String(v)===String(val)?'selected':''}>${text(l)}</option>`).join('');
const pick=(key,items,v,label,cls='',type='filter')=>`<div class="select ${cls}"><select aria-label="${text(label)}" title="${text(label)}" data-${type}="${key}">${opt(items,v)}</select>${icon('chevron-down',15)}</div>`;
const input=(k,v,ph,type='text',as='filter',extra='')=>`<input type="${type}" value="${text(v??'')}" placeholder="${text(ph)}" aria-label="${text(ph)}" data-${as}="${k}" ${extra}>`;
const tag=(l,col='muted')=>l?`<span class="tag ${col}">${text(l)}</span>`:'';
const cols={Q1:'t1',Q2:'t2',Q3:'t3',Q4:'t4',A:'t1',B:'t2',C:'t3'};
const grade=(v,p='')=>v?tag(p+v,cols[v]||'muted'):'';
const cleanAbbr=v=>v.abbr||v.jcrAbbr||v.name;
const brief=(s,n=32)=>String(s||'').length>n?s.slice(0,n-1)+'…':s;
const asMoney=n=>defined(n)?(n===0?t('无 APC','No APC'):'$'+fmt(n)):'—';
function oaLabel(k){return ({Hybrid:t('混合 OA','Hybrid'),Open:t('开放获取','Open access'),Subscription:t('订阅制','Subscription'),Diamond:t('钻石 OA','Diamond OA')})[k]||k||'—'}
const CS={
 'COMPUTER SCIENCE, ARTIFICIAL INTELLIGENCE':['人工智能','Artificial intelligence'],
 'COMPUTER SCIENCE, INFORMATION SYSTEMS':['信息系统','Information systems'],
 'COMPUTER SCIENCE, INTERDISCIPLINARY APPLICATIONS':['跨学科应用','Interdisciplinary applications'],
 'COMPUTER SCIENCE, THEORY & METHODS':['理论与方法','Theory & methods'],
 'COMPUTER SCIENCE, SOFTWARE ENGINEERING':['软件工程','Software engineering'],
 'COMPUTER SCIENCE, HARDWARE & ARCHITECTURE':['硬件与体系结构','Hardware & architecture'],
 'COMPUTER SCIENCE, CYBERNETICS':['控制论','Cybernetics'],
 'MULTIDISCIPLINARY SCIENCES':['综合性科学','Multidisciplinary sciences']
};
const CCF={
 '计算机体系结构/并行与分布计算/存储系统':['体系结构与并行计算','Architecture, parallel & distributed systems'],
 '计算机网络':['计算机网络','Computer networks'],
 '网络与信息安全':['网络与信息安全','Security & privacy'],
 '软件工程/系统软件/程序设计语言':['软件工程与程序设计','Software & programming languages'],
 '数据库/数据挖掘/内容检索':['数据库、数据挖掘与检索','Databases, data mining & IR'],
 '计算机科学理论':['计算机科学理论','Theoretical computer science'],
 '计算机图形学与多媒体':['图形学与多媒体','Graphics & multimedia'],
 '人工智能':['人工智能','Artificial intelligence'],
 '人机交互与普适计算':['人机交互与普适计算','HCI & ubiquitous computing'],
 '交叉/综合/新兴':['交叉、综合与新兴','Interdisciplinary & emerging']
};
const fieldName=n=>CS[n]||CCF[n]?t(...(CS[n]||CCF[n])):n||'—';
const groupName=g=>({cs:t('计算机 SCI','Computer SCI'),multi:t('综合 SCI','General SCI'),ccfj:t('CCF 期刊','CCF journals'),conf:t('CCF 会议','CCF conferences')})[g];
const CATS=['cs','multi','ccfj','conf'], isConf=()=>state.group==='conf';
const rankCode=v=>v.kind==='c'?v.ccf:v.q;
const years=[2022,2023,2024,2025,2026];
const stamp=(x,hm=false)=>{let u=Date.parse(x);return Number.isFinite(u)?new Date(u+8*36e5).toISOString().slice(0,hm?16:10).replace('T',' '):'—'};
const fullDate=x=>stamp(x,true);
const dtScope=()=>t('北京时间','UTC+8');
const fltDefaults=()=>({area:'',q:'',ccf:'',cas:'',xr:'',pub:'',text:'',speed:'',rate:'',count:'',growth:'',words:'',pages:'',apc:'',oa:'',fav:false,start:'',end:'',year:'',time:'',qtype:'',only:[],mode:''});
const weightDefaults=()=>({w:[35,25,15,15,10],preset:0,q:'',area:'',ccf:'',cas:'',oa:'',days:'',words:'',pages:'',apc:'',target:45,accept:'',strict:false,onlyOpen:false,require:false,extra:'',index:''});
function defaultState(group='cs'){
 return {group,tab:group==='conf'?'calendar':'chart',chart:{view:0,area:'',rank:'',log:true,full:false,labels:true},filters:fltDefaults(),sortKey:group==='conf'?'ccf':'jif',asc:group==='conf',page:1,per:25,score:weightDefaults(),focus:null,expanded:false,calendar:'upcoming',calArea:'',calGrade:'',calText:'',calMonth:'',calShow:42,scoreCount:20}
}
let state=defaultState(),fav=new Set(readLocal('fav',[])),compare=readLocal('compare',[]),notes=readLocal('notes',{}),derived=new Map(),byId=new Map(),groupLists={},modal={type:''},toastTimer;
function schedule(v){
 const a=[...(v.event?.deadlines||[])].filter(x=>Number.isFinite(Date.parse(x.utc))).sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc)),now=Date.now();
 const future=a.filter(x=>Date.parse(x.utc)>=now),active=future.filter(x=>!x.abstractUtc||Date.parse(x.abstractUtc)>=now);
 return {all:a,future,active,next:active[0]||future[0]||null,last:a.at(-1),blocked:!!future.length&&!active.length}
}
function derive(){
 byId=new Map(db.venues.map(v=>[v.id,v]));groupLists=Object.fromEntries(CATS.map(g=>[g,db.venues.filter(v=>v.scopes.includes(g))]));
 derived.clear();
 for(const v of db.venues){
  const y=v.pubs||[],a=(v.acceptance||[])[0]||{},q=schedule(v),stampMs=Date.parse(q.next?.utc);
  const fields=uniq([...(v.subjects||[]).map(r=>r[0]),...(v.ccfAreas||[])]);
  const names=[v.name,v.abbr,v.jcrAbbr,v.ccfName,v.ccfAbbr,v.aliases,v.former,v.formerAbbr,v.issn,v.eissn,v.publisher,v.publisherRaw,v.event?.place,...fields,...fields.flatMap(k=>CS[k]||CCF[k]||[])];
  derived.set(v.id,{search:names.map(norm).filter(Boolean).join('|'),key:[v.name,v.abbr,v.ccfAbbr,v.issn,v.eissn,v.jcrAbbr,v.formerAbbr].map(norm).filter(Boolean),
   vol:y[3],latest:y[4],growth:y[0]>0&&defined(y[3])?100*(y[3]/y[0]-1):null,rate:v.kind==='c'?a.rate:v.acceptRate,rateYear:a.year,submitted:a.submitted,accepted:a.accepted,deadline:Number.isFinite(stampMs)?stampMs:null,until:Number.isFinite(stampMs)?Math.max(0,Math.ceil((stampMs-Date.now())/864e5)):null,schedule:q});
 }
}
const getD=v=>derived.get(v.id)||{}, members=()=>groupLists[state.group]||[];
function areas(v,g=state.group){
 if(g==='conf'||g==='ccfj')return v.ccfAreas||[];
 const sub=(v.subjects||[]).map(r=>r[0]);
 return g==='multi'?sub.filter(k=>k==='MULTIDISCIPLINARY SCIENCES'):sub.filter(k=>k.startsWith('COMPUTER SCIENCE'));
}
function fieldList(group=state.group){return uniq((groupLists[group]||[]).flatMap(v=>areas(v,group))).sort((a,b)=>Object.keys({...CS,...CCF}).indexOf(a)-Object.keys({...CS,...CCF}).indexOf(b))}
function fieldOpts(g=state.group){return [['',t('全部领域','All fields')],...fieldList(g).map(k=>[k,fieldName(k)])]}
function quarter(v,field=''){const r=field&&(v.subjects||[]).find(r=>r[0]===field);return r?(r[1]?.startsWith('Q')?r[1]:null):v.q}
function getVal(v,k,area=''){
 if(k==='q')return quarter(v,area);
 return Object.hasOwn(v,k)?v[k]:getD(v)[k]
}
function ordered(a,k,asc=false,area=''){
 return [...a].sort((v,w)=>{
  const x=getVal(v,k,area),y=getVal(w,k,area);
  if(x==null||y==null)return (x==null)-(y==null);
  const r=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'en',{numeric:true});
  return (asc?r:-r)||v.name.localeCompare(w.name,'en')
 })
}
function searchRank(v,query){
 const s=norm(query),d=getD(v);
 if(!s)return 1;
 if(d.key.includes(s))return 110;
 if(norm(v.aliases).includes(s))return 90;
 if(d.key.some(x=>x.startsWith(s)))return 70;
 if(d.key.some(x=>x.includes(s)))return 60;
 if(d.search.includes(s))return 40;
 return query.trim().split(/\s+/).every(x=>d.search.includes(norm(x)))?15:0
}
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('shown'),2800)}
function showDialog(type,head,html,cls='',data={}){
 const d=$('dialog'),already=d.open;
 modal={type,...data};d.className=cls;
 d.innerHTML=`<div class="modal-head"><h2>${head}</h2>${ib('close','x',t('关闭','Close'))}</div><div class="modal-body">${html}</div>`;
 if(!already)d.showModal();d.scrollTop=0;
}
function dismiss(){if($('dialog').open)$('dialog').close();modal={type:''}}
function blank(a,b='',button=''){return `<div class="blank">${icon('search-x',30)}<strong>${text(a)}</strong><p>${text(b)}</p>${button}</div>`}
function explain(s){return `<div class="info">${icon('info',15)}<span>${s}</span></div>`}
function metricBox(k,v,c=''){return `<div class="metric ${c}"><small>${k}</small><b>${v}</b></div>`}
function badgeCount(a){return `<span class="count">${a}</span>`}

