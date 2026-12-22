'use strict'
const $=id=>document.getElementById(id),screenBox=$('screen'),hud=$('hud'),escapeText=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),E=escapeText
const roles=['學習型','社交型','體能型','技能型'],skills=['靈光一閃','集思廣益','全力衝刺','隨機應變'],perks=['四選一變二選一，是非題加 5 秒。答錯可換題。','可邀人合答。帶隊成功多走 2 格，協助成功多走 1 格（每輪一次）。','體能次數減半，其他挑戰加 10 秒。停擲改減速，可衝刺 3 格。','道具二選一，可存 3 張。小遊戲加 5 秒，骰點可調整 1 至 2 點。']
const items=['免罰','雙倍','重擲','指定點數','求助','排除','再挑戰','幸運'],desc=['抵銷一次懲罰','擲骰前使用，步數翻倍','擲骰後改用新骰點','擲骰前指定一至六點','答題時邀請同伴合答','四選一時排除兩個錯項','答錯後換題','擲骰前使用，擲兩次選一次']
const key='hkboard.v1',read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('本機儲存不足，請先匯出題庫。');return false}}
let s=null,pool,paused=false,actions=[],msgTimer,ac,soundOn=true,stamp=performance.now(),skip,demoTimer,preview=false,sessionStart=0
const P=()=>s.ps[s.j],sum=p=>p.stars.reduce((a,b)=>a+b,0),clone=x=>JSON.parse(JSON.stringify(x)),rnd=n=>Math.floor(Math.random()*n),die=()=>1+rnd(6),playerName=p=>E(p.name),current=()=>playerName(P()),available=()=>P().turn>=P().ready,freeCard=c=>!s.used&&P().bag.includes(c),pay=c=>{P().bag.splice(P().bag.indexOf(c),1);s.used=true},useSkill=()=>{let p=P();p.ready=p.turn+cfg.cool[p.k];p.uses++}
function toast(t){$('msg').textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('msg').textContent='',1700)}
function beep(f=580){if(!soundOn)return;try{ac??=new AudioContext();ac.resume();let v=ac.createGain(),o=ac.createOscillator();o.frequency.value=f;o.connect(v);v.connect(ac.destination);v.gain.value=.048;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.24);o.start();o.stop(ac.currentTime+.25)}catch{}}
const art={
 '開始冒險':'<path d="M7 4L20 12 7 20Z" fill="currentColor"/>',
 '繼續冒險':'<path d="M4 11a8 8 0 1 1 3 7M4 4v7h7"/>',
 '上局回顧':'<path d="M7 3h10v5q0 7-5 7T7 8ZM7 5H3q0 6 5 6M17 5h4q0 6-5 6M12 15v6m-5 0h10"/>',
 '玩法示範':'<path d="M3 5Q7 3 12 6Q17 3 21 5V19Q17 17 12 20Q7 17 3 19ZM12 6V20"/>',
 '小遊戲練習':'<path d="M7 6H17Q20 6 21 14T15 16H9Q2 22 3 14T7 6ZM6 11h4m-2-2v4m7-1h.1m2.5-2h.1"/>',
 '教師專區':'<path d="M2 9L12 4 22 9 12 14ZM6 12v5q6 4 12 0v-5m4-3v7"/>',
 '全圖':'<path d="M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21"/>',
 '暫停':'<path d="M8 5V19M16 5V19" stroke-width="5"/>',
 '擲骰':'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.1M16 16h.1M12 12h.1M8 16h.1M16 8h.1" stroke-width="3"/>'
}
function pictogram(t){return Object.hasOwn(art,t)?'<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+art[t]+'</svg>':''}
function bunting(){
 const flags=['#ff6461','#ffd24e','#fff9dd','#29c6aa','#ff8754','#ffda51','#fff9dd']
 return '<svg class="flags" viewBox="0 0 360 140" aria-hidden="true"><path d="M-10 0 Q150 161 366 -12" fill="none" stroke="#fff8db" stroke-width="4"/>'+flags.map((color,i)=>{let t=(i+.47)/7,x=-10+320*t+56*t*t,y=322*t-334*t*t;return '<path fill="'+color+'" stroke="#fff8db" stroke-width="2" d="M-19 1H19L0 47Z" transform="translate('+x+' '+y+') rotate('+Math.atan2(322-668*t,320+112*t)*57.296+')"/>'}).join('')+'</svg>'
}
function button(t,fn,c='',off=false){return '<button class="'+c+'" data-a="'+(actions.push(fn)-1)+'" '+(off?'disabled':'')+'>'+pictogram(t)+t+'</button>'}
function clear(){hud.inert=false;screenBox.onchange=null;actions=[];hud.innerHTML='';screenBox.innerHTML='';screenBox.className='';skip=null}
function panel(title,html,buttons='',sub='香港中學　／　公民大冒險'){if(s&&!preview&&!paused&&!['end','errors','podium'].includes(s.phase)&&!sub.includes('id="sec"'))sub+='　'+button('暫停',pauseGame);hud.inert=true;screenBox.className='shade '+(paused?'paused':s?.phase||'lobby')+' '+(quiet?'quiet':'');screenBox.innerHTML='<section class="card"><div class="label">'+sub+'</div><h2>'+title+'</h2>'+html+'<div class="row">'+buttons+'</div></section>'}
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b&&!b.disabled&&b.isConnected){let f=actions[b.dataset.a];if(f){beep(430);f()}}})
function save(){if(s&&!preview)write(key,s)}
function home(){low=false;quiet=false;fit();
 clearInterval(demoTimer);preview=false;anim=null;s=null;paused=false;clear();let old=read(key,null),layout=board(50,55)
 schoolScene(layout)
 screenBox.innerHTML='<div class="hero">'+bunting()+bunting()+'<div class="logo"><div class="banner">香港中學　／　放學出發</div><h1><b>公民</b><span>大冒險</span></h1></div><div class="intro"><div class="row mainplay">'+(old?button(['end','errors'].includes(old.phase)?'上局回顧':'繼續冒險',()=>restore(old),'teal'):'')+button('開始冒險',setup,'hot')+'</div><div class="row moreplay">'+button('玩法示範',()=>demo(false))+button('小遊戲練習',practiceMenu)+button('教師專區',teacher)+'</div><small>2 至 4 人同機遊玩　·　先到有獎，星星最多才奪冠</small></div></div>'
}
const opts=a=>a.map(t=>'<option>'+E(t)+'</option>').join('')
function schoolScene(layout=board(50,55)){
 construct(50,layout.map,layout.alt,colors.map((_,k)=>({n:k,k,f:k%2,pos:0,path:{}})),true)
}
function setup(skipDemo=false){
 clear();panel('準備出發','<div class="row"><label>學段<select id="stage">'+opts(['請選擇','初中','高中'])+'</select></label><label>人數<select id="number">'+opts([4,3,2])+'</select></label><label>路程<select id="length">'+opts(['20 分鐘 · 50 格','40 分鐘 · 100 格'])+'</select></label></div><label>題目來源<select id="source">'+opts(['內置','自訂','混合'])+'</select></label><details><summary>溫習範圍（預設全選）</summary><div id="scope">請先選擇學段</div></details><div id="count" class="pill"></div><details><summary>更多設定</summary>'+['自由選角','體能活動（教師開啟）','關閉音效','減少動態','低效能模式'].map((t,i)=>'<label><input type="checkbox" id="opt'+i+'">'+t+'</label>').join('')+'</details>',button('首頁',home)+button('匯入題庫',teacher)+button('下一步　學生證',()=>choose(),'hot'),'01　／　課程與人數')
 let choices,config
 function update(){
 let stage=$('stage').value,units=[...document.querySelectorAll('[data-unit]:checked')].map(v=>v.value),len=$('length').selectedIndex?100:50
 choices=selectPool(stage,units,$('source').selectedIndex)
 config={stage,units,len,num:+$('number').value,src:$('source').selectedIndex,skipDemo}
 $('count').textContent=choices[0].length?choices.map((a,i)=>sheetNames[i]+' '+a.length).join('　')+(choices[0].length===1?'。只有一題，會重複。':'')+choices.map((a,i)=>a.length||!i?'':'。'+[0,'機會','挑戰','對決'][i]+'格共 '+(cfg.counts[len][i+1]+(i<=2?len===50?2:4:0))+' 格改為知識格').join(''):stage==='請選擇'?'選學段後顯示題數。':'沒有題目。請改選範圍或匯入題庫。'
 }
 $('stage').onchange=()=>{let list=unitsInfo.filter(u=>u[0]===$('stage').value)
 $('scope').innerHTML=[...new Set(list.map(u=>u[1]))].map(g=>'<div><label><input checked type="checkbox" data-group="'+g+'"><b>'+g+'</b></label>'+list.filter(u=>u[1]===g).map(u=>'<label><input checked type="checkbox" data-unit="'+g+'" value="'+u[2]+'">'+u[2]+' '+(u[0]==='初中'?u[3]:'')+'</label>').join('')+'</div>').join('')
 document.querySelectorAll('[data-group]').forEach(v=>v.onchange=()=>document.querySelectorAll('[data-unit="'+v.dataset.group+'"]').forEach(x=>x.checked=v.checked));update()}
 screenBox.onchange=update;update()
 function choose(){update();if(!choices[0].length)return toast('請選擇有題目的範圍。');screenBox.onchange=null
 config.flags=[0,1,2,3,4].map(i=>$('opt'+i).checked);namesForm(config,choices)}
}
function namesForm(config,cards){
 clear();panel('誰一起出發？',Array.from({length:config.num},(_,i)=>'<div class="row"><label>玩家 '+(i+1)+' <input id="nick'+i+'" maxlength="9" placeholder="暱稱（可留空）"></label><select id="look'+i+'">'+opts(i%2?['女造型','男造型']:['男造型','女造型'])+'</select></div>').join('')+'<small>造型不影響能力。新局會覆蓋舊進度。</small>',button('上一步',()=>setup(config.skipDemo))+button('決定次序',()=>{
 config.names=Array.from({length:config.num},(_,i)=>[$('nick'+i).value.trim()||'玩家'+'一二三四'[i],$('look'+i).value==='女造型'])
 deal(config,cards)},'hot'),'02　／　學生證')
}
function deal(config,cards){
 let ps=shuffle(config.names.map(([name,f],n)=>({n,name,f,pos:0,path:{},bag:[],stars:[0,0,0],right:0,attempts:0,turn:0,ready:0,uses:0,challenge:0,coop:0}))),deck=shuffle([0,1,2,3]),free=config.flags[0],i=0
 function next(){
 clear();let p=ps[free?ps.length-1-i:i]
 if(!p)return config.skipDemo?readyPlayers(config,cards,ps):demo(true,config,cards,ps)
 panel(playerName(p)+(free?'，請選擇特長':'，請翻開學生證'),'<p>行動次序　'+ps.map(v=>'<span class="turnName">'+playerName(v)+'</span>').join(' → ')+'</p><div class="choices">'+deck.map(k=>button(free?icons[k]+' '+roles[k]+'<br><small>'+['四選一變二選一','可邀請同學合答','擲骰後可衝刺 3 格','骰點可調整 2 點'][k]+'</small>':'<span class="schoolbadge">香港中學</span>',()=>{
 p.k=k;deck.splice(deck.indexOf(k),1);i++
 clear();let m=actors[k];m.action='draw';m.position.y+=.54
 screenBox.innerHTML='<div class="bar bottom"><b>'+playerName(p)+'　'+roles[k]+'</b>'+perks[k]+button('知道了',()=>{m.action='';m.position.y-=.54;next()},'hot')+'</div>'
 },free?'teal role'+k:'studentCard')).join('')+'</div>','',free?'逆序選角':'隨機分派')
 }next()
}
function readyPlayers(config,cards,ps){
 const checks=new Set()
 function ready(){
 clear()
 panel('大家準備好了嗎？','<p>各自按名字，全員就緒後開始計時。</p>'+ps.map((v,j)=>button(playerName(v)+(checks.has(j)?' ✓':''),()=>{
 checks.add(j)
 if(checks.size===ps.length)newGame(config,cards,ps)
 else ready()
 },checks.has(j)?'active':'',checks.has(j))).join(''),button('返回首頁',()=>{if(confirm('確定放棄這次選角並返回首頁？'))home()}),'03　／　交給第一位玩家')
 }
 ready()
}
function demo(join,config,cards,ps){
 clear();let lay=board(50,44),p={n:0,k:0,pos:9,path:{}},i=0
 construct(50,lay.map,lay.alt,[p]);centre(p);focus.copy(goal)
 const steps=['擲出 3 點，出發！','第 10 格，還有 2 步。','兩路一樣長，先看落點再選路。','用同學的相片做海報前，該怎樣做？','先徵得同學同意。答對加 2 星！','先到有獎，星星最多才奪冠。']
 let ended=false
 function end(){
 if(ended)return
 ended=true;clearInterval(demoTimer);anim=null;dice.visible=false
 if(join)return readyPlayers(config,cards,ps)
 schoolScene();setup(true)
 }
 function show(){if(ended)return;if(i>=steps.length)return end();clear()
 screenBox.innerHTML='<div class="bar bottom"><b>'+steps[i]+'</b>'+button(join?'略過示範，準備開局':'略過示範，設定遊戲',end)+button(i===5?'出發':'下一步',()=>{i++;show()},'hot')+'</div>'
 dice.visible=!i;dice.position.copy(seat(p)).add(new V(2,1,0));dice.rotation.z=Math.PI/2
 let m=actors[0],from=m.position.clone(),at=performance.now();p.pos=i===0?9:i<3?10:12;centre(p)
 let dest=seat(p);m.action=i>3?'star':i===0?'roll':i===1||i===3?'run':''
 anim=t=>{let f=quiet?1:Math.min(1,(t-at)/740);m.position.lerpVectors(from,dest,f);if(i===0)dice.rotation.x=f*Math.PI*4;if(f>=1){anim=null;if(m.action==='run')m.action=''}}
 }show();demoTimer=setInterval(()=>{i++;show()},3300)
}
function newGame(config,cards,ps){
 let len=config.len,b;do{b=board(len,rnd(0xffffffff))}while(b.seed===read('prev'+len,-1));write('prev'+len,b.seed)
 for(let list of [b.map,b.alt])for(let i in list)if([2,3,4].includes(list[i])&&!cards[list[i]-1].length)list[i]=1
 s={...b,config,ps,cards,len,round:1,j:0,seconds:len*24,bags:{},last:{},log:[],phase:'turn',snapshot:clone(ps),lastLog:0}
 loadWorld();beep(784);setTimeout(()=>beep(1046),190);beginTurn()
}
function loadWorld(){pool=s.cards;low=s.config.flags[4];quiet=s.config.flags[3];soundOn=!s.config.flags[2];fit();construct(s.len,s.map,s.alt,s.ps);centre(P());focus.copy(goal);stamp=performance.now();paused=false}
function repairRoutes(v){
 if(v.alt&&typeof v.alt==='object')return
 v.alternative=!!v.alt
 v.alt=board(v.len,v.seed).alt
 for(const i in v.alt)if([2,3].includes(v.alt[i])&&!v.cards[v.alt[i]-1].length)v.alt[i]=1
}
function restore(v){repairRoutes(v);s=v;loadWorld();if(!['end','errors','podium'].includes(s.phase))pauseGame();else render()}
function go(phase,props={}){Object.assign(s,props,{phase});save();render()}
function beginTurn(){
 if(P().arrive)return nextTurn()
 let p=P();p.turn++;s.extra=false;s.used=false;s.mini=null;s.race=null;s.mod='';s.reward='';s.note='';s.help=null;s.noSkill=false;s.dual=false;s.retry=false;s.partners=[]
 overview=false;centre(p);go(p.stop?'stop':'turn')
}
function finalRound(){return s.ps.some(p=>p.arrive)||s.seconds<=0}
function nextTurn(){
 if(s.j<s.ps.length-1){s.j++;return beginTurn()}
 if(!finalRound()&&s.round%cfg.interval===0&&s.seconds>=120)return competition(s.ps.map((p,i)=>i),true)
 completeRound()
}
function completeRound(){s.snapshot=clone(s.ps);s.lastLog=s.log.length;if(finalRound())return podium();s.j=0;s.round++;beginTurn()}
function podium(){overview=false;go('podium')}
function pauseGame(){
 if(!s||['end','errors','podium'].includes(s.phase))return;if(preview){paused=true;clear();panel('練習暫停','',button('繼續',()=>{paused=false;stamp=performance.now();render()})+button('其他練習',practiceMenu));return}
 paused=true;anim=null;clear();panel('遊戲暫停','<p>第 '+s.round+' 輪　·　版圖編號 '+s.seed+'　·　約 '+fps+' 幀／秒</p><p>輪流擲骰，答題和參加活動賺星。有人衝線或時間到，玩完本輪結算。</p><p>'+types.map((t,i)=>symbols[i]+' '+t).join('　')+'</p>',button('繼續',()=>{stamp=performance.now();paused=false;render()},'hot')+button('存檔回首頁',()=>{save();home()})+button('教師立即結算',()=>{clear();panel('只計已完成的輪次','第 '+s.round+' 輪未完成，不計分。',button('返回',pauseGame)+button('確認結算',()=>{s.ps=clone(s.snapshot);s.log=s.log.slice(0,s.lastLog);loadWorld();podium()},'hot'))}))
}
function status(){
 hud.innerHTML='<div class="bar top"><div class="round"><strong id="clock"></strong>第 '+s.round+' 輪</div>'+s.ps.map((p,j)=>button('<b>'+ (p.n+1)+' '+playerName(p)+'</b><br>★ '+sum(p)+' · '+p.pos+' 格',()=>{toast(roles[p.k]+'　'+perks[p.k])},'student role'+p.k+' '+(s.j===j?'active':''))).join('')+button('暫停',pauseGame)+'</div>'
 hud.querySelectorAll('.student').forEach((v,j)=>v.style.setProperty('--color',colors[s.ps[j].k]));clocks()
}
function clocks(){if($('clock'))$('clock').textContent=(s.seconds<=0?'最後一輪 ':s.seconds<=300?'衝刺 ':'')+Math.floor(Math.ceil(s.seconds)/60)+':'+String(Math.ceil(s.seconds)%60).padStart(2,'0');if($('sec'))$('sec').textContent=Math.ceil(s.timer)+' 秒'}
function info(){let p=P();return '<div class="label current">輪到 '+current()+'　·　'+roles[p.k]+'　'+skills[p.k]+(available()?'可用':' 尚餘 '+(p.ready-p.turn)+' 回合')+'</div>'}
function bar(inner){screenBox.innerHTML='<div class="bar bottom '+s.phase+' role'+P().k+'">'+inner+'</div>'}
function roll(){if(!['turn','confirm','result'].includes(s.phase))return;overview=false;let p=P();s.d=die();s.other=s.mod==='幸運'?die():0;go('roll')}
function effective(d=s.d,mod=s.mod){return moves(d,P(),mod,s.seconds<=300,s.extra)}
function tileName(k){return types[s.seconds<=300&&[3,4].includes(k)?1:k]}
function landing(d,mod){
 let p=P(),pos=Math.min(s.len,p.pos+effective(d,mod))
 let routes=s.forks.some(f=>p.pos<=f&&pos>f&&pos<=f+3)
 let tiles=routes?[s.map[pos],s.alt[pos]]:[p.path[pos]===.54?s.alt[pos]:s.map[pos]]
 return '第 '+pos+' 格 · '+[...new Set(tiles.map(tileName))].join('／')
}
function handoff(){
 const next=s.ps.slice(s.j+1).find(p=>!p.arrive)
 if(next)return '交棒給 '+playerName(next)
 if(finalRound())return '查看結算'
 if(s.round%cfg.interval===0&&s.seconds>=120)return '進入全體派對'
 return '下一輪 · '+playerName(s.ps[0])
}
function finishRoll(){
 const normal=!s.mod
 if(s.other||normal&&(freeCard('重擲')||available()&&[2,3].includes(P().k)))go('confirm')
 else confirmMove()
}
function confirmMove(d=s.d,mod=s.mod){let p=P(),n=effective(d,mod);p.slow=false;p.stop=false;s.mod='';s.d=d;travel([[s.j,n]],'land')}
function travel(list,after){
 if(after==='result'&&list.length&&!s.note.includes('★ +'))s.note+='　'+mergeMoves(s.ps,list,s.len).map(([j,to])=>{let d=to-s.ps[j].pos;return playerName(s.ps[j])+(d?(d>0?' 前進 ':' 後退 ')+Math.abs(d)+' 格':' 留在原位')}).join('、')
 s.queue=mergeMoves(s.ps,list,s.len);s.after=after;s.batch=[];s.picked=false;step()
}
function step(){
 if(!s.queue.length){s.fast=false;let finished=s.batch.map(i=>s.ps[i]).filter(p=>p.pos===s.len&&!p.arrive);finishBatch(s,finished)
 if(finished.length){burst();beep(1030);s.note=(s.note||'')+'　'+finished.map(playerName).join('、')+' 衝線！'}
 if(s.after==='land')return land()
 if(s.after==='party')return go('partyResult')
 return go('result')}
 let [j,to]=s.queue[0],p=s.ps[j]
 if(p.pos===to){s.batch.push(j);s.queue.shift();return step()}
 if(to>p.pos&&s.forks.includes(p.pos)&&!s.picked){
 if(to<=p.pos+3)return go('fork')
 setLane(p,p.pref||0)
 }
 go('walk')
}
function setLane(p,l){p.pref=l;s.picked=true;for(let i=1;i<=3;i++)p.path[p.pos+i]=l? .54:-.47}
function animateWalk(){
 let [j,to]=s.queue[0],p=s.ps[j],m=actors[j],dir=Math.sign(to-p.pos),from=seat(p),dest=seat({...p,pos:p.pos+dir}),at=performance.now()
 m.action='run';m.rotation.y=Math.atan2(dest.x-from.x,dest.z-from.z)
 function done(){anim=null;m.position.copy(dest);m.rotation.y=0;m.action='';p.pos+=dir;s.picked=false;beep(420+p.pos%8*42);step()}
 anim=now=>{let f=quiet||s.fast?1:Math.min(1,(now-at)/169);m.position.lerpVectors(from,dest,f);m.position.y+=Math.sin(Math.PI*f)*.19;goal.copy(m.position);if(f>=1)done()}
 bar('<b>'+playerName(p)+'　'+(s.after==='land'?'擲出 '+s.d+' 點　':'')+'前往第 '+to+' 格</b>'+button('略過動畫',()=>s.fast=true))
}
function land(){
 s.fast=false;let p=P(),i=p.pos,k=p.path[i]===.54?s.alt[i]:s.map[i]
 if(p.arrive||!k){s.note=p.arrive?'衝線！本輪結束後計分。':'普通格';return go('result')}
 if(k===5)return gift()
 if(k===1||s.seconds<=300&&[3,4].includes(k))return quiz()
 let c=drawCard(s,k-1,pool[k-1]);s.card=c
 if(k===2)go('chance');if(k===3)go('challenge');if(k===4)go('duel')
}
function burst(){
 if(quiet)return
 for(let i=0;i<(low?6:30);i++){let a=document.createElement('i');a.className='fly';a.textContent='★';a.style.left='50%';a.style.top='46%';a.style.color=colors[i%4];document.body.append(a);a.animate([{transform:'scale(.2)'},{transform:'translate('+ (rnd(600)-300)+'px,'+(rnd(500)-250)+'px) rotate(270deg)',opacity:0}],900).onfinish=()=>a.remove()}
}
function earn(j,n,cat=0){if(!n)return;s.ps[j].stars[cat]+=n;beep(830);actors[j].action='star';if(!quiet){let tag=document.createElement('b');tag.className='fly';tag.textContent='★ +'+n;document.body.append(tag);tag.animate([{top:'52%',left:'50%'},{top:'4%',left:(18+j*18)+'%'}],760).onfinish=()=>tag.remove()}}
function gift(){go('gift',{offer:shuffle(items).slice(0,P().k===3?2:1)})}
function extra(){if(finalRound()){s.note+='　最後一輪不加擲。';return go('result')}if(s.extra)return travel([[s.j,2]],'result');s.reward='extra';go('result')}
function turnAfter(){if(s.reward==='extra'&&!finalRound()&&!P().arrive){s.reward='';s.extra=true;s.help=null;s.retry=false;s.note='';go('turn')}else nextTurn()}
const gains=['前進 2 格','前進 3 格','抽一張道具','加擲一次','擲兩次選一次'],losses=['後退 1 格','後退 2 格','下次最多走 3 格','須答補救題','下次停擲，可答題免停']
function shortPrompt(q){
 return q[5]==='四選一'?q[6].replace(/(?:。哪項最貼切|，對應哪一項)？$/,''):q[6]
}
function quiz(mode='normal',q=null){
 let p=P(),a=rnd(100)
 if(mode==='normal'){s.prize=cfg.prizes.findIndex(x=>(a-=x)<0);if((s.extra||finalRound())&&s.prize>=3)s.prize=0;s.help=null;s.retry=false}
 s.q=q||drawCard(s,0,pool[0]);s.mode=mode;if(!['normal','retry'].includes(mode))s.help=null
 let personal=['normal','retry','risk'].includes(mode),cut=personal&&p.k===0&&s.q[5]==='四選一'
 s.choices=choicesFor(s.q,cut);s.assist=cut?'學習型二選一':'';s.timer=(mode==='race'?s.race.limit:s.q[4]==='進階'?cfg.data:cfg.quiz)+(personal&&p.k===0&&!cut?5:0)
 go('quiz')
}
function altQ(){return pool[0].filter(q=>q[3]===s.q[3]&&q[4]===s.q[4]&&q[0]!==s.q[0])}
function answer(a){
 let q=s.q,p=P(),right=a===q[11],mode=s.mode
 s.log.push({q,a,right,mode,j:mode==='race'?s.race.ids[s.race.i]:s.j,assist:s.assist+(s.help!=null?' 合答':'')})
 if(mode==='race'){let r=s.race;r.score[r.i]+=Number(right);r.errors[r.i]+=Number(!right);return advanceRace()}
 if(['normal','risk'].includes(mode)){p.attempts++;if(right)p.right++}
 s.note=(right?'答對！':(a?'你選「'+E(q[7+'ABCD'.indexOf(a)])+'」。':'時間到。')+'正確答案是「'+E(solution(q))+'」。')+E(q[12])
 if(mode==='save'){p.stop=!right;return go('saved')}
 if(mode==='repair'){if(right)return go('result');return travel([[s.j,p.pos>=s.len-5?-1:-2]],'result')}
 if(right){
 earn(s.j,cfg.knowledge);s.note+='　+'+cfg.knowledge+' 星'
 let list=s.help!=null?[[s.help,2]]:[]
 if(mode==='risk'||s.prize<2)return travel([...list,[s.j,mode==='risk'?5:s.prize+2]],'result')
 if(list.length){assistMove(s.help,2);s.note+='　'+playerName(s.ps[s.help])+' 前進 2 格。'}
 if(s.prize===2)return gift()
 if(s.prize===3)return extra()
 if(s.extra||finalRound())return travel([[s.j,2]],'result');s.reward='doubleRoll';return go('result')
 }
 actors[s.j].action='oops';go('wrong')
}
function assistMove(j,d){let p=s.ps[j];for(let z=p.pos;z<Math.min(s.len,p.pos+d);z++)if(s.forks.includes(z))for(let a=1;a<=3;a++)p.path[z+a]=p.pref?.54:-.47
 p.pos=Math.min(s.len,p.pos+d);finishBatch(s,[p]);actors[j].position.copy(seat(p))}
function lossText(){
 const p=P(),k=s.mode==='risk'?1:s.prize
 if(k<2)return '後退 '+Math.min(p.pos,p.pos>=s.len-5?1:k+1)+' 格'
 if(k===3&&!pool[0].some(q=>q[0]!==s.q[0]))return '沒有補救題，免罰'
 if(k===4){
 if(s.seconds<=300||p.pos>=s.len-5||p.stopped===p.turn-1)return '後退 1 格'
 if(p.k===2)return '下次最多走 3 格'
 }
 return losses[k]
}
function penalize(){
 let p=P(),k=s.mode==='risk'?1:s.prize
 if(k===0||k===1)return travel([[s.j,-(p.pos>=s.len-5?1:k+1)]],'result')
 if(k===2){p.slow=true;s.note+='　下次最多走 3 格。'}
 if(k===3){let q=drawCard(s,0,pool[0],[s.q[0]]);if(q)return quiz('repair',q);s.note+=' 沒有另一題，免罰。'}
 if(k===4){if(s.seconds<=300||p.pos>=s.len-5||p.stopped===p.turn-1)return travel([[s.j,-1]],'result');if(p.k===2){p.slow=true;s.note+='　體能型免停擲，下次最多走 3 格。'}else{p.stop=true;s.note+='　下次須答對免停題才能擲骰。'}}
 go('result')
}
function plusTime(){return P().k===2?10:P().k===3?5:0}
function choicesOthers(fn){return s.ps.map((p,i)=>i===s.j||p.arrive?'':button(playerName(p),()=>fn(i))).join('')}
function activity(alt=false,coop=false,partners=[]){if(preview)return practiceMenu()
 let c=s.card,physical=c[4]==='體能'&&s.config.flags[1]&&!alt
 go('act',{physical,alternative:alt||c[4]==='體能'&&!physical,partners,coop,timer:+c[6]+(!physical&&P().k===2?10:0)})
}
function activityResult(ok,why=''){
 if(preview){paused=true;clear();panel(ok?'挑戰成功':'再試一次',why,button('重新練習',()=>{paused=false;stamp=performance.now();mini(s.mini.i)},'hot')+button('其他練習',practiceMenu)+button('返回首頁',home));return}
 let p=P(),list=[],everyone=s.partners
 s.note=why+(ok?'　挑戰成功！ +'+(s.coop?cfg.coop:cfg.challenge)+' 星':'　未完成，留在原位。')
 if(ok){
 p.challenge++;earn(s.j,s.coop?cfg.coop:cfg.challenge,1);list.push([s.j,s.coop?2+(p.k===1?2:0):3])
 if(s.coop){p.coop++;for(let j of everyone){let v=s.ps[j];earn(j,1,1);v.coop++;if(v.k===1&&v.helped!==s.round){v.helped=s.round;list.push([j,1])}}}
 }
 if(s.coop&&!everyone.length&&s.allCoop)return completeRound()
 travel(list,s.allCoop?'party':'result')
}
function competition(ids,party=false){s.help=null;
 let mem=pool[0].filter(v=>v[5]==='四選一'&&(party||v[3]===s.card[3])&&v[6].length<36)
 if((party?s.round%10===0:s.card[4]==='記憶翻牌')&&new Set(mem.map(solution)).size>=3*ids.length){
 let unique=[...new Map(shuffle(mem).map(v=>[solution(v),v])).values()]
 return go('cover',{race:{ids,party,mem:true,qs:shuffle(unique).slice(0,3*ids.length),count:1,i:0,at:0,limit:party?15:+s.card[6],score:ids.map(()=>0),errors:ids.map(()=>0)}})}
 let count=party?1:2,need=ids.length*count,possible=[]
 for(let diff of ['基礎','進階'])for(let kind of ['是非','四選一']){
 let a=pool[0].filter(v=>v[4]===diff&&v[5]===kind)
 if(a.length>=need)possible.push(a)}
 if(!possible.length){
 s.allCoop=party;s.card=['通用',...pool[0][0].slice(1,4),'合作','一起說明「'+pool[0][0][6]+'」的答案和理由。',25,0,pool[0][0][12],'輪流以口述或書寫提出理由。','是']
 return activity(false,true,ids.filter(j=>j!==s.j))}
 let list=shuffle(possible)[0],qs=[]
 for(let i=0;i<need;i++)qs.push(drawCard(s,0,list,qs.map(q=>q[0])))
 go('cover',{race:{ids,party,qs,count,i:0,at:0,limit:party?15:+s.card[6],score:ids.map(()=>0),errors:ids.map(()=>0)}})
}
function advanceRace(){
 let r=s.race;r.at++
 if(r.at%r.count)return quiz('race',r.qs[r.at])
 if(++r.i<r.ids.length)return go('cover')
 let list=[],result=[]
 r.ids.forEach((j,i)=>{
 let place=r.score.filter((v,h)=>v>r.score[i]||v===r.score[i]&&r.errors[h]<r.errors[i]).length
 let tie=r.score[0]===r.score[1]&&r.errors[0]===r.errors[1],n=r.party?cfg.party[place]:tie?1:place?0:cfg.duel,d=r.party?cfg.advance[place]:tie?1:place?0:3
 if(r.score[i]<0){result.push(playerName(s.ps[j])+'　未嘗試配對，不計獎勵');return}earn(j,n,r.party?2:1);list.push([j,d]);result.push(playerName(s.ps[j])+(r.mem?'　誤配 '+r.errors[i]+'　配對 ':'　答對 ')+r.score[i]+'　★ +'+n+'　前進 '+d+' 格')})
 s.note=result.join('<br>');travel(list,r.party?'party':'result')
}
const miniNames=['精明消費','時間管理大師','真假訊息搜查','環保分類王','全球貿易配對','記憶翻牌']
const solution=q=>q[7+'ABCD'.indexOf(q[11])]
function memorySet(){return [...new Map(pool[0].filter(q=>q[3]===s.card[3]&&q[5]==='四選一').map(q=>[solution(q),q])).values()]}
function finishMemory(){let r=s.race;r.score[r.i]=s.mini.hit.length||s.mini.errors?s.mini.hit.length:-1;r.errors[r.i]=s.mini.errors;advanceRace()}
function practiceMenu(){
 home();clear();preview=true
 panel('小遊戲練習','<p>使用內置題目，不影響存檔。</p><div class="choices">'+[2,0,19,20,18,1].map((u,i)=>button(miniNames[i]+'<br><small>'+E(unitsInfo[u][3])+'</small>',()=>{
 let card=built[2][u];pool=selectPool(card[1],[card[3]],0)
 s={phase:'mini',seconds:9999,ps:[{k:-1,name:'練習',pos:0}],card,j:0};paused=false;stamp=performance.now();mini(i)
 },'teal')).join('')+'</div>',button('返回首頁',home))
}
function miniOptions(){
 let id=s.card[3],i=['1.3','1.1','科技發展與資訊素養','可持續發展','經濟全球化'].indexOf(id)
 return [s.config.src===1?-1:i,memorySet().length>=6?5:-1].filter(v=>v>=0)
}
function mini(i,racing=false){
 let deck=i===5?shuffle((racing?s.race.qs.slice(s.race.i*3,s.race.i*3+3):shuffle(memorySet()).slice(0,6)).flatMap((q,n)=>[shortPrompt(q),solution(q)].map(t=>({t,n})))):[]
 go('mini',{mini:{i,racing,deck,hit:[],flip:[],sel:{},errors:0},timer:racing?s.race.limit:(i===5?90:35)+plusTime(),coop:false,partners:[]})
}
function playMini(){
 let m=s.mini,z=m.sel,choices=[],text='',test,why=''
 if(m.i===0){
 text='預算 100 元。麵包至少 6 個，牛奶至少 4 盒，各選一款。'
 choices=[['麵包 5 個 $35','麵包 6 個 $48','麵包 8 個 $58'],['牛奶 4 盒 $40','牛奶 6 盒 $50','牛奶 3 盒 $30']]
 let cost=[35,48,58][z[0]]+[40,50,30][z[1]];test=()=>z[0]>0&&z[1]<2&&cost<=100
 why='總額 '+(cost||0)+' 元，'+(cost<=100?'餘 '+(100-cost):'超支 '+(cost-100))+' 元。'+(z[0]===0?'麵包不足。':'')+(z[1]===2?'牛奶不足。':'')+(cost>100?'改選 6 個麵包和 4 盒奶，共 88 元。':'')
 }else if(m.i===1){
 text='16 至 17 時上課，習作最遲 18 時完成。每項佔一小時，開始時間不可重複。'
 choices=['習作','練習','休息'].map(t=>[15,16,17,18].map(v=>t+' '+v+' 時'))
 test=()=>new Set(Object.values(z)).size===3&&!Object.values(z).includes(1)&&z[0]<3
 why='避開上課時間，習作可在 15 或 17 時開始。'
 }else if(m.i===2){
 text='校訊說「明天圖書館開放，球場關閉」。哪句與校訊矛盾？'
 choices=[['圖書館明天開放','校長會到圖書館','球場明天如常開放']];test=()=>z[0]===2;why='球場關閉。校訊沒提及校長行程。'
 }else if(m.i===3||m.i===4){
 let recycle=m.i===3
 text=recycle?'本站只收乾淨的紙張和空金屬罐。哪些可回收？':'甲地種棉，乙地紡紗，丙地製衣。各工序在哪裏進行？'
 choices=(recycle?['乾淨的舊報紙','油污紙盒','空鋁罐']:['縫製衣服','採收棉花','生產棉紗']).map(t=>(recycle?['收','不收']:['甲','乙','丙']).map(v=>t+' · '+v))
 let ans=recycle?[0,1,0]:[2,0,1];test=()=>ans.every((a,i)=>z[i]===a);why=ans.filter((a,i)=>z[i]===a).length+'／3 正確。'+(recycle?'油污紙盒不合回收要求。':'甲種棉、乙紡紗、丙製衣。')
 }else{
 text='配對情境與概念　'+m.hit.length+'/'+m.deck.length/2+'　誤配 '+m.errors+' 次'
 let grid=m.deck.map(({t,n},j)=>button(m.hit.includes(n)||m.flip.includes(j)?E(t):'第 '+(j+1)+' 張',()=>{
 if(m.flip.length===2)m.flip=[]
 m.flip.push(j);if(m.flip.length===2){if(m.deck[m.flip[0]].n===n){m.hit.push(n);m.flip=[]}else m.errors++}
 if(m.racing&&m.hit.length===3)return finishMemory();if(m.hit.length===6)return activityResult(true,'完成 6 對，誤配 '+m.errors+' 次。');go('mini')
 },m.flip.includes(j)?'active':'',m.hit.includes(n)||m.flip.length===1&&m.flip.includes(j))).join('')
 return ask(miniNames[5],text+'<div class="grid">'+grid+'</div>',m.racing?button('完成交棒',finishMemory,'',!m.hit.length&&!m.errors):preview?button('其他練習',practiceMenu):button('改做口述活動',()=>activity(true)),m.racing?playerName(s.ps[s.race.ids[s.race.i]]):current())
 }
 ask(miniNames[m.i],text+choices.map((row,i)=>'<div class="row">'+row.map((v,j)=>button(v,()=>{z[i]=j;go('mini')},z[i]===j?'active':'')).join('')+'</div>').join(''),button(['確認購物','確認時間表','提交答案','確認分類','確認配對'][m.i],()=>activityResult(test(),why),'hot',Object.keys(z).length!==choices.length)+(preview?button('其他練習',practiceMenu):button('改做口述活動',()=>activity(true))))
}
function ask(title,html,buttons,who=current()){panel(title,html,buttons,who+'　 <span class="timer" id="sec">'+Math.ceil(s.timer)+' 秒</span>　'+button('暫停',pauseGame))}
function render(){
 clear();anim=null;dice.visible=false
 if(!s)return;if(preview)return playMini()
 let p=P(),c=s.card,q=s.q,j=s.j,a=actors[j],r=s.race
 actors.forEach((m,i)=>{m.highlight=i===(s.phase==='walk'?s.queue[0][0]:j)&&!['end','errors','podium'].includes(s.phase);m.action='';m.position.copy(seat(s.ps[i]))})
 status()
 let heading=info(),cont=button(handoff(),nextTurn,'hot')
 function previewRoll(d,mod){return d+' 點 → '+landing(d,mod)}
 function effect(m){s.mod=m;pay(m);go('turn')}
 switch(s.phase){
 case 'turn':
 centre(p);bar('<div>'+heading+'<small>'+(s.extra?'加擲　':'')+(p.slow?'本次上限 3 格　':'')+(s.mod?s.mod+'卡已啟用':'')+'</small></div>'+button(overview?'回到棋子':'全圖',()=>{overview=!overview;render()})+button('拉近',()=>zoom=Math.max(.42,zoom-.25))+button('拉遠',()=>zoom=Math.min(2,zoom+.25))+button('道具 '+p.bag.length,()=>go('bag'),'',!p.bag.length)+button(s.extra?'加擲':'擲骰',()=>{overview=false;roll()},'hot throw'));break
 case 'bag':panel('我的道具','<small>每回合限用一張。灰色表示暫不可用。</small>'+p.bag.map((m,i)=>'<p>'+button(m+'卡',()=>m==='指定點數'?go('select'):effect(m),'teal',s.used||!['雙倍','指定點數','幸運'].includes(m))+'　'+desc[items.indexOf(m)]+'</p>').join('')||'目前沒有道具。途經紫色格時記得留意落點。',button('返回',()=>go('turn')));break
 case 'select':panel('指定骰點','選擇後立即前進。',Array.from({length:6},(_,i)=>button(previewRoll(i+1,''),()=>{pay('指定點數');confirmMove(i+1,'指定')})).join('')+button('取消',()=>go('turn')));break
 case 'roll':{
 let t0=performance.now(),d=s.d;a.action='roll';dice.visible=true;dice.position.copy(seat(p));dice.position.x+=1.8
 let rot=[[0,0],[0,0],[-1,0],[0,1],[0,-1],[1,0],[2,0]][d]
 anim=t=>{let f=quiet||s.fast?1:Math.min(1,(t-t0)/940);dice.position.y=seat(p).y+.72+Math.abs(Math.sin(f*Math.PI*2.5))*(1-f)*3;dice.rotation.set(rot[0]*Math.PI/2+Math.PI*4*f,0,rot[1]*Math.PI/2+Math.PI*2*f);if(f===1){anim=null;finishRoll()}}
 bar('<b>'+current()+'　擲骰中</b>'+button('略過動畫',()=>s.fast=true));break}
 case 'confirm':{
 let d=s.d,normal=!s.mod
 dice.visible=true;dice.position.copy(seat(p));dice.position.x+=1.8;dice.position.y+=.72
 let rot=[[0,0],[0,0],[-1,0],[0,1],[0,-1],[1,0],[2,0]][d];dice.rotation.set(rot[0]*Math.PI/2,0,rot[1]*Math.PI/2)
 let buttons=button('確定前進　'+previewRoll(d,s.mod),()=>confirmMove(),'hot')
 if(s.other)buttons+=button('另一次　'+previewRoll(s.other,''),()=>confirmMove(s.other,'幸運'))
 if(normal&&freeCard('重擲'))buttons+=button('重擲卡',()=>{pay('重擲');s.mod='重擲';roll()})
 if(normal&&available()&&p.k===2)buttons+=button('衝刺 +3 → '+landing(d,'衝刺'),()=>{useSkill();confirmMove(d,'衝刺')},'teal')
 if(normal&&available()&&p.k===3)buttons+=button('調整點數',()=>go('modify'),'teal')
 bar('<b>'+current()+'　擲出 '+d+' 點</b>'+buttons);break}
 case 'modify':panel('隨機應變','選擇調整後的落點。',[1,2,3,4,5,6].filter(v=>v!==s.d&&Math.abs(v-s.d)<=2).map(v=>button(previewRoll(v,''),()=>{useSkill();confirmMove(v,'調整')})).join('')+button('取消',()=>go('confirm')));break
 case 'walk':animateWalk();break
 case 'fork':{
 let [who,to]=s.queue[0],v=s.ps[who]
 panel('路口還有 '+(to-v.pos)+' 步','<p>'+playerName(v)+'，兩路在第 '+(v.pos+4)+' 格匯合。請選路。</p>'+[s.map,s.alt].map((map,l)=>'<div class="pill">'+button((l?'球場路':'圖書館路')+' → 第 '+to+' 格 · '+tileName(map[to]),()=>{setLane(v,l);step()},'teal')+'　'+[1,2,3].map(x=>{let t=s.seconds<=300&&[3,4].includes(map[v.pos+x])?1:map[v.pos+x],str=(v.pos+x)+' '+symbols[t]+types[t];return v.pos+x===to?'<b>【'+str+'】</b>':str}).join(' → ')+'</div>').join(''));break}
 case 'stop':panel('下次停擲','答對可擲骰，不加星。',button('試答免停題',()=>quiz('save'),'hot')+button('接受停擲',()=>{p.stop=false;p.stopped=p.turn;nextTurn()}));break
 case 'saved':panel(p.stop?'本回合停擲':'免停成功',s.note,button('繼續',()=>{if(p.stop){p.stop=false;p.stopped=p.turn;nextTurn()}else go('turn')}));break
 case 'quiz':{
 let mode=s.mode,normal=['normal','retry'].includes(mode),who=mode==='race'?r.ids[r.i]:s.j,btns='',award=normal?'答對 +2 星，'+gains[s.prize]+'　｜　答錯'+lossText():{repair:'答對免罰，答錯後退 '+(p.pos>=s.len-5?1:2)+' 格。',save:'答對免停，不加星。',risk:'答對 +2 星，前進 5 格　｜　答錯'+lossText(),race:'全員答完後揭曉。'}[mode]
 if(mode==='normal'&&s.help==null){
 if(freeCard('排除')&&s.choices.length===4)btns+=button('排除卡',()=>{pay('排除');s.choices=choicesFor(q,true);s.assist='排除卡';go('quiz')})
 if((p.k===1&&available()||freeCard('求助'))&&s.ps.some((v,h)=>h!==j&&!v.arrive))btns+=button('邀請合答',()=>go('assist'))}
 ask(E(shortPrompt(q)),'<div class="pill">'+award+' '+s.assist+(s.help!=null?'　與'+playerName(s.ps[s.help])+'合答':'')+'</div><div class="choices">'+s.choices.map(v=>button(E(q[7+'ABCD'.indexOf(v)]),()=>answer(v))).join('')+'</div>',btns,playerName(s.ps[who])+'　'+(mode==='race'?'輪流作答':roles[p.k])+'　'+E(q[3])+' · '+(q[5]==='是非'?'是非題':'選擇題'));break}
 case 'assist':panel('找一位同學合答','答對時對方前進 2 格。',choicesOthers(i=>{s.help=i;if(p.k===1&&available())useSkill();else pay('求助');go('quiz')})+button('返回',()=>go('quiz')));break
 case 'wrong':{a.action='oops';
 let can=s.mode==='normal'&&(p.k===0&&available()||freeCard('再挑戰')),opt=''
 if(can)opt+=button(altQ().length?'換題重答':'無同級題，免罰不加星',()=>{if(p.k===0&&available())useSkill();else pay('再挑戰');let v=drawCard(s,0,altQ());if(v)quiz('retry',v);else {s.note='本題免罰。';go('result')}},'teal')
 if(freeCard('免罰')&&!lossText().includes('免罰'))opt+=button('使用免罰卡',()=>{pay('免罰');s.note='已免罰。';go('result')})
 panel('看看答案',s.note,opt+button('接受結果 · '+lossText(),()=>{s.note='';penalize()},'hot'));break}
 case 'chance':{
 let d=+c[6],eff=c[5];if(eff==='後退'&&p.pos>=s.len-5)d=1
 panel('✉　'+E(c[4]),'<p>'+E(c[7])+'</p><div class="note">'+eff+(['前進','後退'].includes(eff)?' '+d+' 格':'')+'</div>',button('收下機會卡',()=>{s.note=eff==='減速'?'下次最多走 3 格。':'';if(eff==='抽道具')return gift();if(eff==='加擲')return extra();if(eff==='減速'){p.slow=true;return go('result')}travel([[j,eff==='前進'?d:-d]],'result')},'hot')+(['後退','減速'].includes(eff)&&freeCard('免罰')?button('免罰卡',()=>{pay('免罰');nextTurn()}):''),heading);break}
 case 'gift':{
 let full=p.bag.length>=(p.k===3?3:cfg.limit)
 panel('道具背包',s.note+'<p>'+(full?'背包已滿，請換卡或放棄。':s.offer.length>1?'選一張道具卡。':'')+'</p>'+s.offer.map(m=>'<div class="pill"><b>'+m+'卡</b>　'+desc[items.indexOf(m)]+'<div class="row">'+(full?p.bag.map((v,i)=>button('替換'+v,()=>{p.bag[i]=m;s.note='換得'+m+'卡。';go('result')})).join(''):button('收下'+m,()=>{p.bag.push(m);s.note='獲得'+m+'卡。';go('result')},'teal'))+'</div></div>').join(''),button('放棄',()=>{s.note='已放棄道具。';go('result')}));break}
 case 'challenge':{
 let coop=c[4]==='合作'&&s.ps.some((v,i)=>i!==j&&!v.arrive),others=s.ps.map((_,i)=>i).filter(i=>i!==j&&!s.ps[i].arrive)
 let act=E(c[4]==='體能'&&!s.config.flags[1]?c[9]:c[5]).replaceAll('{次數}',half(p,+c[7]))
 panel('旗幟挑戰　·　'+E(c[3]),'<p>'+act+'</p><div class="pill">'+(coop?'合作成功　發起人 +2 星，隊友各 +1 星':'個人成功　+2 星，前進 3 格')+'</div>',button(coop?'一起挑戰':'開始活動',()=>activity(false,coop,coop?others:[]),'hot')+miniOptions().map(i=>button(miniNames[i],()=>mini(i))).join('')+(p.k===1&&!coop&&others.length?button('邀請拍檔',()=>go('invite')):''),heading);break}
 case 'invite':panel('選擇拍檔','共同口述或演繹。',choicesOthers(i=>activity(true,true,[i]))+button('返回',()=>go('challenge')));break
 case 'act':ask(s.coop?'合作挑戰':'個人挑戰','<h3>'+E(s.alternative?c[9]:c[5]).replaceAll('{次數}',half(p,+c[7]))+'</h3>'+(s.alternative?'':'<p>達標要求　'+E(c[8])+'</p>')+'<p>由同學或教師確認。'+(s.physical?'不適請立即停止。':'')+'</p>',button('成功',()=>activityResult(true),'hot')+button('未完成',()=>activityResult(false))+(!s.alternative?button('改做其他活動',()=>activity(true,s.coop,s.partners)):'') );break
 case 'mini':playMini();break
 case 'duel':panel('對決還是冒險？','<p>'+E(c[5])+(c[4]==='記憶翻牌'?'（配對不足則改答題。）':'')+'</p><p>穩健　前進 1 格<br>冒險　答對 +2 星，前進 5 格。答錯後退 '+(p.pos>=s.len-5?1:2)+' 格。</p>',button('穩健',()=>{s.note='';travel([[j,1]],'result')})+button('冒險',()=>quiz('risk'))+button('雙人對決',()=>go('opponent'),'hot',!s.ps.some((v,i)=>i!==j&&!v.arrive)));break
 case 'opponent':panel('選擇對手',E(c[7])+' 勝者獲 2 星並進 3 格，平手各得 1 星進 1 格。',choicesOthers(i=>competition([j,i]))+button('返回',()=>go('duel')));break
 case 'cover':panel(r.party?'全體派對':'雙人對決','<h3>交給 '+playerName(s.ps[r.ids[r.i]])+'</h3>'+(r.mem?'每人 3 對，至少試一對才有獎。配對數相同時，誤配較少者勝。限時 ':'每人 '+r.count+' 題，每題 ')+r.limit+' 秒。最後公布成績。',button('準備好',()=>r.mem?mini(5,true):quiz('race',r.qs[r.at]),'hot'));break
 case 'partyResult':panel('派對結果',s.note,button('繼續',()=>{s.allCoop=false;completeRound()},'hot'));break
 case 'result': if(p.arrive)a.action='win';else if(s.note.includes('星')||s.note.includes('挑戰成功！'))a.action='star';
 if(s.reward==='doubleRoll'&&!finalRound())cont=button('擲兩次選一次',()=>{if(finalRound())return nextTurn();s.reward='';s.mod='幸運';s.extra=true;s.help=null;s.note='';roll()},'hot')
 else if(s.reward==='extra'&&!finalRound())cont=button('再擲一次',turnAfter,'hot')
 bar('<div style="max-width:min(660px,92vw);max-height:28vh;overflow:auto"><b>'+current()+'　·　第 '+p.pos+' 格　★ '+sum(p)+'</b><br>'+s.note+'</div>'+cont);break
 case 'podium':{
 let fin=s.ps.filter(x=>x.arrive).sort((x,y)=>x.arrive-y.arrive);burst();panel('嘉年華集合！',fin.length?fin.map(v=>'<p>第 '+v.arrive+' 位抵達　'+playerName(v)+'</p>').join(''):'無人衝線。走得最遠者獲獎，並列同獎。',button('揭曉公民星星',()=>go('end'),'hot'));break}
 case 'end':case 'errors':reportGame();break
 }
 clocks()
}
function reportGame(){
 let ranked=rank(s.ps,s.len),first=ranked[0],winners=ranked.filter(p=>p.total===first.total&&p.pos===first.pos&&p.right===first.right)
 hud.innerHTML='';goal.copy(loc(s.len));goal.z+=2.7;tilt=.21;zoom=.73;overview=false;spin=0
 actors.forEach((m,i)=>{m.position.copy(goal);m.position.x+=(i-(actors.length-1)/2)*1.55;m.position.z+=1;m.action=winners.some(p=>p.n===s.ps[i].n)?'win':'star'})
 goal.y-=Math.max(1.5,2.9/camera.aspect-.6);let rows=ranked.map(p=>'<tr><th>'+playerName(p)+'</th><td>'+p.pos+'</td><td>'+p.stars.join(' + ')+' + '+p.bonus+'</td><th>★ '+p.total+'</th><td>'+(p.attempts?p.right+'／'+p.attempts:'未有紀錄')+'</td><td>'+p.challenge+'</td></tr>').join('')
 let log=s.log.filter(v=>s.phase==='end'||!v.right),stats={}
 for(let v of log)if(!v.right)stats[v.q[3]]=(stats[v.q[3]]||0)+1
 let awards=['right','challenge','coop'].map((k,i)=>{let n=Math.max(...ranked.map(p=>p[k]));return n?['知識王','挑戰達人','合作好拍檔'][i]+'　'+ranked.filter(p=>p[k]===n).map(playerName).join('、'):''}).filter(Boolean)
 panel('冠軍　'+winners.map(playerName).join('、'),'<div class="scroll"><table><tr><th>玩家</th><th>格</th><th>答題＋活動＋派對＋終局</th><th>總星</th><th>首次答對</th><th>挑戰</th></tr>'+rows+'</table></div><p>'+awards.join('　')+'</p><p>錯題統計　'+(Object.entries(stats).sort((a,b)=>b[1]-a[1]).map(([t,v])=>E(t)+' × '+v).join('、')||(s.log.length?'全部答對，沒有錯題。':'未有作答紀錄'))+'</p><small>「首次答對」只計個人知識題和冒險題。重答另列，僅供回顧。</small><div id="reportBtns"></div>'+log.map(({q,j,a,right,assist,mode})=>'<details><summary>'+playerName(s.ps[j])+'　'+(right?'答對':'重溫')+'　'+E(shortPrompt(q))+'</summary>'+({retry:'重答',race:'短賽',save:'免停',repair:'補救'}[mode]||'首次')+'　'+E(assist)+'<p>選擇　'+(a?E(q[7+'ABCD'.indexOf(a)]):'逾時')+'　正解　'+E(q[7+'ABCD'.indexOf(q[11])])+'</p>'+E(q[12])+'</details>').join(''),(Object.keys(stats).length||s.phase==='errors'?button(s.phase==='end'?'重溫錯題':'全部題目',()=>go(s.phase==='end'?'errors':'end')):'')+button('同設定再玩',()=>{let {config,cards}=s;home();deal(config,cards)})+button('返回首頁',home),'公民嘉年華　／　學習回顧')
 $('reportBtns').replaceWith(screenBox.querySelector('.card').lastChild);screenBox.classList.add('awards')
}
let autosave=0
setInterval(()=>{
 let now=performance.now(),dt=(now-stamp)/1000;stamp=now
 if(!s||paused||document.hidden||['podium','end','errors'].includes(s.phase))return
 let before=s.seconds;s.seconds=Math.max(0,s.seconds-dt);if(!preview&&[300,120,0].some(v=>before>v&&s.seconds<=v)&&['result','confirm','fork','modify','select'].includes(s.phase))render();if(s.seconds<=300&&['duel','opponent','challenge','invite'].includes(s.phase)){quiz();return}
 if(['quiz','mini','act','assist'].includes(s.phase)){s.timer-=dt;if(s.timer<=0){if(['quiz','assist'].includes(s.phase))answer('');else if(s.phase==='mini'&&s.mini.racing)finishMemory();else activityResult(false,'時間到。')}}
 clocks();if(now-autosave>950){autosave=now;save()}
},120)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s&&!paused&&!['end','errors'].includes(s.phase)){save();pauseGame()}})
addEventListener('pagehide',save)
addEventListener('keydown',e=>{if(e.repeat||!s||paused)return;if(e.key==='Escape')pauseGame();if(e.code==='Space'&&s.phase==='turn'&&e.target?.tagName!=='BUTTON'){e.preventDefault();roll()}})
home()
