'use strict';
const ko=document.documentElement.lang==='ko';
const tr=(en,kr)=>ko?kr:en;
const $=s=>document.querySelector(s);
const each=(s,f)=>document.querySelectorAll(s).forEach(f);
const pct=(el)=>el.style.setProperty('--progress',100*(+el.value-el.min)/(el.max-el.min)+'%');
$('.locale').addEventListener('click',e=>{e.currentTarget.hash=location.hash;e.currentTarget.search=location.search});
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stages={
 'pick-high':['Approach','접근'],'pick-low':['Lower gripper','하강'],close:['Grasp','잡기'],lift:['Lift','들기'],cross:['Transfer','이동'],hover:['Hover','위치 잡기'],align:['Align','정렬'],descend:['Lower part','내리기'],seat:['Seat','끼우기'],settle:['Settle','안정화'],release:['Release','놓기'],clear:['Clear','비우기'],retreat:['Retreat','후퇴'],traverse:['Move across','이동'],steady:['Steady','정지'],'above-vise':['Above vise','바이스 위'], 'approach-vise':['Approach','접근'],push:['Close','닫기']};
const parts=[tr('Shaft','샤프트'),tr('Bearing','베어링'),tr('Vise','바이스')];
let active=-1;
const cols=['1','px','py','pz','ex','ey','ez','t','θ','sx','sy','sz','bx','by','bz'];
const rows=['Δx','Δy','Δz','Δθ','grip','vmax','amax'];
const cells=[];
for(let i=-1;i<7;i++){
 for(let j=-1;j<15;j++){
  const cell=document.createElement('span');
  if(i<0||j<0){cell.textContent=i<0?(cols[j]||''):rows[i];if(j<0)cell.className='key'}
  else{
   cells.push([cell,i,j]);
   const read=()=>$('#value').textContent=cell.title;
   cell.addEventListener('pointerenter',read);cell.addEventListener('click',read);
  }
  $('#matrix').appendChild(cell)
 }
}
const tickNodes=study.writes.map((r,i)=>{
 const b=document.createElement('button');
 b.title=(i+1)+' · '+parts[r.part]+' / '+tr(...stages[r.stage])+' · '+(r.step/20).toFixed(2)+' s';
 b.setAttribute('aria-label',b.title);b.dataset.seek=(r.step+0.01)/20;$('#ticks').appendChild(b);return b
});
function atWrite(seconds){
 const step=Math.floor(seconds*20+0.0001);
 let idx=study.writes.findLastIndex(o=>o.step<=step);
 if(idx===active||idx<0)return;
 active=idx;
 const o=study.writes[idx];
 $('#stage').textContent=parts[o.part]+' / '+tr(...stages[o.stage]);
 $('#count').textContent=String(idx+1).padStart(2,'0')+' / 30';
 tickNodes.forEach((b,i)=>{b.setAttribute('aria-current',String(i===idx));b.classList.toggle('written',i<=idx)});
 cells.forEach(([cell,i,j])=>{
   const n=o.W[i][j];
   cell.className='d '+(n>0?'pos':n<0?'neg':'');
   cell.title='W['+rows[i]+', '+cols[j]+'] = '+Number(n.toPrecision(6))
 });
 $('#value').textContent='W · '+tr('step ','스텝 ')+o.step+' / 327   ·   '+o.W.flat().filter(Boolean).length+tr(' nonzero','개 계수 사용');
}
atWrite(0);

each('.playergroup',group=>{
 const el=s=>group.querySelector(s),videos=[...group.querySelectorAll('video')],clock=videos.at(-1);
 const range=el('.scrub'),toggle=el('.toggle'),speed=el('.speed'),wrap=el('.mediawrap');
 let run=false,inside=false,manual=false,noAuto=false,rate=+group.dataset.rate,frameID=0,generation=0;
 const stop=+group.dataset.stop,isDemo=group.classList.contains('demo');
 function display(t){
   range.value=Math.round(1000*t/stop);
   pct(range);
   el('.time').value=t.toFixed(1)+' s';
   range.setAttribute('aria-valuetext',t.toFixed(2)+' s');
   if(isDemo)atWrite(t)
 }
 function seek(t){
  const time=Math.max(0,Math.min(stop,t));
  videos.forEach(v=>{const pos=Math.min(time,Number.isFinite(v.duration)?v.duration:stop);if(v.readyState){delete v.dataset.pending;v.currentTime=pos}else v.dataset.pending=pos;});
  display(time)
 }
 function state(play){
   run=play;group.classList.toggle('playing',play);
   toggle.setAttribute('aria-label',play?tr('Pause','일시 정지'):tr('Play','재생'))
 }
 function pause(){
   generation++;state(false);cancelAnimationFrame(frameID);videos.forEach(v=>v.pause())
 }
 // Do not advance one film while its companion is waiting for the same frame.
 function commonStart(id){
   if(!run||id!==generation)return;
   const active=videos.filter(v=>v===clock || !v.duration || clock.currentTime<v.duration);
   if(active.some(v=>v.error)){noAuto=true;pause();return}
   if(active.some(v=>v.readyState<3 || v.seeking || v.dataset.pending!==undefined)){
     frameID=requestAnimationFrame(()=>commonStart(id));return
   }
   active.forEach(v=>{v.playbackRate=rate});
   Promise.all(active.map(v=>v.play())).catch(()=>{
     if(id===generation){noAuto=true;pause()}
   });
   frameID=requestAnimationFrame(loop)
 }
 function loop(){
   if(!run)return;
   const s=clock.currentTime;
   const live=videos.filter(v=>v===clock||s<v.duration);
   if(!clock.ended && live.length>1 && live.some(v=>Math.abs(v.currentTime-s)>.095||v.readyState<2)){
     const id=++generation;
     live.forEach(v=>v.pause());
     seek(Math.min(...live.map(v=>v.currentTime)));
     frameID=requestAnimationFrame(()=>commonStart(id));return
   }
   display(s);
   frameID=requestAnimationFrame(loop)
 }
 function play(){
   if(run)return;
   if(clock.currentTime>=stop-.02||clock.ended)seek(0);
   const id=++generation;
   state(true);
   videos.forEach(v=>{v.preload='auto'});
   if(videos.length===1){clock.playbackRate=rate;clock.play().catch(()=>{if(id===generation){pause();noAuto=true}});frameID=requestAnimationFrame(loop)}
   else commonStart(id)
 }
 function change(){manual=true;run?pause():play()}
 videos.forEach(v=>{
   v.addEventListener('loadedmetadata',()=>{if(v.dataset.pending!==undefined){const t=Math.min(+v.dataset.pending,v.duration);delete v.dataset.pending;if(Math.abs(v.currentTime-t)>.001)v.currentTime=t}});
   v.addEventListener('click',change)
 });
 clock.addEventListener('ended',()=>{pause();display(stop);manual=true});
 toggle.addEventListener('click',change);
 speed.addEventListener('click',()=>{
   const a=[.5,1,1.5,2];rate=a[(a.indexOf(rate)+1)%a.length];
   videos.forEach(v=>v.playbackRate=rate);speed.textContent=rate+'×'
 });
 range.addEventListener('input',()=>{manual=true;pause();seek(stop*range.value/1000)});
 group.querySelectorAll('[data-seek]').forEach(b=>b.addEventListener('click',()=>{manual=true;pause();seek(+b.dataset.seek)}));
 const fs=el('.fullscreen');
 function expand(){
   wrap.classList.toggle('enlarged');document.body.style.overflow=wrap.classList.contains('enlarged')?'hidden':'';
   fs.setAttribute('aria-label',wrap.classList.contains('enlarged')?tr('Close','닫기'):tr('Expand','확대'))
 }
 fs.addEventListener('click',expand);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('enlarged'))expand()});
 const deepLink=Number(new URLSearchParams(location.search).get('write'));
 if(isDemo&&Number.isInteger(deepLink)&&deepLink>=1&&deepLink<=study.writes.length){
   manual=true;
   seek((study.writes[deepLink-1].step+0.01)/20);
 }else seek(reduced?0:+group.dataset.start);
 function update(){if(!inside||document.hidden){pause()}else if(!reduced&&!manual&&!noAuto)play()}
 if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{inside=entries[0].isIntersecting&&entries[0].intersectionRatio>=.25;update()},{threshold:[0,.25]});
 io.observe(group)
 }
 document.addEventListener('visibilitychange',update);

});
function switcher(id,render){
 const btns=[...document.querySelectorAll(id+' button')];
 const select=b=>{btns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(+b.dataset.val)};
 btns.forEach(b=>b.addEventListener('click',()=>select(b)));select(btns.find(b=>b.getAttribute('aria-pressed')==='true'))
}
const labels=[tr('Fixed','기본'),tr('Recovery','복구')],outcome=v=>v?tr('pass','성공'):tr('fail','실패');
switcher('#bias',bias=>{
 const series=study.paired[bias],n=series.length,sum=k=>series.filter(r=>r[k]).length;
 const a=sum(1),b=sum(2),win=series.filter(r=>!r[1]&&r[2]).length,lost=series.filter(r=>r[1]&&!r[2]).length;
 const target=$('#trials');
 target.innerHTML='<div class="trialterms">'+labels.concat(labels).map(x=>'<span>'+x+'</span>').join('')+'</div><div class="dots"></div><div class="rates">'+[a,b,a,b].map(x=>'<span>'+x+'/40</span>').join('')+'</div>';
 series.forEach(([seed,f,w])=>{
   const btn=document.createElement('button');
   btn.title=tr('Seed ','시드 ')+seed+' · '+outcome(f)+' → '+outcome(w);
   btn.setAttribute('aria-label',btn.title);
   btn.innerHTML=[f,w].map(ok=>'<i class="'+(ok?'ok':'miss')+'"></i>').join('');
   const show=()=>{each('.dots .selected',x=>x.classList.remove('selected'));btn.classList.add('selected');$('#sample').textContent=btn.title};
   btn.addEventListener('pointerenter',show);btn.addEventListener('focus',show);btn.addEventListener('click',show);
   $('.dots').append(btn)
 });
 $('#sample').textContent=tr('Select a pair to see its seed.','각 쌍을 선택하면 시드가 표시됩니다.');
 $('#changed').textContent=tr('At '+bias+' mm, '+a+' of '+n+' fixed trials passed, compared with '+b+' of '+n+' with recovery. '+win+' failures became successes. '+(lost?'One previous success was lost.':'Every previous success was retained.'),bias+'mm에서 성공은 40회 중 '+a+'회에서 '+b+'회로 늘었다. 기존 실패 '+win+'건을 복구했고, 기존 성공 중 '+lost+'건이 실패로 바뀌었다.')
});
let which=0;
function chart(){
 const s=$('#chart'),w=s.clientWidth,H=s.clientHeight;
 if(!w)return;
 const values=[[0,0],...study.chart.slice(24*which,24*(which+1))];
 const idx=+$('#instant').value,X=i=>40+(w-63)*i/24,Y=y=>H-34-(H-65)*y/3.2;
 const mu=which?[1.6,3.2]:[1.2,4.0],colors=['#006c54','#ae4b21'];
 const txt=(x,y,t,anchor='middle',col='#596560')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+col+'">'+t+'</text>';
 const line=(x,y,x2,y2,c='#dbe0dd')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'"/>';
 let g=txt(6,15,'mm','start');
 [0,1,2,3].forEach(y=>{g+=line(X(0),Y(y),X(24),Y(y))+txt(22,Y(y)+4,y)});
 [0,6,12,18,24].forEach(i=>{g+=txt(X(i),H-9,i*10+(i===24?' ms':''))});
 g+=line(X(idx),25,X(idx),Y(0),'#88938e');
 [0,1].forEach(j=>{
 const pts=values.map((row,i)=>[X(i),Y(row[j])].join(',')).join(' ');
 g+='<polyline points="'+pts+'" fill="none" stroke="'+colors[j]+'" stroke-width="2.6" '+(j?'stroke-dasharray="6 4"':'')+'/>';
 g+='<circle cx="'+X(idx)+'" cy="'+Y(values[idx][j])+'" r="5" stroke="#fff" stroke-width="1.5" fill="'+colors[j]+'"/>';
 g+=txt(X(24)-3,Y(values[24][j])-12,'μ '+mu[j].toFixed(1),'end',colors[j])
 });
 s.innerHTML=g;
 const a=values[idx][0].toFixed(2),b=values[idx][1].toFixed(2),delta=Math.abs(values[idx][0]-values[idx][1]).toFixed(2);
 $('#reading').textContent=tr('At '+(idx*10)+' ms, the segment has moved '+a+' mm at μ = '+mu[0]+' and '+b+' mm at μ = '+mu[1].toFixed(1)+'. The difference is '+delta+' mm.',(idx*10)+' ms에서 분절의 변위는 마찰계수 '+mu[0]+'일 때 '+a+' mm, '+mu[1].toFixed(1)+'일 때 '+b+' mm다. 차이는 '+delta+' mm다.');
 $('#at').value=(idx*10)+' ms';pct($('#instant'))
}
switcher('#mu',v=>{which=v;chart()});
$('#instant').addEventListener('input',chart);window.addEventListener('resize',chart);
