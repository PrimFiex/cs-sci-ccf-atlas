"use strict";
function views(){
 const J='2025 JIF',A=t('录用率','Acceptance'),F=t('首次决定','First decision'),W=t('年发文量','Works'),C='2025 JCI';
 return isConf()?[
  [t('投稿量与录用率','Submissions & rate'),'submitted','rate',t('最近统计届投稿量','Submissions, latest edition'),A+' (%)','submitted',[t('投稿少 · 录用率高','Lower volume · high rate'),t('投稿多 · 录用率高','High volume · high rate'),t('投稿少 · 录用率低','Low volume · low rate'),t('投稿多 · 录用率低','High volume · low rate')]],
  [t('截稿时间与录用率','Time & acceptance'),'until','rate',t('距离全文截止（天）','Days until deadline'),A+' (%)','submitted',[t('近期 · 高录用率','Soon · high rate'),t('较远 · 高录用率','Later · high rate'),t('近期 · 低录用率','Soon · low rate'),t('较远 · 低录用率','Later · low rate')]]
 ]:[
  [t('JIF 与初审速度','JIF & speed'),'firstDays','jif',F+t('（天）',' (days)'),J,'vol',[t('高影响 · 初审快','High JIF · fast'),t('高影响 · 初审慢','High JIF · slow'),t('低影响 · 初审快','Low JIF · fast'),t('低影响 · 初审慢','Low JIF · slow')]],
  [t('JIF 与录用率','JIF & acceptance'),'rate','jif',A+' (%)',J,'vol',[t('高影响 · 低录用率','High JIF · low rate'),t('高影响 · 高录用率','High JIF · high rate'),t('低影响 · 低录用率','Low JIF · low rate'),t('低影响 · 高录用率','Low JIF · high rate')]],
  [t('发文量与增速','Volume & growth'),'vol','growth','2025 '+W,t('2022–25 增幅 (%)','2022–25 growth (%)'),'vol',[t('小规模 · 增幅高','Small · high growth'),t('大规模 · 增幅高','Large · high growth'),t('小规模 · 增幅低','Small · low growth'),t('大规模 · 增幅低','Large · low growth')]],
  [t('JCI 与 JIF','JCI & JIF'),'jci','jif',C,J,'vol',[t('高 JIF · 低 JCI','High JIF · low JCI'),t('双高','High JIF & JCI'),t('双低','Low JIF & JCI'),t('低 JIF · 高 JCI','Low JIF · high JCI')]]
 ]
}
function chartData(){
 const f=state.chart, a=members().filter(v=>(!f.area||areas(v).includes(f.area))&&(!f.rank||(isConf()?v.ccf:quarter(v,f.area))===f.rank)),m=views()[f.view]||views()[0];
 const data=a.map(v=>({v,x:getVal(v,m[1]),y:getVal(v,m[2]),n:getVal(v,m[5]),q:isConf()?v.ccf:quarter(v,f.area)})).filter(p=>defined(p.x)&&defined(p.y));
 const mx=meanMedian(data.map(p=>p.x)),my=meanMedian(data.map(p=>p.y));
 data.forEach(p=>p.zone=(p.x>mx?1:0)+(p.y<my?2:0));
 return {m,data,all:a.length,mx,my}
}
function profilePick(data){
 const items=data.map(p=>p.v).sort((a,b)=>cleanAbbr(a).localeCompare(cleanAbbr(b),'en'));
 return items.length?`<div class="select quickpick">${icon('search',15)}<select data-switch="venue" aria-label="${t('在图中选择刊会','Select a plotted venue')}" title="${t('切换档案','Switch profile')}">${opt(items.map(v=>[v.id,cleanAbbr(v)+' · '+v.name]),state.focus)}</select>${icon('chevron-down',14)}</div>`:''
}
function chartPage(){
 const c=state.chart,{m,data,all}=chartData();
 if(!data.some(x=>x.v.id===state.focus)){
  state.focus=(data.find(x=>x.v.abbr==='KBS')||data.find(x=>x.v.abbr==='AAAI')||[...data].sort((a,b)=>(b.n||0)-(a.n||0))[0])?.v.id
 }
 const choices=isConf()?['A','B','C']:['Q1','Q2','Q3','Q4'];
 return `<div class="split chart-layout ${c.full?'expanded':''}"><div class="chart-column"><section class="panel plotpanel">
 <div class="plotnav"><div class="segments views">${views().map(([s],i)=>btn('chart-mode',s,'',i,i===c.view?'seg active':'seg')).join('')}</div>${ib('expand',c.full?'minimize-2':'maximize-2',c.full?t('收起图表','Collapse'):t('扩展图表','Expand'))}</div>
 <div class="plottools"><div class="chips">${['',...choices].map(s=>btn('chart-rank',(s?`<span class="dot ${cols[s]}"></span>`:'')+(s||t('全部','All')),'',s,'chip '+(s===c.rank?'active':''))).join('')}</div>
 <div class="push row">${state.group==='multi'?'':pick('area',fieldOpts(),c.area,t('选择领域','Field'),'area-pick','chart')}
 <label class="ck" title="${t('使用对数坐标压缩长尾分布','Use log scaling')}"><input type="checkbox" data-chart="log" ${c.log?'checked':''}>${t('对数','Log')}</label></div></div>
 <div id="scatter" class="scatter"></div>
 <div class="plotfoot"><span>${icon('circle-dashed',15)}${t('气泡大小','Size')} · ${isConf()?t('投稿量','Submissions'):t('2025 发文量','2025 works')}</span><span><i class="dash"></i>${t('中位数','Median')}</span>
 ${btn('plotted',t(`已绘制 ${data.length} / ${all}`,`Plotted ${data.length} / ${all}`),'list-filter','','textbtn push',t('仅绘制横纵轴指标齐全的记录，点击查看明细','Show entries with both metrics'))}</div>
 </section><div id="zone-guide"></div></div><aside class="panel profile-panel"><div class="profile-top">${profilePick(data)}</div><div id="side">${profile(byId.get(state.focus))}</div></aside></div>`
}
function axis(values,log,k,pixels){
 const lo=Math.min(...values),hi=Math.max(...values),rate=k==='rate',neg=lo<0,step0=lo>0?Math.pow(10,Math.floor(Math.log10(lo))):1,ref=k==='growth'?25:0.5;
 const logarithmic=log&&!rate;
 const scale=logarithmic?(neg||lo===0?x=>Math.asinh(x/ref):x=>Math.log(x)):x=>x;
 const candidates=(logarithmic?[-10000,-5000,-2000,-1000,-500,-200,-100,-50,-20,-10,-5,-2,0,.01,.02,.05,.1,.2,.3,.5,.8,1,1.5,2,3,4,5,6,8,10,15,20,30,40,50,60,80,100,150,200,300,400,500,700,1000,1500,2000,3000,5000,8000,10000,15000,20000,30000,50000,100000,250000,500000,1000000]:[]);
 let min,max,ticks=[];
 if(logarithmic){
  const lower=candidates.filter(x=>x<=lo&&(x>0||lo<=0&&x<=lo)).at(-1)??lo;
  const upper=candidates.find(x=>x>=hi)??hi;
  min=scale(lower);max=scale(upper);
  if(max-min<.2){min-=.25;max+=.25}
  const minSpace=Math.max(.103,Math.min(.33,46/pixels));
  let last=-Infinity;
  for(const n of candidates){
   if(n<lower||n>upper||k==='firstDays'&&!Number.isInteger(n)||k==='until'&&!Number.isInteger(n))continue;
   const p=(scale(n)-min)/(max-min);
   if(p-last>=minSpace&&!(p>1-minSpace*.8&&n!==upper)){ticks.push(n);last=p}
  }
 }else{
  const range=Math.max((hi-lo)||Math.abs(hi),1),rawStep=range/Math.max(3,Math.min(8,Math.floor(pixels/65))),power=10**Math.floor(Math.log10(rawStep));
  const step=Math.max(['vol','firstDays','submitted','until'].includes(k)?1:0,[1,1.5,2,2.5,5,10].find(n=>n*power>=rawStep)*power||power*10);
  min=Math.floor(lo/step)*step;max=Math.ceil(hi/step)*step;
  if(min===max)max+=step;
  for(let i=0;i<25&&min+i*step<=max+.00001;i++)ticks.push(+(min+i*step).toFixed(4));
 }
 const span=max-min||1;min-=span*.04;max+=span*.04;
 return {pos:z=>(scale(z)-min)/(max-min),ticks}
}
function drawPlot(){
 const svg=$('scatter');if(!svg)return;
 const {m,data,mx,my}=chartData(),c=state.chart;
 if(!data.length){svg.innerHTML=blank(t('没有满足条件的完整数据','No complete pairs'),t('此视图只绘制同时具备两个指标的记录。','Both metrics are required.'),btn('chart-reset',t('重置图表','Reset chart'),'rotate-ccw'));$('zone-guide').innerHTML='';return}
 const W=svg.clientWidth,H=svg.clientHeight;if(W<60||H<60)return;
 const mobile=W<530,L=mobile?39:52,R=W-(mobile?13:22),T=32,B=H-49,w=R-L,h=B-T;
 const ax=axis(data.map(p=>p.x),c.log,m[1],w),ay=axis(data.map(p=>p.y),c.log,m[2],h);
 const xp=x=>L+ax.pos(x)*w,yp=y=>B-ay.pos(y)*h,X=xp(mx),Y=yp(my),compact=x=>Math.abs(x)>=1000?fmt(x/1000)+'k':fmt(x);
 const line=(x1,y1,x2,y2,k)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${k}"/>`;
 const label=(x,y,a,l,k='ax-txt')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${k}">${text(l)}</text>`;
 let chart=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="group" aria-label="${text(m[0])}">`;
 chart+=`<rect x="${L}" y="${T}" width="${X-L}" height="${Y-T}" fill="var(--q1)" opacity=".036"/><rect x="${X}" y="${Y}" width="${R-X}" height="${B-Y}" fill="var(--q2)" opacity=".024"/>`;
 chart+=ax.ticks.map(x=>line(xp(x),T,xp(x),B,'gridline')+label(xp(x),B+18,'middle',compact(x))).join('');
 chart+=ay.ticks.map(y=>line(L,yp(y),R,yp(y),'gridline')+label(L-9,yp(y)+4,'end',compact(y))).join('');
 chart+=line(L,B,R,B,'axis')+line(L,T,L,B,'axis')+line(X,T,X,B,'median')+line(L,Y,R,Y,'median');
 chart+=label(L,18,'start',m[4],'ax-title')+label((L+R)/2,H-5,'middle',m[3],'ax-title');
 const blocks=[];
 if(!mobile){
  for(let i=0;i<4;i++){
   const title=m[6][i],wid=lang==='zh'?title.length*12:6.2*title.length;
   const x=i%2?R-7:L+7,y=i>=2?B-10:T+16;
   if((i%2?R-X:X-L)<wid+15||(i>=2?B-Y:Y-T)<35)continue;
   blocks.push([i%2?x-wid:x,y-12,i%2?x:x+wid,y+3]);
   chart+=label(x,y,i%2?'end':'start',title,'zone-txt z'+i)
  }
 }
 const ncap=data.map(p=>p.n).filter(defined).sort((a,b)=>a-b),ref=ncap[Math.floor(ncap.length*.97)]||1;
 for(const p of data){
  p.px=xp(p.x);p.py=yp(p.y);p.r=(mobile?2.6:3.1)+Math.min(1.35,Math.sqrt((p.n||0)/ref))*(mobile?5.6:8.4);p.selected=state.focus===p.v.id
 }
 data.sort((a,b)=>a.selected-b.selected||b.r-a.r);
 let names='';
 for(const p of data){
  const v=p.v,x=p.px,y=p.py,r=p.r;
  chart+=`<g class="bubble ${cols[p.q]||'muted'} ${p.selected?'chosen':''}" data-id="${text(v.id)}" data-do="bubble" role="button" aria-label="${text(v.name+' · '+m[3]+' '+fmt(p.x)+' · '+m[4]+' '+fmt(p.y))}" tabindex="${p.selected?0:-1}">`;
  if(p.selected)chart+=`<circle class="halo" cx="${x}" cy="${y}" r="${r+5}"/><circle class="ring" cx="${x}" cy="${y}" r="${r+2}"/>`;
  chart+=`<circle class="point" cx="${x}" cy="${y}" r="${r}"/></g>`
 }
 const priority=p=>(p.selected?1e5:0)+(fav.has(p.v.id)?80:0)+(p.v.abbr&&p.v.abbr.length<=8?6:0)+Math.min(15,p.r)+yp(my)/H+Math.abs(p.py-Y)*.031;
 const occupied=(bb,cc)=>bb[0]<cc[2]+5&&bb[2]>cc[0]-5&&bb[1]<cc[3]+4&&bb[3]>cc[1]-4;
 let count=0;
 for(const p of [...data].sort((a,b)=>priority(b)-priority(a))){
  if(count>(mobile?4:Math.min(15,Math.round(w/63))))break;
  let s=cleanAbbr(p.v);if(!s||!p.selected&&s.length>12)continue;
  s=brief(s,16);
  const width=s.length*7.4+1,x=p.px,y=p.py,rad=p.r+6;
  for(const [l,b] of [[x+rad,y+4],[x-rad-width,y+4],[x-width/2,y-rad],[x-width/2,y+rad+9]]){
   let box=[l,b-13,l+width,b+3];
   if(l<L||l+width>R||b-12<T||b+1>B||(!p.selected&&blocks.some(bx=>occupied(bx,box))))continue;
   if(!p.selected&&data.some(d=>p!==d&&d.r>4&&occupied(box,[d.px-d.r,d.py-d.r,d.px+d.r,d.py+d.r])))continue;
   blocks.push(box);names+=label(l,b,'start',s,'bubble-name '+(p.selected?'selected':''));count++;break
  }
 }
 svg.innerHTML=chart+names+'</svg>';
 $('zone-guide').innerHTML=`<div class="sectionrow"><h3>${t('四象限分布','Quadrant breakdown')}</h3><span class="sub">${text(m[3])} ${fmt(mx)} · ${text(m[4])} ${fmt(my)}${t('（样本中位数）',' (medians)')}</span></div><div class="zones">${m[6].map((side,i)=>{const n=data.filter(x=>x.zone===i).length;return `<button data-do="zone" data-id="${i}" class="panel zone"><span class="indicator z${i}"></span><span>${side}</span><b>${n}</b><small>${pct(100*n/data.length,0)}</small></button>`}).join('')}</div>`
}
function bubbleTip(target,x,y){
 const v=byId.get(target.dataset.id),m=views()[state.chart.view],tip=$('tip');if(!v)return;
 tip.innerHTML=`<strong>${text(cleanAbbr(v))}</strong><small>${text(v.name)}</small>${pair(m[3],fmt(getVal(v,m[1])))}${pair(m[4],fmt(getVal(v,m[2])))}${pair(isConf()?t('统计年份','Year'):t('2025 发文量','2025 works'),fmt(isConf()?getD(v).rateYear:getD(v).vol))}`;
 tip.hidden=false;tip.style.left=Math.max(8,x+tip.offsetWidth+20>innerWidth?x-tip.offsetWidth-14:x+14)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-10,y+10))+'px'
}
function selectPoint(id){
 if(!byId.has(id))return;
 state.focus=id;$('tip').hidden=true;
 $('side').innerHTML=profile(byId.get(id));const sw=document.querySelector('[data-switch="venue"]');if(sw)sw.value=id;drawPlot();
 if(innerWidth<960||state.chart.full)full(id)
}

