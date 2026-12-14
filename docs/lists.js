"use strict";
const check=(k,v,label,attr='filter')=>`<label class="ck"><input data-${attr}="${k}" type="checkbox" ${v?'checked':''}>${label}</label>`;
const field=(l,inpt)=>`<label class="formfield"><span>${l}</span>${inpt}</label>`;
const gradeOpts=()=>[['',t('CCF 全部','Any CCF')],...['A','B','C'].map(k=>[k,'CCF '+k]),['AB','CCF A + B'],['rated',t('仅 CCF','CCF only')]];
const qOpts=()=>[['',t('全部分区','All quartiles')],...['Q1','Q2','Q3','Q4'].map(k=>[k,k]),['Q12','Q1 + Q2'],['Q34','Q3 + Q4']];
const zoneOpts=prefix=>[['',prefix+t('不限',' · all')],...[1,2,3,4].map(x=>[''+x,prefix+' '+x+t(' 区','')]),['12',prefix+' 1 + 2'],['top',prefix+' TOP']];
const gradeOK=(v,c)=>!c||c==='rated'&&!!v.ccf||!!v.ccf&&c.includes(v.ccf);
const qOK=(v,q,area)=>!q||!!quarter(v,area)&&q.includes(quarter(v,area).slice(-1));
const zoneOK=(v,k,z)=>!z||(z==='top'?v[k+'Top']===true:v[k]!=null&&z.includes(v[k]));
function meets(v,f){
 const d=getD(v);
 if(f.area&&!areas(v).includes(f.area)||!gradeOK(v,f.ccf)||!qOK(v,f.q,f.area)||!zoneOK(v,'cas',f.cas)||!zoneOK(v,'xr',f.xr)||f.pub&&f.pub!==v.publisher||f.oa&&v.oa!==f.oa||f.fav&&!fav.has(v.id))return false;
 if(f.text&&!searchRank(v,f.text))return false;
 if(f.only?.length&&!f.only.includes(v.id))return false;
 for(const [val,limit,dir] of [[v.firstDays,f.speed||f.days,1],[d.rate,f.rate||f.accept,-1],[d.vol,f.count,-1],[d.growth,f.growth,-1],[v.apcUsd,f.apc,1],[v.wordLimit,v.wordUnlimited?'':f.words,-1],[v.pageLimit,f.pages,-1]]){
  if(limit!==undefined&&limit!==''&&(!defined(val)||(val-Number(limit))*dir>0))return false
 }
 if(f.year&&v.event?.year!=f.year)return false;
 if(f.time==='up'&&!d.schedule.active.length||f.time==='past'&&(!d.schedule.last||d.schedule.next)||f.time==='none'&&d.schedule.last||f.time==='blocked'&&!d.schedule.blocked)return false;
 if(Number(f.time)>0&&(!d.schedule.active.length||d.until>Number(f.time)))return false;
 if(f.index&&!v.idx?.includes(f.index))return false;
 return true
}
function filteredList(){
 let rows=members().filter(v=>meets(v,state.filters));
 rows=ordered(rows,state.sortKey,state.asc,state.filters.area);
 if(state.filters.text)rows.sort((a,b)=>searchRank(b,state.filters.text)-searchRank(a,state.filters.text));
 return rows
}
function viewTable(){
 const f=state.filters,c=isConf(),a=members(),expand=state.expanded;
 const p=(k,options,l,cls='')=>pick(k,options,f[k],l,cls);
 const numeric=(k,prompt)=>field(prompt,input(k,f[k],t('不限','Any'),'number','filter','min="0" inputmode="numeric"'));
 const multiple=(arr,unit)=>arr.map(n=>[n,unit(n)]);
 return `<section class="panel directory"><div class="filters">
 <div class="filterrow"><div class="searchbox">${icon('search')}${input('text',f.text,c?t('搜索会议、简称、城市','Name, acronym, city'):t('搜索刊名、简称、ISSN','Title, abbreviation, ISSN'),'search')}</div>
 ${state.group!=='multi'?p('area',fieldOpts(),t('研究领域','Field'),'area-pick'):''}
 ${!c?p('q',qOpts(),t('JCR 分区','JCR quartile')):''}
 ${p('ccf',gradeOpts(),t('CCF 等级','CCF rank'))}
 ${c?p('time',[['',t('所有截止状态','All deadlines')],['up',t('可新投','Future deadlines')],['30',t('30 天内','Within 30 days')],['90',t('90 天内','Within 90 days')],['blocked',t('摘要已过','Abstract closed')],['past',t('已截止','Closed')],['none',t('待公布','TBA')]],t('截稿状态','Deadline status')):p('cas',zoneOpts(t('中科院','CAS')),t('中科院分区','CAS'))}
 ${btn('toggle-extra',t('更多筛选','Filters'),'sliders-horizontal','','btn '+(expand?'accent':''))}
 ${btn('filter-reset',t('重置','Reset'),'rotate-ccw','','textbtn')}</div>
 ${expand?`<div class="filterrow more">${field(t('出版 / 主办方','Publisher'),p('pub',[['',t('全部','Any')],...uniq(a.map(v=>v.publisher)).sort().map(v=>[v,v])],t('出版 / 主办方','Publisher'),'short'))}
 ${c?field(t('举办年份','Year'),p('year',[['',t('全部年份','Any year')],...uniq(a.map(v=>v.event?.year)).sort().reverse().map(x=>[x,x])],t('会议年份','Year'))):`
 ${field(t('新锐分区','Xinrui'),p('xr',zoneOpts(t('新锐','XR')),t('新锐分区','Xinrui')))}
 ${field(t('出版模式','Model'),p('oa',[['',t('不限','Any')],...uniq(a.map(v=>v.oa)).map(x=>[x,oaLabel(x)])],t('出版模式','Model')))}
 ${field(t('初审天数','First decision'),p('speed',[['',t('不限','Any')],...multiple([7,14,30,60],n=>'≤ '+days(n))],t('初审天数','Days')))}
 ${field(t('2025 发文量','2025 volume'),p('count',[['',t('不限','Any')],...multiple([50,100,300,500,1000],n=>'≥ '+n)],t('发文量','Volume')))}
 ${field(t('2022–25 增幅','Growth'),p('growth',[['',t('不限','Any')],...multiple([0,20,50,100],n=>'≥ '+n+'%')],t('增幅','Growth')))}
 ${numeric('apc',t('APC 上限 (USD)','APC cap (USD)'))}${numeric('words',t('稿件词数','Manuscript words'))}${numeric('pages',t('稿件页数','Pages'))}
 ${state.group==='ccfj'?field(t('收录','Index'),p('index',[['',t('不限','Any')],['SCIE','SCIE'],['ESCI','ESCI'],['SSCI','SSCI']],t('收录','Index'))):''}`}
 ${field(t('录用率','Acceptance'),p('rate',[['',t('不限','Any')],['0',t('有数据','Available')],...multiple([10,15,20,25,30,40],n=>'≥ '+n+'%')],t('录用率','Acceptance')))}
 </div><small class="sub">${t('设置数值门槛后，未披露对应指标的刊会将被排除。页数与词数分别判断，不做换算。','Numeric limits exclude entries lacking that metric. Pages and words are evaluated separately.')}</small>`:''}
 </div><div class="toolbar"><div class="row"><b id="number"></b>${f.only?.length?btn('unzone',text(f.mode)+' ×','','','chip active'):''}${check('fav',f.fav,t('仅收藏','Saved'))}</div>
 <div class="row push">${btn('new',c?t('新增会议','Add conference'):t('新增期刊','Add journal'),'plus','','textbtn')}${btn('export-filter',t('导出筛选结果','Export filtered'),'download','','textbtn')}</div></div>
 <div id="results"></div></section>`
}
function listCols(){
 const l=state.filters.area,c=isConf();
 return [['name',c?t('会议名称','Conference'):t('期刊名称','Journal'),v=>`<button data-do="full" data-id="${text(v.id)}" class="textspot"><b>${text(cleanAbbr(v))}</b><small>${text(v.name)}</small></button>`],
 ...(c?[
 ['ccf','CCF',v=>grade(v.ccf)],
 ['deadline',t('全文截止 · 北京时间','Deadline · UTC+8'),v=>{const d=getD(v).schedule,x=d.next||d.last;return `<div>${fullDate(x?.utc)}</div>${deadlineFlag(x)}`}],
 ['rate',t('最近录用率','Acceptance'),v=>pct(getD(v).rate)+'<small>'+val(getD(v).rateYear)+'</small>'],
 ['submitted',t('投稿量','Submitted'),v=>fmt(getD(v).submitted)],
 ['accepted',t('录用量','Accepted'),v=>fmt(getD(v).accepted)],
 ['area',t('领域','Field'),v=>text(areas(v).map(fieldName).join(' · '))],
 ['place',t('日期与地点','Event & location'),v=>`${val(v.event?.date)}<small>${val(v.event?.place)}</small>`],
 ['publisher',t('主办 / 出版','Publisher'),v=>val(v.publisher)],
 ['site',t('官网','Website'),v=>link(v.event?.cfp||v.event?.link||v.dblp,v.event?.link?t('官网','Event'):'DBLP','external-link')||'—']
 ]:[
 ['jif','2025 JIF',v=>`<b class="bright">${v.jifLabel?text(v.jifLabel):fmt(v.jif,1)}</b>`],
 ['q','JCR',v=>grade(quarter(v,l))||'—'],['jci','JCI',v=>fmt(v.jci,2)],['ccf','CCF',v=>grade(v.ccf)||'—'],
 ['cas',t('中科院','CAS'),v=>v.cas?text(v.cas)+t(' 区','')+(v.casTop?' <small class="positive">TOP</small>':''):'—'],
 ['firstDays',t('初审 / 天','First / d'),v=>fmt(v.firstDays)],['rate',t('录用率','Acceptance'),v=>pct(getD(v).rate)],
 ['vol',t('2025 发文','2025 works'),v=>fmt(getD(v).vol)],['latest',t('2026 至今','2026 YTD'),v=>fmt(getD(v).latest)],['growth',t('22–25 增幅','Growth'),v=>growth(getD(v).growth)],
 ['area',t('研究领域','Fields'),v=>text(areas(v).map(fieldName).join(' · '))||'—'],
 ['xr',t('新锐','XR'),v=>v.xr?v.xr+t(' 区',''):'—'],
 ['sampleAcceptDays',t('论文样本录用 / 天','Sample median / d'),v=>defined(v.sampleAcceptDays)?fmt(v.sampleAcceptDays)+'<small>n = '+fmt(v.sampleSize)+'</small>':'—'],['reviewDays',t('外审 / 天','Review / d'),v=>fmt(v.reviewDays)],['acceptDays',t('录用 / 天','Acceptance / d'),v=>fmt(v.acceptDays)],
 ['pageLimit',t('篇幅','Length'),v=>v.wordUnlimited?t('无硬上限','No cap'):v.wordLimit?fmt(v.wordLimit)+t(' 词',' words'):v.pageLimit?fmt(v.pageLimit)+t(' 页',' pages'):v.limitText?`<span title="${text(v.limitText)}">${t('见档案','Profile')}</span>`:'—'],
 ['apcUsd','APC · USD',v=>asMoney(v.apcUsd)],['oa',t('出版模式','Access'),v=>text(oaLabel(v.oa))],
 ['publisher',t('出版社','Publisher'),v=>val(v.publisher)],
 ['site',t('投稿 / 主页','Submit'),v=>link(v.submit||v.guide||v.home||v.oaHome||v.dblp,v.submit?t('投稿','Submit'):v.guide?t('指南','Guide'):t('主页','Site'),'external-link')||'—']
 ])]
}
function fillTable(){
 const a=filteredList(),n=a.length,max=Math.max(1,Math.ceil(n/state.per));state.page=Math.min(max,state.page);let start=(state.page-1)*state.per;
 const cols=listCols();
 $('number').textContent=t('共 '+n+' 项',n+' results');
 const target=$('results'),sx=target.querySelector('.tablewrap')?.scrollLeft||0;
 if(!n){target.innerHTML=blank(t('没有匹配结果','No matching entries'),t('放宽筛选条件，或切换到覆盖范围更广的目录。','Relax filters or switch collections.'),btn('filter-reset',t('清空筛选','Clear filters'),'rotate-ccw'));return}
 target.innerHTML=`<div class="tablewrap gridtable"><table><thead><tr>${cols.map(([k,l])=>`<th class="col-${k}">${['area','site','place'].includes(k)?l:btn('sort',l+icon(state.sortKey===k?state.asc?'chevron-up':'chevron-down':'chevrons-up-down',14),'',k,'sort '+(state.sortKey===k?'chosen':''))}</th>`).join('')}<th class="col-actions">${t('操作','Actions')}</th></tr></thead><tbody>${a.slice(start,start+state.per).map(v=>`<tr>${cols.map(([k,l,fn])=>`<td class="col-${k}">${fn(v)}</td>`).join('')}<td class="col-actions"><div class="row">${favBtn(v)}${cmpBtn(v,true)}${ib('edit','pencil',t('编辑','Edit'),v.id)}</div></td></tr>`).join('')}</tbody></table></div>
 <div class="pager"><span class="sub">${start+1}–${Math.min(start+state.per,n)} / ${n}</span>${pick('per',[10,25,50,100].map(p=>[p,p+t(' 条 / 页',' per page')]),state.per,t('每页','Per page'),'','list')}<div class="row push">${ib('page','chevrons-left',t('首页','First'),1)}${ib('page','chevron-left',t('上一页','Previous'),Math.max(1,state.page-1))}<span>${state.page} / ${max}</span>${ib('page','chevron-right',t('下一页','Next'),Math.min(max,state.page+1))}${ib('page','chevrons-right',t('末页','Last'),max)}</div></div>`;
 target.querySelector('.tablewrap').scrollLeft=sx
}
function calendar(){
 const a=members(),future=uniq(a.flatMap(v=>getD(v).schedule.future.map(x=>stamp(x.utc).slice(0,7)))).sort();
 return `<section class="panel calendar"><div class="calbar"><div class="row wraprow"><div class="segments">${[['upcoming',t('待截稿','Upcoming')],['past',t('已截止','Closed')],['tba',t('待公布','TBA')]].map(([k,n])=>btn('cal-status',n,'',k,'seg '+(state.calendar===k?'active':''))).join('')}</div><span class="sub">${icon('clock',15)} ${dtScope()}</span></div>
 <div class="row wraprow"><div class="searchbox">${icon('search')}${input('calText',state.calText,t('搜索会议','Search'),'search','cal')}</div>${pick('calArea',fieldOpts(),state.calArea,t('领域','Field'),'area-pick','cal')}${pick('calGrade',gradeOpts(),state.calGrade,t('等级','Rank'),'','cal')}${state.calendar==='upcoming'?pick('calMonth',[['',t('全部月份','All months')],...future.map(m=>[m,m])],state.calMonth,t('月份','Month'),'','cal'):''}</div></div>
 <div class="toolbar"><b id="cal-count"></b><div class="row push">${btn('cal-reset',t('重置','Reset'),'rotate-ccw','','textbtn')}${btn('cal-ics',t('导出日历','Export .ics'),'calendar-plus','','textbtn')}</div></div>
 <div id="schedule"></div></section>`
}
function calEntries(){
 const data=[];
 for(const v of members()){
  if(state.calText&&!searchRank(v,state.calText)||state.calArea&&!areas(v).includes(state.calArea)||!gradeOK(v,state.calGrade))continue;
  const list=getD(v).schedule.all;
  if(state.calendar==='tba'){if(!list.length)data.push({v});continue}
  for(const x of list){
   if(state.calMonth&&!stamp(x.utc).startsWith(state.calMonth))continue;
   if((Date.parse(x.utc)<Date.now())===(state.calendar==='past'))data.push({v,x})
  }
 }
 return data.sort((a,b)=>state.calendar==='tba'?a.v.ccf.localeCompare(b.v.ccf)||a.v.abbr.localeCompare(b.v.abbr):(state.calendar==='past'?-1:1)*(Date.parse(a.x.utc)-Date.parse(b.x.utc)))
}
function fillCal(){
 const a=calEntries(),n=uniq(a.map(e=>e.v.id)).length;
 $('cal-count').textContent=t(`${n} 个会议`+(state.calendar==='tba'?'':` · ${a.length} 个轮次`),`${n} conferences`+(state.calendar==='tba'?'':` · ${a.length} rounds`));
 let last='';
 const r=a.slice(0,state.calShow).map(({v,x})=>{
  const d=getD(v),m=x?stamp(x.utc).slice(0,7):'CCF '+v.ccf,head=last!==m?`<h3 class="month">${m}</h3>`:'';last=m;
  return `${head}<div class="calrow">
  ${x?`<div class="caldate"><strong>${stamp(x.utc).slice(8)}</strong><small>${fullDate(x.utc).slice(11)}</small></div>`:''}
  <div class="calname"><div class="row">${btn('full',text(v.abbr)+' '+(v.event?.year||''),'',v.id,'entry')}${grade(v.ccf,'CCF ')}${deadlineFlag(x)}</div><div class="sub">${text(v.name)}</div>
  <div class="dim">${text(x?.comment||fieldName(v.ccfAreas?.[0]))}${v.event?.place?' · '+text(v.event.place):''}</div></div>
  <div class="calmeta">${x?pair(t('全文','Paper'),fullDate(x.utc),'bright')+pair(t('摘要','Abstract'),fullDate(x.abstractUtc)):''}${pair(t('录用率','Rate')+(d.rateYear?' · '+d.rateYear:''),pct(d.rate))}</div>
  <div class="row">${favBtn(v)}${cmpBtn(v,true)}${x?ib('ics','calendar-plus',t('下载截止日历','Download .ics'),v.id+'|'+x.utc):''}${ib('full','panel-right-open',t('会议档案','Conference profile'),v.id)}</div></div>`
 }).join('');
 $('schedule').innerHTML=(r||blank(t('暂无匹配会议','No matching conferences'),t('请重置筛选条件。','Clear the filters.'),btn('cal-reset',t('重置','Reset'),'rotate-ccw')))+(a.length>state.calShow?btn('load-cal',t('显示更多轮次','Show more'),'plus','','btn wide'):'')
}
function calendarFile(rows){
 const current=rows.filter(r=>r.x?.utc);
 if(!current.length){toast(t('没有可导出的日期','No dates available'));return}
 const stampICS=z=>new Date(z).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const escaped=x=>String(x??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,s=>'\\'+s);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CS Venue Atlas//CN','CALSCALE:GREGORIAN'];
 const used=new Set();
 for(const {v,x} of current){
  for(const [type,when] of [['paper',x.utc],['abstract',x.abstractUtc]]){
   if(!when||!Number.isFinite(Date.parse(when)))continue;
   const uid=`${v.id}-${type}-${stampICS(when)}@cs-atlas.local`;
   if(used.has(uid))continue;used.add(uid);
   lines.push('BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stampICS(Date.now()),'DTSTART:'+stampICS(when),'DURATION:PT1M','SUMMARY:'+escaped(`${v.abbr} ${v.event.year} · ${type==='paper'?t('全文截止','Paper deadline'):t('摘要截止','Abstract deadline')}`),'DESCRIPTION:'+escaped([v.name,x.comment,v.event.cfp||v.event.link||v.event.source].filter(Boolean).join('\n')),'END:VEVENT')
  }
 }
 lines.push('END:VCALENDAR');
 const enc=new TextEncoder();
 function fold(s){let a='',n=0;for(const c of s){const b=enc.encode(c).length;if(n+b>74){a+='\r\n ';n=1}a+=c;n+=b}return a}
 download('CCF-'+(current.length===1?current[0].v.abbr.replace(/[^a-z0-9]/gi,''):'deadlines')+'.ics',lines.map(fold).join('\r\n')+'\r\n','text/calendar;charset=utf-8')
}

