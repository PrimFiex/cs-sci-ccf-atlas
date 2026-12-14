"use strict";
const revInfo='https://github.com/qirunzeng/VenueRank-Lens/blob/3b417d44e544e026322c349c61f1a47606c1901d/WebExtension/catalog.json';
let saved=[],pending=null,activeRev='',localDB=null;
function dataPage(){
 const a=members(),c=isConf(),js=db.venues.filter(x=>x.kind==='j'),cs=groupLists.conf,coverage=(label,f)=>pair(label,fmt(a.filter(f).length)+' / '+a.length);
 const counts=c?[coverage(t('有届次信息','Event edition'),v=>v.event),coverage(t('截稿时间','Deadlines'),v=>getD(v).schedule.last),coverage(t('历史录用率','Acceptance'),v=>defined(getD(v).rate))]:[
 coverage('2025 JIF',v=>defined(v.jif)),coverage('2025 JCI',v=>defined(v.jci)),coverage(t('年度发文量','Annual volume'),v=>defined(getD(v).vol)),coverage(t('初审时间','First decision'),v=>defined(v.firstDays)),coverage(t('外审时间','Review time'),v=>defined(v.reviewDays)),coverage(t('投稿至录用','To acceptance'),v=>defined(v.acceptDays)),coverage(t('已发表论文录用用时','Published sample times'),v=>defined(v.sampleAcceptDays)),coverage(t('录用率','Acceptance'),v=>defined(v.acceptRate)),coverage(t('篇幅要求','Length guidance'),v=>v.limitText||v.pageLimit||v.wordLimit),coverage(t('投稿系统直达','Direct submission'),v=>v.submit),coverage(t('APC 费用','USD APC'),v=>defined(v.apcUsd))];
 return `<div class="data-grid"><div class="audit"><section class="panel data-card"><div class="sectionrow"><h2>${t('数据导入与导出','Import & export')}</h2>${tag(activeRev?t('本地版本','Local version'):t('内置快照','Bundled data'),'t1')}</div>
 <button class="drop" type="button" data-do="upload" id="drop">${icon('file-up',27)}${t('点击或拖入工作簿与数据快照','Choose or drop a workbook or snapshot')}<small>.xlsx / .json · ${t('仅在本地解析','Parsed locally')}</small></button>
 <p>${t('从本站导出 Excel 后保留 ID 列，更新总表中的指标，可只保留需要更新的行。导入前先预览差异。JSON 支持替换整库及全部嵌套数据。','Keep the exported ID column and edit the directory metrics in Excel. You can import just the changed rows. Preview all changes before applying. A JSON snapshot replaces the catalog.')}</p>
 <div class="actions">${btn('xlsx-all',t('全部 Excel','All Excel'),'file-spreadsheet')}${btn('json',t('数据快照','JSON data'),'file-json')}${btn('backup',t('个人备份','Local backup'),'archive')}${btn('js-data',t('下载 catalog.js','Save catalog.js'),'download')}</div>
 <small>${t('替换源码包中的 catalog.js 可更新本地站点。收藏、笔记和导入的修改保存在此浏览器。普通导出不包含个人数据。清理浏览器前请保存个人备份。','Replace catalog.js in the source package to persist changes. Edits, saved lists and notes are local. Regular exports omit private data. Download a private backup before clearing storage.')}</small></section>
 <section class="panel data-card"><div class="sectionrow"><h2>${t('版本记录','Version history')}</h2>${btn('reset-base',t('恢复内置数据','Restore baseline'),'rotate-ccw','','textbtn')}</div><p>${t('编辑或导入后最多保留 5 个本地版本，随时可恢复内置快照。发布新数据时使用完整快照，网页不会自动联网更新。','Up to five local versions are kept after edits and imports. You can always restore the bundled data. Refresh with a new snapshot. No automatic network updates.')}</p>
 <div>${saved.length?saved.map(x=>`<div class="version"><div>${text(x.label)} ${x.id===activeRev?tag(t('当前','Active'),'t1'):''}<small>${text(new Date(x.date).toLocaleString(lang==='zh'?'zh-CN':'en-GB'))} · ${x.data.venues.length}</small></div>${x.id===activeRev?'':btn('rollback',t('恢复','Restore'),'history',x.id,'textbtn')}</div>`).join(''):`<span class="sub">${t('尚未创建本地版本。','No local versions yet.')}</span>`}</div></section>
 <section class="panel data-card"><h2>${groupName(state.group)} · ${t('指标覆盖','Coverage')}</h2><div>${counts.join('')}</div></section>
 </div><section class="panel data-card"><div class="sectionrow"><h2>${t('来源与统计口径','Sources & methodology')}</h2><span class="sub">${text(db.meta.asOf)}</span></div>
 <p>${t(`期刊去重后共 ${js.length} 本，会议 ${cs.length} 个。计算机 SCI、综合 SCI 和 CCF 期刊目录有重叠。`,`${js.length} distinct journals and ${cs.length} conferences. Journal collections overlap.`)}</p>
 <div><h3>${t('期刊范围与分区','Journal scope & ranks')}</h3><p>${t('计算机 SCI 包含 2025 指标年快照中归属 7 个 Computer Science 子类、标注 SCIE 的期刊。综合 SCI 为 Multidisciplinary Sciences 中标注 SCIE 的期刊。CCF 收录与 SCIE 独立。按 ISSN、电子 ISSN 及规范刊名匹配。','The SCI collections include SCIE titles in the seven Computer Science categories and Multidisciplinary Sciences. CCF listings are independent. Matching uses ISSNs and normalized titles.')}</p>
 <p>${t('JIF、JCI 和分区取自 2026 年发布的 2025 年指标公开转录。多类别期刊优先取计算机类别中排名比例最靠前的一项，次选综合科学，再取其他类别。切换具体学科后使用该学科分区，全部学科排名见档案。中科院为 2025 大类，新锐为 2026 大类。','JIF and JCI are from public transcriptions of the 2026 release for 2025. The best rank fraction in computing takes precedence, followed by multidisciplinary then other fields. A specific field uses its own quartile. See the profile for all ranks. CAS uses 2025 and Xinrui uses 2026 broad categories.')}</p>
 <div class="linkgrid">${link(SRC.jcr,'ShowJCR','external-link')}${link(SRC.jci,'micro-tools','external-link')}${link(SRC.official,'Clarivate JCR','external-link')}${link(SRC.mjl,'Master Journal List','external-link')}</div></div>
 <div><h3>${t('发文与投稿数据','Volume and submissions')}</h3><p>${t('年度发文以 OpenAlex Sources 的 works_count 为主，部分缺漏刊使用期刊官网卷目，含多种成果类型，与 JCR 文章数口径不同。2026 年尚未结束，可能含预编卷期。增长率仅比较 2022、2025 均有值且基期为正的记录。旧刊与新刊在 OpenAlex 合并时只计一份。','Volumes use OpenAlex or the issue archives specified in a profile and may differ from JCR article totals. 2026 is incomplete and can include scheduled issues. Growth compares matching entries with positive 2022 baselines. Consolidated source IDs count once.')}</p>
 <p>${t('投稿数据来自 Elsevier Journal Finder、Springer Nature、IEEE、DOAJ 等。不同出版社可能披露平均数或中位数。初审可含编辑直接决定，录用率不代表个人概率。横线表示未获可核验数据，不按 0 计。横纵指标都可用时才绘制气泡。','Sources include Elsevier Journal Finder, Springer Nature, IEEE and DOAJ. Timing may be a mean or median. First decisions can include desk rejections. Rates are historical. Dashes mark missing data. Only complete metric pairs appear on plots.')}</p>
 <div class="linkgrid">${link(SRC.oa,'OpenAlex','external-link')}${link('https://journalfinder.elsevier.com/','Journal Finder','external-link')}${link('https://link.springer.com/','Springer Nature','external-link')}${link('https://doaj.org/','DOAJ','external-link')}</div></div>
 <div><h3>${t('已发表论文的录用用时','Observed acceptance times')}</h3>
 <p>${t('样本采用 2024–2025 年已发表且收稿、录用日期完整的论文，包含作者修改时间。按 ISSN 匹配并重整 Manusights 2026.11 的数据，另从 PubMed 补充 3 刊。样本与期刊披露的整体指标分列，不用于推算录用率。','Published articles in 2024–25 with both received and accepted dates, including revisions. Adapted and filtered by ISSN from Manusights 2026.11 with three PubMed additions. Kept separate from publisher metrics.')}</p>
 <div class="linkgrid">${link('https://doi.org/10.5281/zenodo.23966001','Manusights 2026.11','external-link')}${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0','external-link')}${link('https://pubmed.ncbi.nlm.nih.gov/','PubMed','external-link')}</div></div>
 <div><h3>${t('会议与截稿','Conference data')}</h3><p>${t('CCF 第七版目录使用逐页转录与第二份公开目录核对，详情链接到学会原文及页码。日程和录用数据来自 CCFDDL 与各会公开材料。截稿按北京时间显示，可能包含不同轨道和联办会议。摘要截止已过的轮次可能无法新投，请复核官网。','The CCF seventh edition was checked against two public transcriptions. Profiles link to the original pages. Schedules and rates come from CCFDDL and conference sources. Dates use UTC+8. Verify track, co-located events and registration on the official CFP.')}</p>
 <div class="linkgrid">${link(SRC.ccf,t('学会目录','CCF'),'external-link')}${link(revInfo,'VenueRank Lens','external-link')}${link(SRC.ddl,'CCFDDL','external-link')}</div></div>
 <p class="sub">${t('功能参考','Inspired by')} ${link(SRC.ref,t('教育学 SSCI 期刊全景指标与智能选刊系统','Education SSCI journal selector'))} · ${t('本项目独立实现，非学会或出版社官方服务。','Independent implementation, unaffiliated with publishers or CCF.')}</p>
 </section></div>`
}
function download(name,content,type){
 const href=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000)
}
function tabSheet(wb,name,rows,labels=[]){
 if(!rows.length)return;
 const ws=XLSX.utils.json_to_sheet(rows,{header:labels.length?labels:undefined});
 ws['!cols']=Object.keys(rows[0]).map(k=>({wch:Math.min(62,Math.max(14,...[k,...rows.slice(0,120).map(r=>r[k])].map(v=>String(v??'').replace(/[^\x00-\x7f]/g,'xx').length+3)))}));
 ws['!autofilter']={ref:ws['!ref']};XLSX.utils.book_append_sheet(wb,ws,name)
}
function saveBook(wb,part){
 const bytes=XLSX.write(wb,{bookType:'xlsx',type:'array',compression:true});
 download('CS_'+part+'_'+db.meta.asOf+'.xlsx',bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}
const journalFields={name:'期刊全称',abbr:'简称',issn:'ISSN',eissn:'eISSN',publisher:'出版社',idx:'WoS',jif:'2025 JIF',q:'JCR 分区',rank:'JIF 排名',jci:'2025 JCI',ccf:'CCF',cas:'中科院大类分区',xr:'新锐大类分区',firstDays:'初审天数',reviewDays:'外审天数',acceptDays:'录用天数',acceptRate:'录用率 (%)',oa:'出版模式',apcUsd:'APC (USD)',wordLimit:'字数上限',pageLimit:'页数上限',limitText:'篇幅说明',home:'期刊主页',guide:'作者指南',submit:'投稿入口',metricsUrl:'指标来源',apcUrl:'费用来源',note:'说明'};
const confFields={name:'会议全称',abbr:'简称',ccf:'CCF',publisher:'主办或出版',dblp:'DBLP'};
const numFields=['jif','jci','cas','xr','firstDays','reviewDays','acceptDays','acceptRate','apcUsd','wordLimit','pageLimit'];
function makeExcel(a,ranks){
 const wb=XLSX.utils.book_new(),j=[],c=[],sub=[],dates=[],rate=[];
 for(const v of a){
  const d=getD(v),row={ID:v.id};
  Object.entries(v.kind==='c'?confFields:journalFields).forEach(([k,h])=>row[h]=v[k]??null);
  row['CCF 领域']=(v.ccfAreas||[]).join(' | ');row['CCF 来源']=v.ccfUrl||'';
  if(v.kind==='j'){
   years.forEach((y,i)=>row[y+' 发文']=v.pubs?.[i]??null);
   Object.assign(row,{'2022–25 增幅 (%)':defined(d.growth)?+d.growth.toFixed(2):null,'来源目录':v.scopes.map(groupName).join(' | '),'2024 JIF':v.jif24,'五年 JIF':v.five,'2025 JCR 文章数':v.jcrArts,'发文统计来源':v.volumeSource,'年度数据网址':v.volumeUrl,'年度数据说明':v.volumeNote,'已发表样本录用天数中位':v.sampleAcceptDays,'样本量':v.sampleSize,'第25百分位天数':v.q1Days,'第75百分位天数':v.q3Days,'样本来源':v.sampleSource,'样本年份':v.samplePeriod,'样本网址':v.sampleUrl,'IEEE 目录':v.ieeeUrl,'参考 APC（仅供参考）':v.apcRefUsd,'中科院大类':v.casArea,'中科院 TOP':v.casTop,'新锐大类':v.xrArea,'新锐 TOP':v.xrTop,'OpenAlex':v.openalex,'DBLP':v.dblp,'指标提供者':v.metricSource,'补充来源':v.secondaryUrl,'APC 参考日期':v.apcAsOf});
   j.push(row);
   for(const [n,q,r] of v.subjects||[])sub.push({ID:v.id,'期刊':v.name,'学科':n,'分区':q,'排名':r})
  }else{
   const e=v.event||{};
   Object.assign(row,{'届次':e.year,'日期':e.date,'地点':e.place,'官网':e.link,'征稿':e.cfp,'日程来源':e.source,'篇幅说明':e.limit,'统计年':d.rateYear,'录用率 (%)':d.rate,'投稿':d.submitted,'录用':d.accepted});
   c.push(row);
   for(const x of e.deadlines||[])dates.push({ID:v.id,'会议':v.abbr,'届次':e.year,'轮次':x.comment,'摘要截止 北京时间':fullDate(x.abstractUtc),'全文截止 北京时间':fullDate(x.utc),'通知 北京时间':fullDate(x.decisionUtc),'原始时间':x.deadline,'时区':x.timezone,'全文 UTC':x.utc,'摘要 UTC':x.abstractUtc,'来源':x.source||e.source,'征稿':e.cfp||e.link});
   for(const x of v.acceptance||[])rate.push({ID:v.id,'会议':v.abbr,'年份':x.year,'投稿':x.submitted,'录用':x.accepted,'录用率 (%)':x.rate,'来源':x.source})
  }
 }
 if(ranks?.length)tabSheet(wb,'推荐排序',ranks.map((r,i)=>({'名次':i+1,'ID':r.v.id,'名称':r.v.name,'推荐分':+r.score.toFixed(2),'覆盖度 (%)':+r.coverage.toFixed(1),...Object.fromEntries(scoreLabels().map((l,j)=>[l+' · '+state.score.w[j],r.values[j]==null?null:+r.values[j].toFixed(2)]))})));
 for(const [n,rows] of [['期刊总表',j],['会议总表',c],['学科排名',sub],['截稿轮次',dates],['历年录用',rate]])tabSheet(wb,n,rows);
 tabSheet(wb,'口径与来源',[{'项目':'数据日期','口径':db.meta.asOf,'网址':''},{'项目':'JIF / 分区','口径':'2025 指标年，优先计算机学科最佳排名比例。','网址':SRC.jcr},{'项目':'JCI','口径':'2025 指标年公开转录','网址':SRC.jci},{'项目':'发文','口径':'OpenAlex works_count，含全部成果类型。2026 年数据不完整。','网址':SRC.oa},{'项目':'CCF','口径':'2026 年第七版，按实体去重','网址':SRC.ccf},{'项目':'日程','口径':'北京时间。来源包括主办方及公开日程。百分比以 0 至 100 的数字计。','网址':SRC.ddl},{'项目':'更新','口径':'保留 ID 后编辑期刊总表或会议总表。其他明细表用于查阅。整库替换请导入 JSON。','网址':''}]);
 return wb
}
function exportExcel(a,part,ranks){
 if(!a.length)return toast(t('没有可导出的数据','No records'));
 saveBook(makeExcel(a,ranks),part)
}
function exportFields(){
 saveBookWithData(domainData().map(d=>({'领域':fieldName(d.k),'数量':d.a.length,...Object.fromEntries(d.ranks.map((x,i)=>[x,d.counts[i]])),...(isConf()?{'待截稿':d.open,'投稿量中位数':d.submitted}:{'JIF 中位数':d.jif,'JCI 中位数':d.jci,'2025 发文':d.volume,'22–25 增幅 (%)':d.change,'初审中位数':d.first}),'录用率中位数 (%)':d.rate,'录用率样本数':d.covered})))
}
function saveBookWithData(items){const wb=XLSX.utils.book_new();tabSheet(wb,'领域对比',items);saveBook(wb,'fields')}
function idbRequest(mode,fn){
 return new Promise((res,rej)=>{const tx=localDB.transaction('catalog',mode),st=tx.objectStore('catalog'),request=fn(st);tx.oncomplete=()=>res(request?.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})
}
async function loadSavedCatalog(){
 try{
  localDB=await new Promise((res,rej)=>{const q=indexedDB.open('cs-venue-atlas-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('catalog');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const bundle=await idbRequest('readonly',s=>s.get('versions'));
  if(!bundle)return;
  saved=bundle.saved||[];activeRev=bundle.activeRev||'';
  db=saved.find(x=>x.id===activeRev)?.data||raw;derive();render(true)
 }catch{localDB=null}
}
async function setVersion(next,label,active,personal){
 const id=active??'v'+Date.now(),head={id,date:new Date().toISOString(),label,data:next};
 const list=active==null?[head,...saved].slice(0,5):saved;
 let ok=false;
 try{if(localDB){await idbRequest('readwrite',s=>s.put({activeRev:id,saved:list},'versions'));ok=true}}catch{}
 db=next;saved=list;activeRev=id;
 if(personal){
  notes=personal.notes;fav=new Set(personal.favorites);compare=personal.compare;
  saveLocal('notes',notes);saveLocal('fav',[...fav]);saveLocal('compare',compare)
 }
 dismiss();derive();const old=state.tab;state=defaultState(state.group);state.tab=old;render(true);
 toast(ok?t('本地数据已更新','Updated locally'):t('浏览器存储不可用，仅本页有效，请立即备份。','Storage unavailable. Save a backup now.'))
}

