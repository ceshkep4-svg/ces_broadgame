const cfg={counts:{50:[17,14,6,5,3,4],100:[35,28,12,10,6,8]},cool:[4,3,4,4],prizes:[40,25,15,15,5],finish:{50:[6,3],100:[10,5]},party:[3,2,1,1],advance:[4,3,2,1],knowledge:2,challenge:2,coop:2,duel:2,quiz:20,data:30,interval:5,limit:2,bankPerUnit:20}
function generator(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function shuffle(a,r=Math.random){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function board(n,seed){
 let rand=generator(seed),forks=n===50?[10,30]:[10,30,50,70]
 for(let tries=0;tries<10000;tries++){
 let map=Array(n+1).fill(-1),alt={},count=cfg.counts[n].slice();map[0]=0;map[n]=6
 for(let f of forks){shuffle([1,0,5],rand).forEach((k,i)=>{map[f+i+1]=k;count[k]--});shuffle([3,0,2],rand).forEach((k,i)=>alt[f+i+1]=k)}
 for(let s=1;s<n;s+=10){let avail=shuffle(Array.from({length:10},(_,j)=>s+j).filter(i=>map[i]<0),rand)
 for(let i of avail.slice(0,2)){map[i]=1;count[1]--}}
 let rest=shuffle(count.flatMap((v,i)=>Array(v).fill(i)),rand)
 for(let i=1;i<n;i++)if(map[i]<0)map[i]=rest.pop()
 let valid=a=>a.every((k,i)=>!k||a[i-1]!==k||a[i-2]!==k)
 if(valid(map)&&valid(map.map((v,i)=>alt[i]??v)))return {map,alt,forks,seed}
 }throw Error('未能排出有效路線')
}
function drawCard(s,kind,pool,exclude=[]){
 const eligible=pool.filter(v=>!exclude.includes(v[0]));if(!eligible.length)return null
 let q=s.bags[kind]??=shuffle((s.cards?.[kind]||pool).map(v=>v[0]))
 if(!q.length){q=shuffle(pool.map(v=>v[0]));if(q[0]===s.last[kind]&&q.length>1)q.push(q.shift());s.bags[kind]=q}
 let byId=new Map(eligible.map(v=>[v[0],v])),card=byId.get(q.find(id=>byId.has(id)&&id!==s.last[kind]))||eligible[0]
 if(!card){card=shuffle(eligible)[0];s.bags[kind]=shuffle(pool.filter(v=>v!==card).map(v=>v[0]))}else q.splice(q.indexOf(card[0]),1)
 s.bags[kind].push(card[0]);s.last[kind]=card[0];return card
}
function rank(ps,len){
 let reached=ps.some(p=>p.pos===len),far=Math.max(...ps.map(p=>p.pos)),[a,b]=cfg.finish[len]
 return ps.map(p=>{let bonus=reached?p.arrive===1?a:p.arrive?b:0:p.pos===far?b:0
 return {...p,bonus,total:bonus+p.stars.reduce((x,y)=>x+y,0)}}).sort((x,y)=>y.total-x.total||y.pos-x.pos||y.right-x.right)
}
function moves(d,p,effect,late,extra){return Math.min(p.slow?3:20,(effect==='雙倍'?2*d:d)+(effect==='衝刺'?3:0)+(late&&!extra?1:0))}
function half(p,n){return p.k===2?Math.ceil(n/2):n}
function choicesFor(q,cut){let a=q.slice(7,11).map((v,i)=>v?'ABCD'[i]:null).filter(Boolean);return cut&&a.length===4?shuffle([q[11],shuffle(a.filter(k=>k!==q[11]))[0]]):q[5]==='是非'?a:shuffle(a)}
function finishBatch(s,arr){let order=1+s.ps.filter(p=>p.arrive).length;for(let p of arr)if(!p.arrive&&p.pos===s.len)p.arrive=order}
function mergeMoves(ps,list,len){
 let result={}
 for(let [j,d] of list)result[j]=(result[j]||0)+d
 return Object.entries(result).map(([j,d])=>[+j,Math.max(0,Math.min(len,ps[j].pos+d))])
}
if(typeof module!=='undefined')module.exports={board,rank,drawCard,cfg,moves,half,choicesFor,finishBatch,mergeMoves}
