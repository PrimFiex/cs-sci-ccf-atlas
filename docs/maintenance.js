"use strict";
const numkeys=new Set([...numFields,'publicationWeeks','jcrArts','jcrCites','five','jif24']);
const linkkeys=new Set(['openalex','home','submit','guide','metricsUrl','apcUrl','dblp','oaHome','ccfUrl','secondaryUrl']);
const stringAllowed=(x,max=4000)=>typeof x==='string'&&x.length<=max;
function validateCatalog(next){
 const reject=why=>{throw new Error(t('数据校验未通过','Invalid data')+' · '+why)};
 if(!next||next.meta?.schema!==1||!Array.isArray(next.venues)||!next.venues.length||next.venues.length>15000||!/^\d{4}-\d{2}-\d{2}$/.test(next.meta.asOf))reject('schema');
 const used=new Set();
 for(const v of next.venues){
  if(!v||!stringAllowed(v.id,96)||!/^[a-zA-Z0-9_-]+$/.test(v.id)||used.has(v.id)||!stringAllowed(v.name,550)||!v.name.trim()||!['j','c'].includes(v.kind))reject('ID / '+t('名称','name'));
  used.add(v.id);
  const bad=key=>reject(v.name+' · '+key);
  if(!Array.isArray(v.scopes)||!v.scopes.length||v.scopes.some(x=>!CATS.includes(x)||(v.kind==='c')!==(x==='conf')))bad('scopes');
  for(const [k,x] of Object.entries(v)){
   if(x==null)continue;
   if(['__proto__','constructor','prototype'].includes(k))bad(k);
   if(numkeys.has(k)&&(!defined(x)||x<0||x>1e9||k==='acceptRate'&&x>100||['xr','cas'].includes(k)&&![1,2,3,4].includes(x)))bad(k);
   if(linkkeys.has(k)&&x&&!urlok(x))bad(k);
   if(!['event','pubs','subjects','acceptance','scopes','ccfAreas','pages'].includes(k)&&!['string','number','boolean'].includes(typeof x))bad(k)
  }
  if(v.q&&!/^Q[1-4]$/.test(v.q)||v.ccf&&!/^[ABC]$/.test(v.ccf))bad('JCR / CCF');
  if(v.kind==='c'&&(!v.ccf||!v.abbr))bad('CCF / '+t('简称','acronym'));
  if(v.pubs&&(!Array.isArray(v.pubs)||v.pubs.length!==5||v.pubs.some(n=>n!=null&&(!Number.isInteger(n)||n<0))))bad('pubs');
  if(v.pages&&(!Array.isArray(v.pages)||v.pages.some(n=>!Number.isInteger(n))))bad('pages');
  if(v.subjects&&(!Array.isArray(v.subjects)||v.subjects.some(row=>!Array.isArray(row)||row.length!==3||row.some(x=>!stringAllowed(x,300)))))bad('subjects');
  if(v.ccfAreas&&(!Array.isArray(v.ccfAreas)||v.ccfAreas.some(n=>!stringAllowed(n,250))))bad('ccfAreas');
  if(v.acceptance&&(!Array.isArray(v.acceptance)||v.acceptance.some(x=>!x||!Number.isInteger(x.year)||!defined(x.rate)||x.rate>100||x.rate<0||[x.submitted,x.accepted].some(n=>n!=null&&(!Number.isInteger(n)||n<0)))))bad('acceptance');
  if(v.event&&(typeof v.event!=='object'||Array.isArray(v.event)||v.event.year!=null&&!Number.isInteger(v.event.year)))bad('event');
  if(v.event?.deadlines&&(!Array.isArray(v.event.deadlines)||v.event.deadlines.some(x=>!x||!Number.isFinite(Date.parse(x.utc))||!Object.entries(x).every(([k,y])=>y==null||typeof y==='string'&&(!k.endsWith('Utc')||Number.isFinite(Date.parse(y)))))))bad('deadlines')
 }
 return next
}
function normalizedField(k,x){
 if(x==null||x===''||x==='—')return undefined;
 if(typeof x==='string')x=x.trim();
 if(numkeys.has(k)||k==='year'){
  const val=Number(String(x).replace(/,/g,'').replace(/%$/,''));
  if(!Number.isFinite(val))throw Error(k+' · '+t('需要数字','Enter a number'));
  return val
 }
 return String(x).trim()
}
function changed(old,nw){
 const keys=uniq([...Object.keys(old),...Object.keys(nw)]).filter(k=>k!=='edited');
 return keys.filter(k=>JSON.stringify(old[k]??null)!==JSON.stringify(nw[k]??null))
}
function syncSubject(v,before){
 if(v.subjects?.length&&(v.q!==before.q||v.rank!==before.rank)){
  v.subjects[0][1]=v.q||'N/A';v.subjects[0][2]=v.rank||'N/A'
 }
 if(v.kind==='j'&&v.ccf!==before.ccf){
  if(!v.ccf){v.scopes=v.scopes.filter(x=>x!=='ccfj');delete v.ccfAreas}
  else if(!v.scopes.includes('ccfj'))v.scopes.push('ccfj')
 }
}
function sheetData(wb){
 let a=structuredClone(db),map=new Map(a.venues.map(v=>[v.id,v])),seen=new Set();
 for(const n of ['期刊总表','会议总表']){
  const ws=wb.Sheets[n];if(!ws?.['!ref'])continue;
  const g=XLSX.utils.decode_range(ws['!ref']);
  if(g.e.r>16000||g.e.c>250)throw Error(t('表格过大','Sheet too large'));
  const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:null,raw:true,blankrows:true,range:0});
  const idx=rows.findIndex((r,i)=>i<10&&r[0]==='ID');
  if(idx<0)throw Error(n+' · '+t('找不到 ID 表头','Missing ID header'));
  const headers=rows[idx],isj=n==='期刊总表',book=headers.includes(isj?'期刊名称':'会议名称');
  const mapping={...(isj?journalFields:confFields),...(book?{name:isj?'期刊名称':'会议名称',ccf:'CCF 等级',idx:'收录索引',q:'JIF 分区',jif:'JIF',jci:'JCI',cas:'中科院分区',xr:'新锐分区',rank:'学科排名',apcUsd:'APC（美元）',acceptRate:'录用率',oa:'开放模式',publisher:'出版社',note:'备注',publicationWeeks:'出版周数',wordLimit:'字数上限（词）',pageLimit:'页数上限（页）',limitText:'篇幅限制',metricsUrl:'投稿指标链接'}:{})};
  if(!isj){for(const key of Object.keys(mapping))if(!Object.hasOwn(confFields,key))delete mapping[key]}
  for(let r=idx+1;r<rows.length;r++){
   const cells=rows[r],id=String(cells[0]||'').trim();
   if(!id&&!cells.some(v=>v!=null&&v!==''))continue;
   const v=map.get(id);if(!v||seen.has(id)||v.kind!==(isj?'j':'c'))throw Error(t('未知或重复的 ID','Unknown or duplicate ID')+' · '+(id||r+1));
   seen.add(id);
   const getCol=h=>{
    const i=headers.indexOf(h);
    if(i<0)return null;
    const cell=ws[XLSX.utils.encode_cell({r,c:i})];
    return cell?.f!=null?null:{value:cells[i],target:cell?.l?.Target}
   };
   for(const [k,h] of Object.entries(mapping)){
    const ob=getCol(h);if(!ob)continue;let value=ob.value;
    if(value==null||value==='')continue;
    if(linkkeys.has(k)&&!urlok(value)&&ob.target)value=ob.target;
    if(k==='acceptRate'&&book&&defined(value))value=+(100*value).toFixed(4);
    if(k==='acceptRate'&&book&&typeof value==='string'&&value.match(/%/))value=parseFloat(value);
    if(value==='—'&&!v[k])continue;
    const x=normalizedField(k,value);
    if(x===undefined)delete v[k];else v[k]=x
   }
   if(isj)years.forEach((y,i)=>{
    const cell=getCol(y+(book?' 文献量':' 发文'));
    if(cell&&cell.value!=null&&cell.value!==''){
     v.pubs??=Array(5).fill(null);v.pubs[i]=cell.value==='—'?null:Number(cell.value)
    }
   });
   if(!isj){
    const fields=book?{year:'日程年份',place:'举办地点',date:'会议日期',link:'会议官网',cfp:'征稿通知',submission:'投稿入口',limit:'篇幅限制',note:'备注',source:'日程来源'}:{year:'届次',place:'地点',date:'日期',link:'官网',cfp:'征稿',limit:'篇幅说明',source:'日程来源'};
    for(const [k,h] of Object.entries(fields)){
     const ob=getCol(h);if(!ob||ob.value==null||ob.value===''||ob.value==='—')continue;
     v.event??={};v.event[k]=normalizedField(k,ob.target&&!urlok(ob.value)?ob.target:ob.value)
    }
   }
   const before=byId.get(id);syncSubject(v,before);
   if(changed(before,v).length)v.edited=true
  }
 }
 if(!seen.size)throw Error(t('请导入带 ID 的期刊总表或会议总表','Use a directory exported by this site'));
 return validateCatalog(a)
}
function previewChange(next,name,personal){
 validateCatalog(next);
 const ids=new Set(next.venues.map(v=>v.id)),removed=db.venues.filter(v=>!ids.has(v.id)),diff=[],added=[];
 for(const v of next.venues){
  const old=byId.get(v.id);if(!old){added.push(v);continue}
  const fields=changed(old,v);if(!fields.length)continue;
  diff.push({v,old,fields})
 }
 const label=k=>journalFields[k]||confFields[k]||({pubs:'年度发文',event:'会议届次与截止',subjects:'学科分区',acceptance:'历年录用',scopes:'所属目录'})[k]||k;
 const desc=v=>v==null?'—':typeof v==='object'?brief(JSON.stringify(v),200):String(v);
 const log=[...added.map(x=>'＋ '+x.name),...removed.map(x=>'− '+x.name),...diff.flatMap(({v,old,fields})=>fields.map(k=>`${cleanAbbr(v)} · ${label(k)}  ${desc(old[k])} → ${desc(v[k])}`))];
 pending={next,name,personal};
 showDialog('import',t('应用前核对变更','Review changes'),`<div class="audit"><span class="sub">${text(name)}</span><div class="metrics">${metricBox(t('新增','New'),added.length)}${metricBox(t('修改','Changed'),diff.length)}${metricBox(t('移除','Removed'),removed.length)}</div>
 ${personal?explain(t('此备份将同时恢复收藏、对比和笔记，覆盖本机的对应内容。','This backup replaces the saved venues, comparison list and notes on this device.')):''}
 <div class="changes">${log.slice(0,80).map(x=>`<p>${text(x)}</p>`).join('')||t('没有指标变化。','No changes.')}${log.length>80?`<small>${t('仅显示前 80 处变化，总计 ','Showing the first 80 of ')}${log.length}</small>`:''}</div>
 <div class="actions">${btn('close',t('取消','Cancel'),'x')}${log.length||personal||next.meta.asOf!==db.meta.asOf?btn('apply-import',t('确认应用','Apply changes'),'check','','btn primary'):''}</div></div>`)
}
async function readFile(file){
 if(!file)return;
 try{
  if(file.size>24*1024*1024)throw Error(t('请选择 24 MB 以内的文件','Use a file below 24 MB'));
  if(/\.json$/i.test(file.name)){
   const obj=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
   const personal=obj.personal;
   if(personal&&(!Array.isArray(personal.favorites)||!Array.isArray(personal.compare)||personal.compare.length>5||!personal.notes||typeof personal.notes!=='object'||Object.values(personal.notes).some(x=>!stringAllowed(x,8000))||[...personal.favorites,...personal.compare].some(x=>!stringAllowed(x,96))))throw Error(t('个人备份格式错误','Invalid backup'));
   previewChange({meta:obj.meta,venues:obj.venues},file.name,personal)
  }else if(/\.xlsx$/i.test(file.name)){
   const wb=XLSX.read(await file.arrayBuffer(),{type:'array',sheetRows:16003,bookVBA:false});
   previewChange(sheetData(wb),file.name)
  }else throw Error(t('仅支持 .xlsx 与 .json','Choose .xlsx or .json'))
 }catch(err){showDialog('error',t('无法导入','Import failed'),`<p>${text(err.message)}</p>${explain(t('现有数据未变更。请检查表头、记录 ID 和数据格式。','Nothing was changed. Check file format and IDs.'))}`)}
}
function editForm(id){
 const old=byId.get(id),c=old?old.kind==='c':isConf(),v=old||{},e=v.event||{},r=e.deadlines||[];
 const fld=(k,l,x=v[k],type='text',extra='')=>`<label class="formfield ${k==='name'?'span2':''}"><span>${l}</span><input name="${k}" type="${type}" ${type==='number'?'step="any" min="0"':''} ${extra} value="${text(x??'')}"></label>`;
 const sel=(k,l,list,x)=>field(l,`<div class="select"><select name="${k}">${opt(list,x)}</select>${icon('chevron-down',15)}</div>`);
 const n=(k,l,x=v[k])=>fld(k,l,x,'number',k==='acceptRate'?'max="100"':'');
 const co=[['','—'],...['A','B','C'].map(x=>[x,'CCF '+x])],z=[['','—'],...[1,2,3,4].map(x=>[x,x+t(' 区','')])];
 const list=Object.keys(CCF).map(k=>[k,fieldName(k)]),subjects=Object.keys(CS).map(k=>[k,fieldName(k)]);
 const times=Array.from({length:r.length+1},(_,i)=>r[i]||{});
 const datetime=x=>x?new Date(Date.parse(x)+8*36e5).toISOString().slice(0,19):'';
 showDialog('editor',old?t('编辑本地记录','Edit locally'):t('新增本地记录','New local entry'),`<form id="editform"><div class="formgrid">
 ${fld('name',c?t('会议全称','Full conference name'):t('期刊全称','Full journal name'),v.name,'text','required maxlength="440"')}${fld('abbr',t('简称','Acronym'),v.abbr,'text',c?'required':'')}${fld('publisher',t('主办 / 出版','Publisher'))}${sel('ccf','CCF',c||!old&&state.group==='ccfj'?co.slice(1):co,v.ccf)}
 ${sel('ccfArea',t('CCF 主领域','CCF field'),c||!old&&state.group==='ccfj'?list:[['','—'],...list],v.ccfAreas?.[0])}
 ${c?`${n('year',t('届次年份','Year'),e.year)}${fld('place',t('地点','Place'),e.place)}${fld('date',t('会议日期','Meeting dates'),e.date)}${fld('limit',t('篇幅说明','Page limit'),e.limit)}${fld('link',t('官网','Website'),e.link,'url')}${fld('cfp',t('征稿页','Call for papers'),e.cfp,'url')}`:
 `${fld('issn','ISSN')}${fld('eissn','eISSN')}${n('jif','2025 JIF')}${n('jci','2025 JCI')}
 ${sel('q',t('分区','Quartile'),qOpts().slice(0,5).map(([k,l])=>[k,k||'—']),v.q)}
 ${fld('rank',t('学科排名','Rank'))}
 ${!old&&state.group!=='ccfj'?sel('subject',t('学科','Field'),state.group==='multi'?subjects.slice(-1):subjects.slice(0,-1),''):''}
 ${sel('cas',t('中科院分区','CAS'),z,v.cas)}${sel('xr',t('新锐分区','Xinrui'),z,v.xr)}
 ${n('firstDays',t('初审天数','First decision days'))}${n('reviewDays',t('外审天数','Review days'))}${n('acceptDays',t('录用天数','Days to acceptance'))}${n('acceptRate',t('录用率 (%)','Acceptance (%)'))}
 ${n('wordLimit',t('字数上限','Word cap'))}${n('pageLimit',t('页数上限','Page cap'))}${fld('limitText',t('篇幅说明','Length policy'))}${n('apcUsd','APC (USD)')}${sel('oa',t('出版模式','Model'),[['','—'],['Open',oaLabel('Open')],['Hybrid',oaLabel('Hybrid')],['Subscription',oaLabel('Subscription')]],v.oa)}
 ${years.map((y,i)=>n('vol'+i,y+t(' 发文',' works'),v.pubs?.[i])).join('')}${fld('home',t('期刊主页','Homepage'),v.home,'url')}${fld('guide',t('作者指南','Guide'),v.guide,'url')}${fld('submit',t('投稿入口','Submit'),v.submit,'url')}${fld('metricsUrl',t('指标来源','Evidence'),v.metricsUrl,'url')}`}
 </div>${c?times.map((x,i)=>`<div class="block"><h3>${i===r.length?t('补充轮次（可选）','Add round (optional)'):t('轮次 ','Round ')+(i+1)} · ${dtScope()}</h3><div class="formgrid">${fld('abstract'+i,t('摘要截止','Abstract'),datetime(x.abstractUtc),'datetime-local','step="1"')}${fld('utc'+i,t('全文截止','Paper'),datetime(x.utc),'datetime-local','step="1"')}${fld('comment'+i,t('轮次说明','Round description'),x.comment)}</div></div>`).join(''):''}
 ${explain(t('仅修改当前浏览器中的副本。留空可清除对应的可编辑指标。','Local edits only. Leave an editable metric empty to clear it.'))}
 <p class="danger" id="edit-error"></p><div class="actions">${btn('close',t('取消','Cancel'))}<button class="btn primary" type="submit">${icon('save')}${t('保存修改','Save')}</button></div></form>`,'editor',{id});
 $('editform').onsubmit=async ev=>{
  ev.preventDefault();
  try{
   const values=Object.fromEntries(new FormData(ev.target)),next=structuredClone(db);
   const out=old?next.venues.find(o=>o.id===id):{id:(c?'c-':'j-')+Date.now(),kind:c?'c':'j',scopes:[state.group],idx:!c&&state.group!=='ccfj'?'SCIE':undefined};
   for(const k of ['name','abbr','publisher','ccf',...(!c?Object.keys(journalFields):[])]){
    if(!Object.hasOwn(values,k))continue;
    const x=normalizedField(k,values[k]);if(x===undefined)delete out[k];else out[k]=x
   }
   if(!out.name||c&&!out.abbr)throw Error(t('请填写名称和会议简称','Enter a title and conference acronym'));
   if(!old&&db.venues.some(x=>x.kind===out.kind&&norm(x.name)===norm(out.name)))throw Error(t('同名记录已存在','Name already exists'));
   if(out.ccf&&!values.ccfArea)throw Error(t('请为 CCF 条目指定领域','Choose a CCF field'));
   if(out.ccf)out.ccfAreas=uniq([values.ccfArea,...(v.ccfAreas||[]).slice(1)]);else delete out.ccfAreas;
   if(c){
    const evt={...e,deadlines:[]};
    for(const k of ['year','place','date','limit','link','cfp']){const val=normalizedField(k,values[k]);if(val===undefined)delete evt[k];else evt[k]=val}
    times.forEach((m,i)=>{
     const due=values['utc'+i],abs=values['abstract'+i];
     if(!due&&!abs)return;
     if(!due||abs&&abs>due)throw Error(t('请检查摘要和全文截止时间','Check deadline order'));
     const utc=x=>new Date(x+'+08:00').toISOString().replace('.000Z','Z');
     const rec={...m,utc:utc(due),comment:values['comment'+i]||undefined,abstractUtc:abs?utc(abs):undefined};
     if(m.utc!==rec.utc||m.abstractUtc!==rec.abstractUtc)Object.assign(rec,{deadline:due.replace('T',' '),timezone:'UTC+8',abstract:abs?.replace('T',' ')});
     evt.deadlines.push(rec)
    });
    out.event=evt
   }else{
    out.pubs=years.map((_,i)=>values['vol'+i]===''?null:+values['vol'+i]);
    if(values.subject)out.subjects=[[values.subject,out.q||'N/A',out.rank||'N/A']];
    syncSubject(out,v)
   }
   if(!out.scopes.length)throw Error(t('当前条目只属于 CCF 期刊目录，请保留评级。','Keep the CCF tier for a CCF-only item.'));
   out.edited=true;if(!old)next.venues.unshift(out);
   await setVersion(validateCatalog(next),(old?t('编辑 ','Edit '):t('新增 ','Add '))+cleanAbbr(out))
  }catch(ex){$('edit-error').textContent=ex.message}
 }
}
function manage(action,id){
 switch(action){
 case 'edit':editForm(id);break;
 case 'new':editForm('');break;
 case 'js-data':download('catalog.js','window.ATLAS_DATA='+JSON.stringify({meta:db.meta,venues:db.venues}).replace(/</g,'\\u003c')+';\n','text/javascript;charset=utf-8');break;
 case 'json':case 'backup':{
  const personal=action==='backup'?{notes,compare,favorites:[...fav]}:undefined;
  download('CS_'+(personal?'backup':'snapshot')+'_'+db.meta.asOf+'.json',JSON.stringify({...db,personal}),'application/json;charset=utf-8');dismiss();break}
 case 'upload':$('infile').click();break;
 case 'apply-import':if(pending){setVersion(pending.next,t('导入 ','Import ')+pending.name,undefined,pending.personal);pending=null}break;
 case 'rollback':{const s=saved.find(s=>s.id===id);if(s)setVersion(s.data,s.label,id);break}
 case 'reset-base':setVersion(raw,'','');break;
 }
}
$('infile').addEventListener('change',e=>{readFile(e.target.files[0]);e.target.value=''});
for(const kind of ['dragover','dragleave','drop'])document.addEventListener(kind,e=>{
 const drop=$('drop');if(!drop||!drop.contains(e.target))return;
 e.preventDefault();drop.classList.toggle('over',kind==='dragover');
 if(kind==='drop')readFile(e.dataTransfer.files[0])
});

