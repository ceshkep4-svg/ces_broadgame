const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname)
const readFile=f=>fs.readFileSync(f+'.js','utf8')
new vm.Script(['scene','game','bank','excel','app'].map(readFile).join('\n;\n'))
const dummy={querySelectorAll:()=>[]},noop=()=>{}
const ctx={dummy,dice:{},anim:null,document:{getElementById:()=>dummy,addEventListener:noop},addEventListener:noop,performance,setInterval:noop,setTimeout:noop,localStorage:{getItem:()=>null,setItem:noop},actors:[],seat:noop,quiet:true,overview:false,centre:noop,assert,console}
const app=readFile('app')
vm.runInNewContext(['game','bank','excel'].map(readFile).join('\n;\n')+app.slice(0,app.lastIndexOf('home()'))+`
Math.random=generator(202612)
for(let len of [50,100])for(let seed=0;seed<150;seed++){
 const {map,alt,forks}=board(len,seed)
 assert.equal(map.length,len+1);assert.equal(map[len],6)
 assert.equal(Object.keys(alt).length,len/50*6)
 cfg.counts[len].forEach((n,k)=>assert.equal(map.slice(1).filter(v=>v===k).length,n))
 for(let f of forks){assert.equal(map.slice(f+1,f+4).sort().join(''),'015');assert.equal([1,2,3].map(i=>alt[i+f]).sort().join(''),'023')}
 for(let mask=0;mask<1<<forks.length;mask++){
 let a=map.slice()
 forks.forEach((f,j)=>{if(mask>>j&1)for(let i=1;i<=3;i++)a[f+i]=alt[f+i]})
 for(let i=1;i<len;i+=10)assert(a.slice(i,i+10).filter(x=>x===1).length>=2)
 a.forEach((k,i)=>{assert(k>=0);assert(!k||a[i-1]!==k||a[i-2]!==k)})
 }}
assert.equal(new Set(built[0].map(q=>q[6])).size,440)
assert.equal(new Set(built.flat().map(q=>q[0])).size,506)
built.forEach((a,i)=>a.forEach(q=>assert.deepEqual(validate(q,i),[])))
for(let [stage,g,u] of unitsInfo){
 let arr=selectPool(stage,[u],0),temp={bags:{},last:{},cards:arr}
 assert.equal(arr.map(v=>v.length).join(), '20,1,1,1')
 assert.equal(new Set(arr[0].map(()=>drawCard(temp,0,arr[0])[0])).size,20)
 assert.equal(selectPool(stage,[u],2,arr)[0].length,20)
 for(let q of arr[0])for(let i=0;i<20;i++){let opts=choicesFor(q,true);assert.equal(new Set(opts).size,2);assert(opts.includes(q[11]))}
}
assert.equal(half({k:2},10),5);assert.equal(half({k:2},9),5)
assert.equal(moves(6,{slow:true},'雙倍',true),3)
assert.equal(mergeMoves([{pos:0},{pos:49}],[[0,-2],[1,4]],50).flat().join(),'0,0,1,50')
let aa=[{pos:50,stars:[10],right:3,arrive:1},{pos:47,stars:[18],right:5}]
assert.equal(rank(aa,50).map(p=>p.total).join(),'18,16')
for(let len of [50,100]){
 let a=aa.map(p=>({...p,pos:len,arrive:0}))
 finishBatch({ps:a,len},a);assert(a.every(p=>p.arrive===1))
 assert(rank(a,len).every(p=>p.bonus===cfg.finish[len][0]))
 a.forEach(p=>{p.arrive=0;p.pos--});assert(rank(a,len).every(p=>p.bonus===cfg.finish[len][1]))
}
let realRender=render
let exercises=[[1,0],[0,2,3],[2],[0,1,0],[2,0,1]]
preview=true;pool=built;s={ps:[{name:'甲',k:-1}],j:0,card:built[2][1]}
for(let [i,solution] of exercises.entries()){
 mini(i)
 let cols=[3,4,3,2,3][i]
 solution.forEach((v,h)=>actions[h*cols+v]())
 actions[solution.length*cols]()
 assert(dummy.innerHTML.includes('挑戰成功'))
}
mini(5);for(let pair=0;pair<6;pair++){
 let js=s.mini.deck.map((x,j)=>x.n===pair?j:-1).filter(j=>j>=0)
 js.forEach(j=>actions[j]())
}
assert(dummy.innerHTML.includes('挑戰成功'))
preview=false;paused=false
render=()=>{};loadWorld=()=>{pool=s.cards;actors=s.ps.map(()=>({position:{copy(){}}}))};beep=burst=save=()=>{}
function start(len,num,cards=built){newGame({len,num,flags:[]},cards,Array.from({length:num},(_,n)=>({n,k:n,name:'P'+n,pos:0,path:{},bag:[],stars:[0,0,0],right:0,attempts:0,turn:0,ready:0,uses:0,challenge:0,coop:0})))}
start(50,2,[[built[0][0]],[],[],[]]);assert(!s.map.some(k=>[2,3,4].includes(k)));roll();let d=s.d;roll();assert.equal(s.d,d)
quiz();assert.equal(altQ().length,0);useSkill();s.reward='extra';turnAfter();assert.equal(P().turn,1);assert(!available())
start(50,2);s.seconds=0;nextTurn();assert.equal(s.j,1);nextTurn();assert.equal(s.phase,'podium')
start(50,2);s.card=built[3][0];competition([0,1]);assert(s.race.mem);mini(5,true);finishMemory();mini(5,true);s.mini.errors++;finishMemory();assert.equal(sum(s.ps[0]),0);assert.equal(sum(s.ps[1]),2)
for(let len of [50,100])for(let num of [2,3,4]){
let rounds=0
for(let run=0;run<20;run++){
 start(len,num,run===0?[[built[0][0]],[],[],[]]:selectPool('初中',unitsInfo.map(u=>u[2]),0))
 for(let z=0;s.phase!=='podium';z++){
 assert(z<4000);let p=P()
 switch(s.phase){
 case 'turn':roll();break
 case 'roll':confirmMove();break
 case 'fork':setLane(s.ps[s.queue[0][0]],rnd(2));step();break
 case 'walk':{let [j,to]=s.queue[0],v=s.ps[j];v.pos+=Math.sign(to-v.pos);s.picked=false;step();break}
 case 'stop':p.stop=false;nextTurn();break
 case 'result':turnAfter();break
 case 'quiz':answer(rnd(4)?s.q[11]:'');break
 case 'wrong':penalize();break
 case 'chance':travel([[s.j,s.card[5]==='前進'?2:s.card[5]==='後退'?-2:0]],'result');break
 case 'gift':nextTurn();break
 case 'challenge':activity();break
 case 'act':activityResult(true);break
 case 'duel':quiz('risk');break
 case 'cover':if(s.race.mem){mini(5,true);s.mini.hit=[1,2];finishMemory()}else quiz('race',s.race.qs[s.race.at]);break
 case 'partyResult':s.allCoop=false;completeRound();break
 default:throw Error(s.phase)}
 }
 assert(s.ps.some(p=>p.arrive));assert(s.ps.every(p=>p.turn===s.round));rounds+=s.round
}
console.log(len,num,rounds/20)}
for(const len of [50,100]){
 start(len,2)
 const original=clone(s.alt)
 s.card=built[2][0];activity();activityResult(true)
 assert.deepEqual(s.alt,original)
 for(let f of s.forks){
 let dest=[f+1,f+2,f+3].find(i=>s.alt[i]===3)
 P().pos=f;travel([[s.j,dest-f]],'land')
 assert.equal(s.phase,'fork');setLane(P(),1);step()
 while(s.phase==='walk'){P().pos++;s.picked=false;step()}
 assert.equal(s.phase,'challenge')
 activity(true);assert.equal(s.alternative,true);assert.deepEqual(s.alt,original)
 activityResult(false)
 }
 let old=clone(s);old.alt=true;repairRoutes(old);assert.deepEqual(old.alt,original)
 start(len,2,[[built[0][0]],[],[],[]]);let custom=clone(s.alt);s.alt=false;repairRoutes(s);assert.deepEqual(s.alt,custom)
}
start(50,2);assert(handoff().includes('P1'));roll();finishRoll();assert.equal(s.phase,'walk')
for(let k of [2,3]){start(50,2);P().k=k;roll();finishRoll();assert.equal(s.phase,'confirm')}
start(50,2);P().bag=['重擲'];roll();finishRoll();assert.equal(s.phase,'confirm')
s.mode='normal';s.prize=4;P().k=2;P().pos=7;assert(lossText().includes('最多'));penalize();assert(P().slow)
P().pos=48;assert.equal(lossText(),'後退 1 格')
console.log('PASS')
`,ctx,{timeout:18000})
