"use strict";
const logo=`<svg width="34" height="36" viewBox="0 0 40 42" aria-hidden="true"><path d="m20 2 19 10-19 10L1 12Z" fill="#41dfc1"/><path d="m1 20 5-3 14 7.5L34 17l5 3-19 10Z" fill="#20baa6"/><path d="m1 28 5-3 14 7.5L34 25l5 3-19 10Z" fill="#268c95"/></svg>`;
function navs(){
 return [...(isConf()?[['calendar',t('截稿日历','Deadlines'),'calendar-days']]:[]),['chart',t('四象限分析','Scatter plot'),'chart-scatter'],['table',isConf()?t('会议总表','Directory'):t('期刊总表','Directory'),'table-2'],['score',isConf()?t('智能选会','Recommender'):t('智能选刊','Recommender'),'sliders-horizontal'],['fields',t('领域对比','Fields'),'chart-no-axes-combined'],['data',t('数据与版本','Data & versions'),'database']]
}
function header(){
 const c=isConf();
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.documentElement.dataset.theme=theme;
 document.title=t('计算机投稿指南','CS Venue Atlas')+' · '+groupName(state.group);
 $('top').innerHTML=`<div class="wrap headwrap"><button type="button" class="brand" data-do="home">${logo}<span>${t('计算机投稿指南','CS Venue Atlas')}</span></button><nav class="groupnav" aria-label="${t('切换目录','Collections')}">${CATS.map(g=>btn('group',groupName(g),'',g,'groupbtn '+(state.group===g?'active':''))).join('')}</nav>
 <div class="row toptools">${btn('favorites',`<span>${t('收藏','Saved')}</span>`+(fav.size?badgeCount(fav.size):''),'star','','utility',t('收藏夹','Saved'))}
 ${btn('compare',`<span>${t('对比','Compare')}</span>${badgeCount(compare.length)}`,'git-compare','','utility',t('横向对比','Compare venues'))}
 <i class="divider"></i>${ib('theme',theme==='dark'?'sun':'moon',theme==='dark'?t('切换浅色','Light theme'):t('切换深色','Dark theme'))}
 ${btn('lang',t('EN','中文'),'languages','','utility',t('English','简体中文'))}</div></div>`;
 $('heading').innerHTML=`<div class="titleblock"><h1>${({cs:t('计算机 SCI 期刊全景','Computer science journals'),multi:t('综合类 SCI 期刊全景','Multidisciplinary journals'),ccfj:t('CCF 推荐国际期刊','CCF journals'),conf:t('CCF 推荐国际会议','CCF conferences')})[state.group]}</h1><span class="date">${icon('refresh-cw',14)}${t('更新于','Updated')} ${text(db.meta.asOf)}</span></div>
 <div class="actions headacts"><button type="button" data-do="search" class="searchbox global">${icon('search',18)}<span>${t('搜索刊会、简称、ISSN','Search venues, ISSN')}</span><kbd>/</kbd></button>
 ${btn('export',t('导出数据','Export'),'download','','btn primary')}</div>`;
 $('tabs').innerHTML=navs().map(([k,label,i])=>btn('tab',label,i,k,'tab '+(k===state.tab?'active':''))).join('')+`<div class="push edition">${c||state.group==='ccfj'?t('CCF 第七版 · 2026','CCF · 7th ed. 2026'):t('JCR 2026 版 · 2025 指标','JCR 2026 · 2025 metrics')}</div>`;
 $('foot').innerHTML=`<span>${t('数据仅供投稿参考，当前收录状态与政策请以学会、出版社及 Clarivate 为准。','Verify indexing and policies with CCF, publishers and Clarivate before submitting.')}</span>${btn('tab',t('数据来源与口径','Sources & methodology'),'info','data','textbtn')}`
}
function kpis(){
 const a=members(),c=isConf(),total=a.length;
 function k(ic,head,n,unit,sub,cl){
  return `<div class="kpi panel ${cl}"><div class="kpih"><span>${head}</span>${icon(ic,18)}</div><div class="kpin">${n}<span>${unit}</span></div><div class="kpisub">${sub}</div></div>`
 }
 const qt=(codes)=>codes.map(s=>`<span><i class="dot ${cols[s]}"></i>${s} ${a.filter(v=>rankCode(v)===s).length}</span>`).join('');
 const ratio=fn=>a.filter(fn).length+' / '+total;
 const median=k=>meanMedian(a.map(v=>getVal(v,k)));
 const count=k=>a.filter(v=>defined(getVal(v,k))).length;
 const times=n=>a.filter(v=>getD(v).schedule.active.length&&getD(v).until<=n).length;
 const size=t(c?'个':'本',c?'events':'journals');
 if(c){
  $('kpis').innerHTML=k('presentation',t('收录会议','Conferences'),total,size,qt(['A','B','C']),'t1')+
  k('calendar-check-2',t('尚有全文截止','Upcoming deadlines'),a.filter(v=>getD(v).schedule.future.length).length,size,t('明确截稿日 ','Known dates ')+ratio(v=>getD(v).schedule.last),'t2')+
  k('alarm-clock',t('30 天内可新投','Due in 30 days'),times(30),size,t(`近 7 天有 ${times(7)} 个`,`Within 7 days · ${times(7)}`),'t4')+
  k('chart-pie',t('最近录用率中位数','Median acceptance'),pct(median('rate')),'',t('有记录 ','Available ')+count('rate')+' / '+total,'t3')+
  k('layers',t('CCF 领域','CCF fields'),fieldList().length,t('个','fields'),t('第七版 · 2026 年','7th edition · 2026'),'t5')
 }else{
  const sa=a.filter(v=>defined(getD(v).vol)&&defined(v.pubs?.[0])),s0=sum(sa.map(v=>v.pubs[0])),s1=sum(sa.map(v=>getD(v).vol));
  $('kpis').innerHTML=k('library-big',t('收录期刊','Journals'),fmt(total),size,qt(['Q1','Q2','Q3','Q4']),'t1')+
   k('files',t('2025 年发文量','2025 works'),fmt(sum(a.map(v=>getD(v).vol))),t('篇',''),t('较 2022 年 ','vs. 2022 ')+growth(s0?100*(s1/s0-1):null),'t2')+
   k('timer',t('初审天数中位数','Median first decision'),fmt(median('firstDays')),t('天','days'),t('有数据 ','Available ')+count('firstDays')+' / '+total,'t4')+
   k('chart-pie',t('录用率中位数','Median acceptance'),pct(median('rate')),'',t('有数据 ','Available ')+count('rate')+' / '+total,'t3')+
   k('chart-no-axes-combined',t('2026 年至今发文量','2026 works to date'),fmt(sum(a.map(v=>getD(v).latest))),t('篇',''),t('覆盖 ','Coverage ')+count('latest')+' / '+total+t(' 本',' sources'),'t5')
 }
}
function render(keep=false){
 const px=scrollY;
 $('tip').hidden=true;header();kpis();
 $('view').innerHTML=({chart:chartPage,table:viewTable,calendar,score:scorePage,fields:domains,data:dataPage})[state.tab]();
 if(state.tab==='chart')drawPlot();
 if(state.tab==='table')fillTable();
 if(state.tab==='score')fillScores();
 if(state.tab==='calendar')fillCal();
 if(keep)scrollTo(0,px);
 const curr=$('tabs').querySelector('.active'),g=$('top').querySelector('.groupbtn.active');
 if(curr)curr.parentElement.scrollLeft=Math.max(0,curr.offsetLeft-110);
 if(g)g.parentElement.scrollLeft=Math.max(0,g.offsetLeft-110);
 try{history.replaceState(null,'','#'+state.group+'/'+state.tab)}catch{}
}
function changeTab(k){state.tab=k;render();scrollTo(0,0)}
function goTable(ids=[],name='',filters={}){
 state.filters={...fltDefaults(),only:ids,mode:name,...filters};state.page=1;changeTab('table')
}
function finder(mode='search'){
 const favs=mode==='favorites',cmp=mode==='compare-search';
 showDialog(mode,favs?t('我的收藏','Saved venues'):cmp?t('添加对比','Add to comparison'):t('检索全部刊会','Search all venues'),`<div class="searchbox fullsearch">${icon('search',19)}<input id="quick" type="search" autocomplete="off" placeholder="${t('输入名称、简称、领域或 ISSN','Name, acronym, field or ISSN')}" aria-label="${t('全局搜索','Global search')}"></div><div id="quickres"></div>`,'find');
 showResults();$('quick').focus()
}
function showResults(){
 const q=$('quick').value.trim(),favs=modal.type==='favorites',cmp=modal.type==='compare-search';
 const a=db.venues.filter(v=>(!favs||fav.has(v.id))&&searchRank(v,q)).sort((a,b)=>searchRank(b,q)-searchRank(a,q)||Number(b.scopes.includes(state.group))-Number(a.scopes.includes(state.group))||Number(fav.has(b.id))-Number(fav.has(a.id))||((b.jif||0)-(a.jif||0)));
 $('quickres').innerHTML=(a.length?`<div class="toolbar"><span class="sub">${t('匹配 '+a.length+' 项',a.length+' matches')}</span>${favs?btn('fav-export',t('导出收藏','Export saved'),'download','','textbtn'):''}</div>`:'')+a.slice(0,favs?a.length:45).map(v=>miniRow(v,`<div class="row">${!cmp?favBtn(v):''}${cmpBtn(v,true)}</div>`)).join('')+(a.length?'':blank(favs&&!q?t('还没有收藏','Nothing saved yet'):t('没有匹配的刊会','No matches'),favs?t('点击星标收藏期刊或会议。','Use a star to save a venue.'):''))
}
function updatedButtons(id){
 header();
 const m=modal.type,v=byId.get(id);
 for(const sel of ['fav','cmp']){
  all(`[data-do="${sel}"]`).filter(x=>x.dataset.id===id).forEach(el=>{el.outerHTML=sel==='fav'?favBtn(v,el.classList.contains('btn')):cmpBtn(v,el.classList.contains('iconbtn'))})
 }
 if(m==='favorites'||m==='compare-search')showResults();
 if(m==='compare')showCompare();
 if(state.tab==='table'&&state.filters.fav)fillTable()
}
function toggleSaved(id,type){
 if(type==='fav'){if(fav.has(id))fav.delete(id);else fav.add(id);saveLocal('fav',[...fav])}
 else{
  if(compare.includes(id))compare=compare.filter(i=>i!==id);
  else if(compare.length>=5)return toast(t('最多同时对比 5 项','Compare up to five venues'));
  else compare.push(id);
  saveLocal('compare',compare)
 }
 updatedButtons(id)
}
function exportMenu(){
 showDialog('export',t('导出数据','Export data'),`<div class="exportmenu">
 ${[['xlsx-current',groupName(state.group)+' · '+members().length,t('当前目录','Current directory'),'file-spreadsheet'],
 ['xlsx-all',t('全部期刊与会议','Entire catalog'),t('Excel · 含分区、截止轮次、录用历史和来源','Excel with metrics, sources, rounds and acceptance history'),'table-2'],
 ['json',t('完整 JSON 快照','JSON snapshot'),t('包含全部结构化字段，可用于恢复','Complete structured catalog for restore'),'file-json'],
 ['backup',t('个人备份','Private backup'),t('含数据、收藏、对比和笔记，仅保存在本机','Local download with saved venues and notes'),'archive']].map(([k,n,d,i])=>`<button class="exportitem" data-do="${k}">${icon(i,21)}<span><b>${n}</b><small>${d}</small></span>${icon('download')}</button>`).join('')}</div>`)
}
function act(action,id,el){
 const c=state.chart;
 switch(action){
 case 'home':state=defaultState();render();scrollTo(0,0);break;
 case 'group':if(state.group!==id){state=defaultState(id);render();scrollTo(0,0)}break;
 case 'tab':changeTab(id);break;
 case 'lang':lang=lang==='zh'?'en':'zh';saveLocal('language',lang);render(true);break;
 case 'theme':theme=theme==='dark'?'light':'dark';saveLocal('theme',theme);header();break;
 case 'search':case 'favorites':case 'compare-search':finder(action);break;
 case 'fav':case 'cmp':toggleSaved(id,action);break;
 case 'compare':showCompare();break;
 case 'clear-compare':compare=[];saveLocal('compare',[]);dismiss();render(true);break;
 case 'full':full(id);break;
 case 'locate':{
  const v=byId.get(id);if(!v)break;dismiss();
  if(!v.scopes.includes(state.group))state=defaultState(v.scopes[0]);
  state.focus=id;state.chart=defaultState().chart;
  const available=views().findIndex(m=>defined(getVal(v,m[1]))&&defined(getVal(v,m[2])));
  if(available>=0){state.chart.view=available;changeTab('chart')}
  else goTable([v.id],cleanAbbr(v));break
 }
 case 'close':dismiss();break;
 case 'chart-rank':c.rank=c.rank===id?'':id;render(true);break;
 case 'chart-mode':c.view=Number(id);render(true);break;
 case 'expand':c.full=!c.full;render(true);break;
 case 'chart-reset':state.chart=defaultState().chart;render(true);break;
 case 'bubble':selectPoint(id);break;
 case 'zone':case 'plotted':{
  const {m,data}=chartData(),vs=data.filter(x=>action==='plotted'||x.zone===+id);
  if(!vs.length)return toast(t('该象限没有样本','No entries in this quadrant'));
  goTable(vs.map(p=>p.v.id),action==='plotted'?m[0]:m[6][id],{area:c.area});break}
 case 'domain':goTable([], '',state.group==='multi'?{q:id}:{area:id});break;
 case 'sort':state.asc=state.sortKey===id?!state.asc:['firstDays','reviewDays','acceptDays','q','ccf','name','deadline','apcUsd','xr','cas'].includes(id);state.sortKey=id;state.page=1;fillTable();break;
 case 'filter-reset':state.filters=fltDefaults();state.page=1;state.sortKey=isConf()?'ccf':'jif';state.asc=isConf();render(true);break;
 case 'unzone':state.filters.only=[];render(true);break;
 case 'toggle-extra':state.expanded=!state.expanded;render(true);break;
 case 'page':state.page=+id;fillTable();$('results').scrollIntoView({block:'nearest'});break;
 case 'cal-status':state.calendar=id;state.calMonth='';state.calShow=42;render(true);break;
 case 'cal-reset':Object.assign(state,{calArea:'',calGrade:'',calMonth:'',calShow:42,calText:''});render(true);break;
 case 'load-cal':state.calShow+=42;fillCal();break;
 case 'ics':{const [k,u]=id.split('|'),v=byId.get(k);calendarFile([{v,x:getD(v).schedule.all.find(x=>x.utc===u)}]);break}
 case 'cal-ics':calendarFile(calEntries());break;
 case 'score-reset':state.score=weightDefaults();render(true);break;
 case 'preset':state.score.w=presets()[+id][1].slice();state.score.preset=+id;state.score.target=+id===2&&isConf()?14:state.score.target;render(true);break;
 case 'score-more':state.scoreCount+=20;fillScores();break;
 case 'export':exportMenu();break;
 case 'xlsx-current':exportExcel(members(),state.group);dismiss();break;
 case 'xlsx-all':exportExcel(db.venues,'all');dismiss();break;
 case 'fav-export':exportExcel(db.venues.filter(v=>fav.has(v.id)),'favorites');break;
 case 'export-compare':exportExcel(compare.map(i=>byId.get(i)).filter(Boolean),'compare');break;
 case 'export-filter':exportExcel(filteredList(),'filtered');break;
 case 'score-export':{const a=scores();exportExcel(a.map(r=>r.v),'ranking',a);break}
 case 'domain-export':exportFields();break;
 default:manage(action,id,el)
 }
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-do]');
 if(trigger){e.preventDefault();act(trigger.dataset.do,trigger.dataset.id||'',trigger)}
 if(e.target===$('dialog')){
  const b=$('dialog').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
 }
});
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset,v=el.type==='checkbox'?el.checked:el.value;
 if(el.id==='quick')return showResults();
 if(k.switch==='venue')return selectPoint(v);
 if(k.note){notes[k.note]=v;if(!saveLocal('notes',notes))toast(t('笔记暂存至当前页面，请导出个人备份','Notes held in this tab. Export a backup.'));return}
 if(k.filter){state.filters[k.filter]=v;state.page=1;fillTable()}
 if(k.chart){state.chart[k.chart]=v;render(true);if(k.chart==='area')document.querySelector('[data-chart="area"]')?.focus({preventScroll:true})}
 if(k.list){state.per=+v;state.page=1;fillTable()}
 if(k.cal){state[k.cal]=v;state.calShow=42;fillCal()}
 if(k.score){state.score[k.score]=v;state.scoreCount=20;fillScores()}
 if(k.weight!==undefined){state.score.w[+k.weight]=+v;state.score.preset=-1;fillScores()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!$('dialog').open&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.nodeName)){e.preventDefault();finder()}
 if(e.key==='Escape'&&state.chart.full&&!$('dialog').open){state.chart.full=false;render(true)}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&e.target.matches('.bubble')){
  const nodes=all('.bubble'),i=nodes.indexOf(e.target);e.preventDefault();const next=nodes[(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+nodes.length)%nodes.length];next.focus({preventScroll:true});const b=next.getBoundingClientRect();bubbleTip(next,b.left,b.top)
 }
 if(e.key==='Enter'&&e.target.id==='quick'){const r=$('quickres').querySelector('[data-do="full"]');if(r)full(r.dataset.id)}
 if(['Enter',' '].includes(e.key)&&e.target.matches('.bubble')){e.preventDefault();selectPoint(e.target.dataset.id)}
});
document.addEventListener('pointermove',e=>{const p=e.target.closest('.bubble');if(!p||e.pointerType==='touch')$('tip').hidden=true;else bubbleTip(p,e.clientX,e.clientY)});
window.addEventListener('scroll',()=>{$('tip').hidden=true},{passive:true});
window.addEventListener('resize',()=>{if(state.tab==='chart')requestAnimationFrame(drawPlot)});
$('dialog').addEventListener('close',()=>{modal={type:''};pending=null});
function initial(){
 const [g,k]=location.hash.slice(1).split('/');state=defaultState(CATS.includes(g)?g:'cs');
 if(navs().some(a=>a[0]===k))state.tab=k;
 derive();render()
}
window.addEventListener('hashchange',initial);
initial();
loadSavedCatalog();
setInterval(()=>{if(document.hidden||!isConf())return;derive();kpis();if(state.tab==='calendar')fillCal();if(state.tab==='table')fillTable()},60000)

