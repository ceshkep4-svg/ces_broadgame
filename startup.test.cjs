const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f+'.js','utf8')
const stub=()=>{},nodes={},timers=new Map()
class Vec {copy(){return this} add(){return this} clone(){return new Vec()}}
const ctx={assert,console,performance,document:{getElementById:id=>nodes[id]??={querySelectorAll:()=>[]},querySelectorAll:()=>[],addEventListener:stub},addEventListener:stub,localStorage:{getItem:()=>null,setItem:stub},setInterval(fn,t){timers.set(t,fn);return t},clearInterval(t){timers.delete(t)},timers,setTimeout:stub,clearTimeout:stub,low:false,quiet:true,anim:null,fit:stub,actors:[],V:Vec,colors:['a','b','c','d'],icons:['a','b','c','d'],centre:stub,seat:()=>new Vec(),goal:new Vec(),focus:new Vec(),overview:false,dice:{rotation:{},position:new Vec()},construct(n,map,alt,ps){ctx.actors=ps.map(()=>({position:new Vec()}))}}
vm.runInNewContext(['game','bank','excel','app'].map(read).join('\n;\n')+`
function clickText(label){
 const row=[...screenBox.innerHTML.matchAll(/data-a="([0-9]+)"[^>]*>(.*?)<\\/button>/g)].find(m=>m[2].includes(label))
 assert(row,'找不到 '+label+'，目前畫面 '+screenBox.innerHTML.slice(0,100))
 actions[+row[1]]()
}
for(const viaDemo of [true,false])for(const num of [2,3,4])for(const len of [50,100])for(const auto of [false,true]){
 home()
 function endTutorial(){
 const advance=timers.get(3300)
 if(auto)for(let i=0;i<6;i++)advance()
 else clickText('略過示範')
 assert(!timers.has(3300))
 }
 if(viaDemo){clickText('玩法示範');endTutorial()}else clickText('開始冒險')
 assert(screenBox.innerHTML.includes('準備出發'),'示範結束後未進入開局設定')
 $('stage').value='初中';$('number').value=String(num);$('length').selectedIndex=+(len===100);$('source').selectedIndex=0
 document.querySelectorAll=()=>[{value:'1.1'}]
 for(let i=0;i<num;i++)$('nick'+i).value='同學'+i
 $('opt0').checked=auto
 clickText('下一步');clickText('決定次序')
 for(let i=0;i<num;i++){actions[0]();clickText('知道了')}
 if(!viaDemo)endTutorial()
 assert(screenBox.innerHTML.includes('大家準備好了嗎'))
 for(let i=0;i<num;i++){assert(!s);clickText('同學'+i)}
 assert.equal(s.phase,'turn');assert.equal(s.len,len);assert.equal(s.ps.length,num);assert.equal(s.round,1)
 clickText('擲骰');assert.equal(s.phase,'roll')
}
console.log('PASS 24 startup paths')
`,ctx)
