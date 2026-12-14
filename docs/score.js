"use strict";
function scoreLabels(){
 return isConf()?[t('CCF 等级','CCF tier'),t('准备时间适配','Lead time fit'),t('历年录用率','Recent acceptance'),t('最近录用量','Accepted papers'),t('数据新近度','Recency')]:[t('学术影响力','Impact'),t('审稿速度','Review speed'),t('公开录用率','Acceptance'),t('发文量与增幅','Volume & growth'),t('篇幅宽容度','Length flexibility')]
}
function presets(){
 return isConf()?[[t('均衡','Balanced'),[35,25,15,15,10]],[t('优先级别','Tier'),[65,10,10,10,5]],[t('近期截稿','Timing'),[20,50,15,10,5]],[t('录用规模','Capacity'),[20,10,25,35,10]]]:[[t('均衡','Balanced'),[35,25,15,15,10]],[t('优先快审','Fast'),[15,55,15,10,5]],[t('优先影响力','Impact'),[65,15,5,10,5]],[t('长文友好','Length'),[20,15,10,10,45]]]
}
function scorePage(){
 const f=state.score,c=isConf(),p=(k,arr,n)=>field(n,pick(k,arr,f[k],n,'','score')),num=(k,label)=>field(label,input(k,f[k],t('不限','Any'),'number','score','min="0"'));
 return `<div class="split scoring"><section class="panel settings"><div class="sectionrow"><h2>${t('投稿条件','Requirements')}</h2>${btn('score-reset',t('重置','Reset'),'rotate-ccw','','textbtn')}</div>
 <div class="formgrid">
 ${state.group==='multi'?'':p('area',fieldOpts(),t('研究领域','Field'))}${p('ccf',gradeOpts(),t('CCF 等级','CCF rank'))}
 ${c?num('target',t('准备天数','Days to prepare'))+num('accept',t('最低录用率 (%)','Min. rate (%)')):
 p('q',qOpts(),t('JCR 分区','JCR quartile'))+p('cas',zoneOpts(t('中科院','CAS')),t('中科院大类','CAS tier'))+num('days',t('初审上限（天）','First decision (days)'))+num('words',t('稿件词数','Words'))+num('pages',t('稿件页数','Pages'))+num('apc',t('OA 费用上限 (USD)','APC cap (USD)'))}
 </div>
 ${c?check('onlyOpen',f.onlyOpen,t('仅看仍可新投稿的轮次','Upcoming rounds only'),'score'):''}
 ${explain(c?t('若有多个轮次，优先选出能满足准备时间且摘要尚未截稿的最近一轮。','We use the nearest future round allowing enough time and an open abstract deadline.'):t('数值门槛会排除相应数据缺失的期刊。页数和词数分别筛选。','Limits exclude entries without the corresponding metric. Words and pages are separate.'))}
 <div class="sectionrow"><h2>${t('五维权重','Five weights')}</h2><span id="wt-total" class="sub"></span></div>
 <div class="row wraprow">${presets().map(([label],i)=>btn('preset',label,'',i,'chip '+(i===f.preset?'active':''))).join('')}</div>
 ${scoreLabels().map((l,i)=>`<label class="slider"><span>${l}<output id="wt${i}">${f.w[i]}%</output></span><input type="range" aria-label="${l}" min="0" max="100" value="${f.w[i]}" data-weight="${i}"></label>`).join('')}
 ${check('require',f.require,t('只显示加权维度均有数据的条目','Require all weighted dimensions'),'score')}</section>
 <section class="panel ranked"><div class="sectionrow"><h2>${c?t('选会推荐','Conference matches'):t('选刊推荐','Journal matches')} <span class="count" id="score-number"></span></h2>${btn('score-export',t('导出排序','Export ranking'),'download','','textbtn')}</div>
 <p class="sub">${t('按当前目录的百分位评分。缺失维度按中性 50 分计，覆盖度为有数据的权重占比。分数不表示录用概率。','Percentiles are relative to this directory. Missing dimensions receive a neutral 50. Coverage is the observed weight share. Scores do not predict acceptance.')}</p>
 <details class="methods"><summary>${t('计算方法','How scores are calculated')}</summary><p>${c?t('A、B、C 分别为 100、70、40 分。准备时间足够的轮次越接近目标越高，过期且无后续轮次计 0 分。录用率和录用篇数按最近披露届次百分位计算，统计每早一年新近度降低 15 分。','Tiers A/B/C map to 100/70/40. Time fit favors the closest feasible deadline. Expired rounds score 0. Recent rates and counts use percentiles. Recency loses 15 points per year.'):t('影响力取 JIF 和 JCI 的平均百分位，速度取首次决定和外审天数的反向百分位均值，录用率单列。发文量和 2022–25 增幅取平均百分位。篇幅分开比较词数与页数上限，无硬性字数上限记 100 分。每项只对已知子指标取平均。','Impact averages JIF and JCI percentiles. Speed inversely ranks initial and peer review duration. Acceptance uses disclosed rates. Capacity averages volume and growth. Word and page caps are ranked separately. Submetrics are averaged when available.')}</p></details>
 <div id="scores"></div></section></div>`
}
function scores(){
 const f=state.score,allv=members(),c=isConf(),total=sum(f.w),arrays={};
 if(!total)return [];
 for(const k of c?['rate','accepted']:['jif','jci','firstDays','reviewDays','rate','vol','growth','wordLimit','pageLimit']){
  arrays[k]=allv.map(v=>getVal(v,k)).filter(defined).sort((a,b)=>a-b)
 }
 function rank(v,k,reverse=false){
  const n=getVal(v,k),arr=arrays[k];if(!defined(n))return null;
  if(arr.length<=1)return 50;
  const p=50*(arr.indexOf(n)+arr.lastIndexOf(n))/(arr.length-1);return reverse?100-p:p
 }
 const avg=(...x)=>x.some(defined)?sum(x)/x.filter(defined).length:null;
 const rows=[];
 for(const v of allv){
  if(!meets(v,f))continue;
  const d=getD(v),goal=Math.max(0,+f.target||0),S=d.schedule;
  const remain=x=>(Date.parse(x.utc)-Date.now())/86400000;
  const match=S.active.find(x=>remain(x)>=goal)||S.active.at(-1);
  if(c&&f.onlyOpen&&(!match||remain(match)<goal))continue;
  const fit=match?(remain(match)<goal?Math.max(0,60*remain(match)/Math.max(1,goal)):100/(1+(remain(match)-goal)/90)):S.last?0:null;
  const values=c?[({A:100,B:70,C:40})[v.ccf],fit,rank(v,'rate'),rank(v,'accepted'),d.rateYear?Math.max(0,100-15*Math.max(0,Number(db.meta.asOf.slice(0,4))-d.rateYear)):null]:
  [avg(rank(v,'jif'),rank(v,'jci')),avg(rank(v,'firstDays',true),rank(v,'reviewDays',true)),rank(v,'rate'),avg(rank(v,'vol'),rank(v,'growth')),v.wordUnlimited?100:avg(rank(v,'wordLimit'),rank(v,'pageLimit'))];
  const weight=sum(values.map((n,i)=>defined(n)?f.w[i]:0));if(!weight||f.require&&weight<total)continue;
  const score=sum(values.map((n,i)=>(n??50)*f.w[i]))/total;
  rows.push({v,score,values,coverage:weight/total*100,match})
 }
 return rows.sort((a,b)=>b.score-a.score||b.coverage-a.coverage||a.v.name.localeCompare(b.v.name,'en'))
}
function fillScores(){
 const a=scores(),w=state.score.w,sw=sum(w);
 $('score-number').textContent=a.length;$('wt-total').textContent=t('自动归一化','Normalized');
 w.forEach((v,i)=>$('wt'+i).textContent=sw?pct(100*v/sw,0):'0%');
 all('[data-do="preset"]').forEach(el=>el.classList.toggle('active',+el.dataset.id===state.score.preset));
 $('scores').innerHTML=(a.slice(0,state.scoreCount).map(({v,score,coverage,values,match},i)=>{
 const d=getD(v);
 return `<div class="scoreline"><span class="ord">${String(i+1).padStart(2,'0')}</span><div class="scorebody"><div class="row wraprow">${btn('full',text(cleanAbbr(v)),'',v.id,'entry')}${grade(quarter(v,state.score.area))}${grade(v.ccf,'CCF ')}<span class="push row">${favBtn(v)}${cmpBtn(v,true)}</span></div>
 <p class="prof-name">${text(v.name)}</p>
 <div class="row wraprow sub">${isConf()?`${t('截稿','Deadline')} ${fullDate(match?.utc)} · ${t('录用率','Rate')} ${pct(d.rate)}`:`JIF ${fmt(v.jif,1)} · JCI ${fmt(v.jci,2)} · ${t('初审','First')} ${days(v.firstDays)} · ${t('发文','Volume')} ${fmt(d.vol)}`}</div>
 <details><summary>${t('查看分项','Breakdown')} · ${t('覆盖度','Coverage')} ${pct(coverage,0)}</summary>${values.map((vs,j)=>pair(scoreLabels()[j],(defined(vs)?fmt(vs,1):'—')+' × '+pct(w[j]/sw*100,0))).join('')}</details></div>
 <div class="scoretotal"><b>${fmt(score,1)}</b><div class="track"><div style="width:${score}%"></div></div></div></div>`}).join('')||blank(sw?t('没有满足条件的记录','No matching entries'):t('请至少设置一项非零权重','Set a non-zero weight'),'',btn('score-reset',t('重置条件','Reset'),'rotate-ccw')))+(a.length>state.scoreCount?btn('score-more',t('显示更多','Load more'),'plus','','btn wide'):'')
}
function domainData(){
 const c=isConf(),allv=members(),multi=state.group==='multi';
 const keys=multi?['Q1','Q2','Q3','Q4']:fieldList();
 return keys.map(k=>{
  const a=allv.filter(v=>multi?v.q===k:areas(v).includes(k)),ranks=c?['A','B','C']:['Q1','Q2','Q3','Q4'];
  const counts=ranks.map(x=>a.filter(v=>(c?v.ccf:quarter(v,k))===x).length);
  const med=k=>meanMedian(a.map(v=>getVal(v,k)));
  const same=a.filter(v=>defined(v.pubs?.[3])&&defined(v.pubs?.[0])),s0=sum(same.map(v=>v.pubs[0]));
  return {k,a,counts,ranks,rate:med('rate'),volume:sum(a.map(v=>getD(v).vol)),change:s0?100*(sum(same.map(v=>v.pubs[3]))/s0-1):null,first:med('firstDays'),jif:med('jif'),jci:med('jci'),submitted:med('submitted'),open:a.filter(v=>getD(v).schedule.active.length).length,covered:a.filter(v=>defined(getD(v).rate)).length}
 }).sort((a,b)=>multi?a.k.localeCompare(b.k):b.a.length-a.a.length)
}
function domains(){
 const c=isConf(),multi=state.group==='multi',data=domainData(),counts=[t('数量','Count'),c?'CCF A':'Q1'];
 const headers=[multi?t('分区','Quartile'):t('领域','Field'),...counts,...(c?[t('待截稿','Open'),t('投稿量中位数','Median submissions'),t('录用率中位数','Median rate'),t('录用率样本','Rate N')]:[t('JIF 中位数','Median JIF'),t('JCI 中位数','Median JCI'),t('2025 发文','2025 works'),t('22–25 增幅','Growth'),t('初审中位数','Median days'),t('录用率中位数','Med. rate')]),c?t('等级结构','Tier mix'):t('分区结构','Quartiles')];
 return `<section class="panel domains"><div class="sectionrow"><h2>${groupName(state.group)} · ${multi?t('分区对比','Quartile comparison'):t('领域对比','Field comparison')}</h2>${btn('domain-export',t('导出统计','Export'),'download','','textbtn')}</div>
 <p class="sub">${multi?t('综合性科学期刊按 JCR 分区汇总。','Grouped by multidisciplinary quartile.'):t('跨领域刊会在各所属领域分别计入。点击领域名称查看明细，中位数只使用非空样本。','Multi-field entries count in each field. Select a field for details. Medians exclude missing values.')}</p>
 <div class="tablewrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${data.map(o=>`<tr>
 <td>${btn('domain',text(fieldName(o.k)),'',o.k,'entry')}</td><td>${o.a.length}</td><td>${o.counts[0]} <small>${pct(100*o.counts[0]/o.a.length,0)}</small></td>
 ${(c?[o.open,fmt(o.submitted),pct(o.rate),o.covered]:[fmt(o.jif,1),fmt(o.jci,2),fmt(o.volume),growth(o.change),days(o.first),pct(o.rate)]).map(v=>`<td>${v}</td>`).join('')}
 <td><div class="mix">${o.ranks.map((g,i)=>`<i class="${cols[g]}" style="width:${100*o.counts[i]/o.a.length}%" title="${g} · ${o.counts[i]}"></i>`).join('')}</div></td></tr>`).join('')}</tbody></table></div>
 <div class="actions">${(data[0]?.ranks||[]).map(k=>`<span class="row sub"><span class="dot ${cols[k]}"></span>${k}</span>`).join('')}</div></section>`
}

