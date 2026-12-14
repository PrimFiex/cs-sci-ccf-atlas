"use strict";
const SRC={
 jcr:'https://github.com/hitfyd/ShowJCR/tree/4687a8f608f20aaf004299992f5d347dba009361',
 jci:'https://github.com/Asa12138/micro-tools/tree/c62d4a331650d03d0409fd8f358a27648f56b40d/assets/data/journals',
 official:'https://jcr.clarivate.com/jcr/home',mjl:'https://mjl.clarivate.com/',
 ccf:'https://www.ccf.org.cn/Academic_Evaluation/By_category/',ddl:'https://ccfddl.com/',oa:'https://openalex.org/',ref:'https://wcledutech.github.io/education-ssci-journals/'
};
function favBtn(v,plain=false){
 const yes=fav.has(v.id),ttl=yes?t('取消收藏','Unsave'):t('收藏','Save');
 return plain?btn('fav',ttl,'star',v.id,'btn '+(yes?'faved':'')):ib('fav','star',ttl,v.id,yes?'faved':'')
}
function cmpBtn(v,small=false){
 const added=compare.includes(v.id),m=added?t('移出对比','Remove'):t('加入对比','Compare');
 return small?ib('cmp',added?'check':'git-compare',m,v.id,added?'active':''):btn('cmp',m,added?'check':'git-compare',v.id,'btn '+(added?'accent':''))
}
function pills(v,area=''){
 return `<div class="badges">${v.kind==='j'?grade(quarter(v,area),'JCR '):''}${grade(v.ccf,'CCF ')}${v.cas?tag(t(`中科院 ${v.cas} 区`,`CAS ${v.cas}`),'t5'):''}${v.kind==='j'&&!v.idx?tag(t('未匹配 JCR','No JCR match')):''}${v.edited?tag(t('本地编辑','Edited')):''}</div>`
}
function growth(n){return `<span class="${defined(n)?n>=0?'positive':'negative':'muted'}">${up(n)}</span>`}
function bars(items,kind='vol'){
 const max=Math.max(1,...items.map(x=>x[1]||0));
 return `<div class="bars">${items.map(([year,y])=>`<div class="barcol"><b>${kind==='rate'?pct(y):fmt(y)}</b><div class="slot"><div class="bar ${kind==='vol'&&year===2026?'current':''}" style="height:${defined(y)?Math.max(2,y/max*100):0}%"></div></div><small>${year}${kind==='vol'&&year===2026?'*':''}</small></div>`).join('')}</div>`
}
function pair(k,l,extra=''){return `<div class="pair"><span>${k}</span><b class="${extra}">${l}</b></div>`}
function profile(v,wide=false){
 if(!v)return blank(t('暂无可显示的档案','No profile available'));
 const d=getD(v),c=v.kind==='c',e=v.event||{},ago=v.acceptance||[],s=d.schedule,at=s.next||s.last,area=state.tab==='chart'?state.chart.area:state.tab==='table'?state.filters.area:'';
 const title=cleanAbbr(v),showName=norm(title)!==norm(v.name);
 const h=`<div class="profile-head"><div class="flex"><span class="section-label">${icon(c?'calendar-days':'book-open',17)}${c?t('会议档案','Conference profile'):t('期刊档案','Journal profile')}</span><div class="push row">${favBtn(v)}${wide?ib('locate','chart-scatter',t('在目录中定位','Locate in collection'),v.id)+ib('edit','pencil',t('编辑指标','Edit metrics'),v.id):ib('full','maximize-2',t('完整档案','Full profile'),v.id)}</div></div>
 <div class="prof-title"><h2>${text(title)}</h2>${c&&e.year?tag(e.year):''}</div>
 ${showName?`<div class="prof-name">${text(v.name)}</div>`:''}${pills(v,area)}
 <p class="prof-meta">${text(v.publisher||'')}${v.publisher?' <i></i> ':''}${c?text(fieldName(v.ccfAreas?.[0])):text([v.issn,v.eissn].filter(Boolean).length?'ISSN '+(v.issn||v.eissn):'')}${!c&&wide&&v.eissn&&v.issn&&v.eissn!==v.issn?' · eISSN '+text(v.eissn):''}</p></div>`;
 const core=c?`${e.place||e.date?`<div class="pairs">${pair(t('举办时间','Event dates'),val(e.date))}${pair(t('举办地','Location'),val(e.place))}</div>`:''}
 <div class="metrics">${metricBox(t('录用率','Acceptance')+(d.rateYear?' '+d.rateYear:''),pct(d.rate),'highlight')}${metricBox(t('投稿量','Submissions'),fmt(d.submitted))}${metricBox(t('录用量','Accepted'),fmt(d.accepted))}</div>
 <section class="block"><h3>${t('投稿时间','Deadlines')}<span class="sub">${dtScope()}</span></h3>
 ${s.all.length?s.all.map((x,i)=>`<div class="round"><div class="flex">${text(x.comment||t('第 '+(i+1)+' 轮','Round '+(i+1)))}${deadlineFlag(x)}</div>
 ${x.abstractUtc?pair(t('摘要','Abstract'),fullDate(x.abstractUtc)):''}${pair(t('全文','Paper'),fullDate(x.utc),'bright')}${x.rebuttalUtc?pair(t('答辩','Rebuttal'),fullDate(x.rebuttalUtc)):''}${x.decisionUtc?pair(t('通知','Decisions'),fullDate(x.decisionUtc)):''}
 <small>${text(x.deadline)} ${text(x.timezone||e.timezone)} ${link(x.source||x.sourceUrl,t('来源','Source'))} ${link(x.submission,t('投稿','Submit'))}</small></div>`).join(''):explain(t('当前快照没有明确的截稿时间，请查看会议征稿页。','No dates in the snapshot. Check the call for papers.'))}
 ${e.note?explain(text(e.note)):''}${e.limit?`<p class="sub">${text(e.limit)}</p>`:''}</section>
 ${ago.length?`<section class="block"><h3>${t('历年录用率','Historical acceptance')}</h3>${bars(ago.slice(0,5).reverse().map(a=>[a.year,a.rate]),'rate')}</section>`:''}`:
 `<div class="metrics">${metricBox('2025 JIF',v.jifLabel?text(v.jifLabel):fmt(v.jif,1),'highlight')}${metricBox('2025 JCI',fmt(v.jci,2))}${metricBox(t('录用率','Acceptance'),pct(v.acceptRate))}</div>
 <section class="block"><h3>${t('审稿周期','Review timeline')}<span class="sub">${t('单位为天','Days')}</span></h3>
 <div class="metrics flat">${metricBox(t('首次决定','First decision'),fmt(v.firstDays))}${metricBox(t('外审','Peer review'),fmt(v.reviewDays))}${metricBox(t('投稿至录用','To acceptance'),fmt(v.acceptDays))}</div></section>
 <section class="block"><h3>${t('近五年发文量','Yearly works')}<span class="sub">2022–25 ${growth(d.growth)}</span></h3>
 ${v.pubs?.some(defined)?bars(years.map((y,i)=>[y,v.pubs[i]]))+`<small class="sub">* ${t('2026 年截至数据更新日','2026 year to date')} · ${link(v.volumeUrl||v.openalex,v.volumeSource||'OpenAlex')}</small>`:explain(t('尚无可核对的年度统计。','Annual data unavailable.'))}</section>`;
 const actions=`<div class="profile-actions">${cmpBtn(v)}${c?link(e.cfp||e.link||v.dblp,e.cfp?t('征稿通知','Call for papers'):e.link?t('会议官网','Event site'):'DBLP','external-link','btn primary'):link(v.submit||v.guide||v.home||v.oaHome||v.dblp||v.openalex,v.submit?t('投稿入口','Submit'):v.guide?t('投稿指南','Author guide'):v.home?t('期刊官网','Journal site'):v.oaHome?t('期刊主页','Journal page'):v.dblp?'DBLP':'OpenAlex','external-link','btn primary')}</div>`;
 const extra=c?`${ago.length?`<section class="block"><h3>${t('录用统计与来源','Acceptance history')}</h3><div class="tablewrap"><table><thead><tr>${[t('年份','Year'),t('投稿量','Submitted'),t('录用量','Accepted'),t('录用率','Rate'),t('来源','Source')].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${ago.map(x=>`<tr><td>${text(x.year)}</td><td>${fmt(x.submitted)}</td><td>${fmt(x.accepted)}</td><td>${pct(x.rate)}</td><td>${link(x.source,t('查看','View'))}</td></tr>`).join('')}</tbody></table></div></section>`:''}
 ${explain(t('录用率取最近有数据的届次，轮次与赛道口径可能不同。截稿前请复核官方征稿页，尤其是摘要注册要求。','Rates use the latest recorded edition. Verify track, time zone and mandatory registration on the official CFP.'))}`:
 `<section class="block"><h3>${t('索引与学科排名','Indexes & category ranks')}${tag(v.idx||t('未匹配','Unmatched'))}</h3>
 ${(v.subjects||[]).map(([n,q,r])=>`<div class="rankline"><span>${text(CS[n]?fieldName(n):n)}</span>${grade(q==='N/A'?null:q)}<b>${val(r==='N/A'?null:r)}</b></div>`).join('')||explain(t('2025 JIF 快照未匹配到此刊。CCF 评级不代表当前 Web of Science 收录状态。','No match in the 2025 snapshot. Check current indexing separately.'))}
 ${pair(t('2025 中科院大类','CAS 2025'),v.cas?text(v.casArea)+' '+v.cas+t(' 区','')+(v.casTop?' · TOP':''):'—')}${pair(t('2026 新锐大类','Xinrui 2026'),v.xr?text(v.xrArea)+' '+v.xr+t(' 区','')+(v.xrTop?' · TOP':'')+(v.xrReview?' · '+text(v.xrReview):''):'—')}
 ${v.indexNote?explain(text(v.indexNote)):''}${v.volumeNote?explain(text(v.volumeNote)):''}
 ${v.sampleSize?`<section class="block"><h3>${t('收稿至录用 · 已发表论文样本','Received to accepted · published sample')}</h3><div class="metrics">${metricBox(t('中位天数','Median days'),fmt(v.sampleAcceptDays),'highlight')}${metricBox(t('中间 50%','IQR (days)'),fmt(v.q1Days)+'–'+fmt(v.q3Days))}${metricBox(t('样本量','Papers'),fmt(v.sampleSize))}</div><p class="sub">${text(v.samplePeriod)} · ${link(v.sampleUrl,v.sampleSource)}</p>${explain(t('只计收稿与录用日期完整的已发表论文，包含作者修改时间。','Published papers with both dates only. Includes revision time.'))}</section>`:''}
 ${pair('2024 JIF / '+t('五年 JIF','5-year JIF'),fmt(v.jif24,1)+' / '+fmt(v.five,1))}${pair(t('2025 JCR 文章数','JCR 2025 articles'),fmt(v.jcrArts))}${pair(t('JCR 缩写','JCR abbreviation'),val(v.jcrAbbr))}
 </section><section class="block"><h3>${t('投稿与费用','Submission & fees')}</h3>
 ${pair(t('出版模式','Publishing model'),text(oaLabel(v.oa)))}${pair(t('开放获取费 (USD)','OA fee (USD)'),asMoney(v.apcUsd))}
 ${v.apcBasis==='ieee'?explain(t('按 IEEE 当年混合期刊 OA 标价，未扣减机构协议与会员折扣。','IEEE hybrid article list price, before discounts.')):''}
 ${v.apcRefUsd!=null&&v.apcUsd==null?explain(t('OpenAlex 参考价 ','OpenAlex reference ')+asMoney(v.apcRefUsd)+t('，可能已变动，不参与费用筛选。',' · Excluded from price limits.')):''}
 ${v.apcAsOf?pair(t('价格来源日期','Price reference'),text(v.apcAsOf)):''}
 ${v.publicationWeeks!=null?pair(t('DOAJ 投稿至出版','DOAJ submission to publication'),fmt(v.publicationWeeks)+t(' 周',' weeks')):''}
 ${pair(t('常规稿上限','Article limit'),v.wordUnlimited?t('无硬性字数上限','No hard word cap'):v.wordLimit?fmt(v.wordLimit)+t(' 词',' words'):v.pageLimit?fmt(v.pageLimit)+t(' 页',' pages'):'—')}
 ${v.limitText?`<p class="sub">${text(v.limitText)}</p>`:''}${v.note?`<p class="sub">${text(v.note)}</p>`:''}
 ${explain(t('首次决定包含编辑直接决定。混合出版的 OA 费用通常只在选择开放获取时收取，税费和超页费另计。','First decisions may include desk rejections. Hybrid OA is usually optional. Tax and overlength charges can vary.'))}
 ${v.oaMerged?explain(t('OpenAlex 合并了更名前后的刊号，年度统计仅在此条展示。','OpenAlex combines former and current identifiers. Counts are shown once.')):''}
 </section>`;
 const links=c?[[e.submission,t('投稿入口','Submission')],[e.link,t('会议官网','Conference')],[e.cfp,t('征稿通知','Call for papers')],[e.source,t('日程来源','Schedule')],[v.ccfUrl,'CCF · p.'+v.pages?.join(', ')],[v.dblp,'DBLP']]:[[v.home||v.oaHome,t('期刊主页','Journal')],[v.guide,t('作者指南','Guide')],[v.submit,t('投稿系统','Submission')],[v.metricsUrl,t('指标来源','Metrics')],[v.apcUrl,t('费用','APC')],[v.acceptRateUrl||v.acceptUrl,t('录用率','Acceptance')],[v.secondaryUrl,t('补充来源','Other source')],[v.limitUrl,t('篇幅','Limits')],[v.openalex,'OpenAlex'],[v.ieeeUrl,t('IEEE 刊表','IEEE list')],[v.dblp,'DBLP'],[v.ccfUrl,'CCF · p.'+v.pages?.join(', ')],[SRC.jcr,t('分区快照','Rank data')],[SRC.jci,t('JCI 快照','JCI data')],[SRC.mjl,'Clarivate MJL']];
 const seen=new Set();const refs=links.filter(([u])=>u&&!seen.has(u)&&seen.add(u));
 const common=`${v.ccfAreas?.length?pair(t('CCF 领域','CCF fields'),text(v.ccfAreas.map(x=>lang==='zh'?x:fieldName(x)).join(' · '))):''}
 ${v.former?pair(t('曾用名','Former name'),text(v.former)):''}${v.ccfName&&norm(v.ccfName)!==norm(v.name)?pair(t('CCF 目录名','CCF title'),text(v.ccfName)):''}
 <section class="block"><h3>${t('查询与核对','Links & evidence')}</h3><div class="linkgrid">${refs.map(([u,l])=>link(u,l,'external-link')).join('')}</div>
 <p class="sub">${v.edited?t('本地编辑记录，请自行核对指标。','Locally edited entry. Check the data independently.'):text([v.metricSource, v.checked||db.meta.asOf].filter(Boolean).join(' · '))}</p></section>`;
 const note=`<section class="block notes"><h3>${t('我的投稿笔记','Notes')}<span class="sub">${t('仅保存在本机','Local only')}</span></h3><textarea aria-label="${t('投稿笔记','Notes')}" data-note="${text(v.id)}" maxlength="8000" placeholder="${t('记录投稿进度、选刊理由…','Keep track of submissions…')}">${text(notes[v.id])}</textarea></section>`;
 return `<div class="profile">${h}${core}${actions}${wide?`${extra}${common}${note}`:`${btn('full',t('查看完整档案与来源','Full profile & sources'),'file-text',v.id,'textbtn wide')}${note}`}</div>`
}
function deadlineFlag(x){
 if(!x||!Number.isFinite(Date.parse(x.utc)))return tag(t('待公布','TBA'));
 if(Date.parse(x.utc)<Date.now())return tag(t('已截止','Closed'));
 if(x.abstractUtc&&Date.parse(x.abstractUtc)<Date.now())return tag(t('摘要已截止','Abstract closed'),'t4');
 const n=Math.ceil((Date.parse(x.utc)-Date.now())/864e5);
 return tag(n<=1?t('24 小时内','Within 24 h'):t(`余 ${n} 天`,`${n} days left`),n<=7?'t4':'t1')
}
function full(id){
 const v=byId.get(id);if(!v)return;
 showDialog('detail',t('完整档案','Full profile'),profile(v,true),'details',{id})
}
function miniRow(v,trailing=''){
 const c=v.kind==='c',d=getD(v);
 return `<div class="minirow">
 <button type="button" data-do="full" data-id="${text(v.id)}" class="textspot"><div class="row"><strong>${text(cleanAbbr(v))}</strong>${c?grade(v.ccf,'CCF '):grade(v.q)}${!c&&v.ccf?grade(v.ccf,'CCF '):''}</div><span>${text(v.name)}</span></button>
 <div class="minival">${c?deadlineFlag(d.schedule.next||d.schedule.last):'JIF '+fmt(v.jif,1)}</div>${trailing}</div>`
}
function showCompare(){
 const a=compare.map(i=>byId.get(i)).filter(Boolean);
 if(!a.length)return showDialog('compare',t('横向对比','Compare'),blank(t('对比清单为空','No venues to compare'),t('在档案或总表中添加最多 5 项。','Select up to five venues in a profile or directory.'),btn('compare-search',t('搜索刊会','Find a venue'),'search')));
 const rows=[[t('名称','Full name'),v=>text(v.name)],['CCF',v=>grade(v.ccf)||'—'],[t('研究领域','Fields'),v=>text(uniq([...areas(v,v.kind==='c'?'conf':'cs'),...(v.ccfAreas||[])]).map(fieldName).join(' · '))||'—']];
 if(a.some(v=>v.kind==='j'))rows.push(['2025 JIF',v=>fmt(v.jif,1)],['JCR',v=>v.q?`${grade(v.q)} ${val(v.rank)}`:'—'],['2025 JCI',v=>fmt(v.jci,2)],[t('中科院 2025','CAS 2025'),v=>val(v.cas)],[t('新锐 2026','Xinrui 2026'),v=>val(v.xr)],[t('首次决定','First decision'),v=>days(v.firstDays)],[t('外审','Peer review'),v=>days(v.reviewDays)],[t('投稿至录用','To acceptance'),v=>days(v.acceptDays)],[t('论文样本录用天数','Sample days'),v=>days(v.sampleAcceptDays)],[t('发文量 2025','2025 works'),v=>fmt(getD(v).vol)],[t('增幅 2022–25','Growth 2022–25'),v=>growth(getD(v).growth)],[t('出版模式','Model'),v=>text(oaLabel(v.oa))],['APC · USD',v=>asMoney(v.apcUsd)],[t('篇幅','Length'),v=>val(v.limitText|| (v.wordLimit?fmt(v.wordLimit)+t(' 词',' words'):v.pageLimit?fmt(v.pageLimit)+t(' 页',' pages'):null))]);
 if(a.some(v=>v.kind==='c'))rows.push([t('最近全文截止','Upcoming deadline'),v=>fullDate(getD(v).schedule.next?.utc)],[t('地点','Location'),v=>val(v.event?.place)],[t('会议投稿量','Submissions'),v=>fmt(getD(v).submitted)],[t('会议录用量','Accepted'),v=>fmt(getD(v).accepted)]);
 rows.push([t('录用率','Acceptance'),v=>pct(getD(v).rate)+(getD(v).rateYear?' · '+getD(v).rateYear:'')],[t('出版 / 主办','Publisher'),v=>val(v.publisher)],[t('笔记','Notes'),v=>val(notes[v.id])]);
 showDialog('compare',t('横向对比','Compare')+' · '+a.length+'/5',`<div class="tablewrap compare"><table><thead><tr><th>${t('指标','Metric')}</th>${a.map(v=>`<th>${btn('full',text(cleanAbbr(v)),'',v.id,'entry')}${ib('cmp','x',t('移除','Remove'),v.id)}</th>`).join('')}</tr></thead><tbody>${rows.map(([k,fn])=>`<tr><th>${k}</th>${a.map(v=>`<td>${fn(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="actions">${a.length<5?btn('compare-search',t('继续添加','Add venue'),'plus'):''}${btn('clear-compare',t('清空','Clear'),'trash-2')}${btn('export-compare',t('导出对比数据','Export selection'),'download','','btn primary')}</div>`,'large')
}

