const T=THREE,world=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,240),canvas=document.querySelector('canvas'),gpu=new T.WebGLRenderer({canvas,antialias:true})
gpu.outputEncoding=T.sRGBEncoding;world.background=new T.Color('#92dae1').convertSRGBToLinear()
world.add(new T.HemisphereLight(0xfff9ed,0xbdd9ff,.75))
gpu.shadowMap.enabled=true
gpu.shadowMap.type=T.PCFSoftShadowMap
let sun=new T.DirectionalLight(0xffecd2,.82);sun.position.set(-16,30,13);world.add(sun,sun.target)
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
sun.shadow.bias=-.00035;sun.shadow.normalBias=.022
const sky=document.createElement('canvas');sky.width=8;sky.height=512
const pen=sky.getContext('2d'),wash=pen.createLinearGradient(0,0,0,512)
wash.addColorStop(0,'#51b6ec');wash.addColorStop(.4,'#c9f6fd');wash.addColorStop(1,'#74cdd7')
pen.fillStyle=wash;pen.fillRect(0,0,8,512)
world.background=new T.CanvasTexture(sky);world.background.encoding=T.sRGBEncoding
const V=T.Vector3,navy='#233e52',cream='#fff7dd',red='#ea5845',mint='#49ae83',yellow='#ffb734',blue='#3778cc',purple='#885ac9',wood='#ad6544',skin='#ffd0a1',hair='#302639',colors=[blue,red,mint,purple],icons=['✎','♥','ϟ','⚙'],types=['普通','知識','機會','挑戰','對決','道具','終點'],inks=['#a2bdb6','#2470db','#edaa16','#ef7026','#de3b59','#8653c7',yellow],symbols=['•','▤','✉','⚑','⇆','◆','★']
let mats={},geo={},textures={},city,actors=[],wheel,tram,boat,trees=[],tiles={},dice,rollAnim,walkAnim,showcase=true,overview=false,portrait=false,low=false,quiet=false,focus=new V(),zoom=1,spin=0,tilt=.84,goal=new V(),distance=16,angle=0,detail,flourish=[],frames=0,fps=0,lastFrame=0
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mat(c){return mats[c]??=new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear()})}
function part(p,shape,c,x,y,z,w,h,d){let m=new T.Mesh(geo[shape]??=(shape==='b'?new T.BoxGeometry():shape==='s'?new T.SphereGeometry(.5,14,10):shape==='r'?new T.TorusGeometry(.44,.06,7,28):new T.CylinderGeometry(.5,.5,1,16)),mat(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m}
const B=(p,c,...v)=>part(p,'b',c,...v),S=(p,c,...v)=>part(p,'s',c,...v),C=(p,c,...v)=>part(p,'c',c,...v),R=(p,c,...v)=>part(p,'r',c,...v)
function sign(p,text,x,y,z,w,h,col=navy,bg='',flat=false){
 let id=[text,w,h,col,bg].join('|')
 if(!textures[id]){
 let a=document.createElement('canvas');a.width=Math.min(1024,Math.round(144*w/h));a.height=144;let c=a.getContext('2d')
 if(bg){c.fillStyle=bg;c.fillRect(0,0,a.width,144)}
 c.fillStyle=col;c.font='900 116px "Microsoft JhengHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,a.width/2,76,a.width*.97)
 let map=new T.CanvasTexture(a);map.encoding=T.sRGBEncoding;map.anisotropy=4;textures[id]=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false})
 }
 let m=new T.Mesh(geo.pl??=new T.PlaneGeometry(),textures[id]);m.scale.set(w,h,1);m.position.set(x,y,z);if(flat)m.rotation.x=-Math.PI/2;p.add(m);return m
}
function playerArrow(parent){
 if(!textures.arrow){
 const a=document.createElement('canvas');a.width=128;a.height=100
 const ctx=a.getContext('2d');ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(13,16);ctx.lineTo(115,16);ctx.lineTo(64,86);ctx.closePath()
 ctx.strokeStyle='white';ctx.lineWidth=23;ctx.stroke();ctx.strokeStyle='#143957';ctx.lineWidth=13;ctx.stroke()
 ctx.fillStyle='#ffbc16';ctx.fill();ctx.fillStyle='#ffe87a';ctx.fillRect(29,21,70,9)
 const map=new T.CanvasTexture(a);map.encoding=T.sRGBEncoding
 textures.arrow=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false})
 }
 const sprite=new T.Sprite(textures.arrow)
 sprite.scale.set(1.18,.92,1);sprite.renderOrder=8;parent.add(sprite)
 return sprite
}
function student(p,k,f,n){
 let root=group(p),body=group(root),head=group(body,0,1.63,0),arms=[],legs=[],eyes=[],accent=colors[k],coat=k===2?mint:cream,hc=[hair,'#693a2c','#262338','#402941'][k]
 C(root,accent,0,.022,0,1.24,.05,1.24);C(root,'#ffefd1',0,.052,0,1.04,.018,1.04)
 sign(root,String(n+1),0,.075,.40,.34,.32,navy,'',true)
 C(body,navy,0,.68,0,.57,.28,.45);S(body,coat,0,1.04,0,.78,.88,.56)
 C(body,coat,0,.94,0,.69,.41,.51);B(body,accent,0,1.16,.285,.1,.32,.04)
 for(let side of [-1,1]){
 let strap=B(body,k===1?red:accent,side*.23,1.17,.198,.068,.48,.085);strap.rotation.z=-side*.18
 let arm=group(body,.39*side,1.27,0),elbow=group(arm,0,-.32,0)
 S(arm,coat,0,-.13,0,.267,.46,.3);S(elbow,skin,0,-.128,0,.19,.41,.21);S(elbow,skin,0,-.31,0,.216,.216,.22);arm.rotation.z=side*.15;arms.push({arm,elbow})
 let leg=group(body,side*.163,.66,0),knee=group(leg,0,-.265,0)
 S(leg,navy,0,-.1,0,.293,.43,.34);C(knee,cream,0,-.088,0,.189,.263,.19);S(knee,k===2?mint:navy,0,-.207,.059,.282,.228,.44);S(knee,cream,0,-.269,.066,.28,.104,.42);legs.push({leg,knee})
 S(head,skin,side*.48,.02,0,.22,.28,.19)
 let eye=S(head,hair,side*.205,.018,.449,.086,.145,.064);eyes.push(eye);S(head,'#fffefa',side*.2,.054,.479,.024,.033,.02)
 S(head,'#f3967e',side*.31,-.085,.378,.12,.048,.03)
 if(!k)R(head,navy,side*.206,.016,.477,.35,.35,.28)
 if(k===3)S(head,purple,side*.538,.04,0,.213,.39,.32)
 }
 S(head,skin,0,.04,0,1.05,1,.97);S(head,hc,0,.229,-.111,1.154,1.02,1.015)
 for(let i=-2;i<=2;i++){let fringe=S(head,hc,i*.183,.39-Math.abs(i)*.036,.32-Math.abs(i)*.048,.37,.38+((i+k+2)%3)*.06,.32);fringe.rotation.z=.55}
 if(!k)B(head,navy,0,.026,.49,.11,.024,.02)
 if(f)for(let side of [-1,1])S(head,hc,side*.45,-.01,-.19,.31,.93,.43)
 if(k===1||f){S(head,hc,.34,.51,-.34,.51,.55,.51);S(head,accent,.415,.34,.23,.23,.138,.16)}
 if(k===2){C(head,mint,0,.541,0,1.11,.155,1.04);S(head,mint,0,.49,.44,.94,.085,.54)}
 if(k===3)R(head,purple,0,.16,-.07,1.205,1.25,1.33)
 for(let i=-2;i<=2;i++)S(head,'#8f453e',i*.031,-.15+i*i*.007,.454,.042,.032,.027)
 S(body,accent,0,1.05,-.304,.756,.852,.46);B(body,accent,0,.96,-.49,.51,.39,.1)
 let badge=sign(body,icons[k],0,1,-.55,.35,.35,cream);badge.rotation.y=Math.PI
 if(k===1){B(body,red,0,1.067,.3,.066,.789,.05).rotation.z=.77;S(body,red,.29,.856,.23,.39,.29,.2)}
 let pointer=playerArrow(root)
pointer.visible=false
let prop=group(body,.25,1.31,.5);B(prop,accent,0,0,0,.53,.38,.08);B(prop,cream,0,.012,.049,.45,.293,.02);sign(prop,icons[k],0,0,.065,.25,.25,accent)
 let cup=group(body,0,1.72,.64);C(cup,yellow,0,.22,0,.48,.4,.45);C(cup,yellow,0,-.02,0,.11,.29,.11);C(cup,wood,0,-.17,0,.44,.07,.4);for(let s of [-1,1])R(cup,yellow,s*.231,.23,0,.29,.29,.46)
 root.pose=(t,action)=>{
 pointer.visible=!!root.highlight&&!showcase;pointer.position.y=3.55+(quiet?0:.1*Math.sin(t*4));let run=action==='run',jump=['star','win','draw'].includes(action),v=quiet?0:Math.sin(t*14),b=quiet?0:Math.sin(t*3+n)
 body.position.y=run?.105*Math.abs(v):jump?.26*Math.abs(Math.sin(t*5)):.019*b;body.rotation.x=run?.2:k===2&&showcase?.12:0
 head.rotation.y=.13*b;head.rotation.z=action==='oops'?.19:.045*b;eyes.forEach(e=>e.scale.y=t%3.7<.11?.025:.145)
 cup.visible=action==='win';prop.visible=(showcase||action==='draw')&&(k===0||k===3)
 arms.forEach(({arm,elbow},i)=>{let s=i?1:-1;arm.rotation.x=run?s*v*.83:jump?-2.44:action==='roll'&&i?-1.45+b:prop.visible?-.95:k===1&&i?-2.35+.35*b:-.13+b*.095;arm.rotation.z=s*(jump?.6:k===1&&i?.56+.29*b:.14);elbow.rotation.x=run?-.68:prop.visible?-.94:-.27})
 legs.forEach(({leg,knee},i)=>{let a=(i?1:-1)*v*(run?1:k===2&&showcase?.26:0);leg.rotation.x=-a-.09;knee.rotation.x=.16+Math.max(0,-a)*.96})
 };root.pose(0);return root
}
function batch(g){
 g.updateMatrixWorld(true);let map=new Map(),inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(!o.isMesh||o.material.transparent)return;let id=o.material.uuid+o.geometry.uuid;if(!map.has(id))map.set(id,[]);map.get(id).push(o)})
 for(let arr of map.values())if(arr.length>1){let m=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);arr.forEach((o,i)=>{m.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.parent.remove(o)});m.frustumCulled=false;g.add(m)}
}
function loc(i,lane=0){
 let row=Math.max(0,Math.floor((i-1)/10)),j=i-10*row-1
 return new V(((row%2?9-j:j)-4.5)*2.44,.32+row*.21,-row*5.55+lane*2.24)
}
function vehicle(p,x,z,bus=false){
 let a=group(p,x,.15,z);B(a,bus?red:mint,0,1,0,3.65,1.76,1.13)
 for(let h of [.68,1.48]){B(a,cream,0,h,0,3.7,.6,1.16);for(let j=-2;j<=2;j++)B(a,navy,j*.68,h,0,.56,.43,1.18);B(a,navy,0,h,0,3.72,.45,1)}
 for(let i of [-1,1])C(a,navy,1.18*i,.12,0,.48,1.22,.48).rotation.x=Math.PI/2
 sign(a,bus?'  8   街 市  ':'  叮 叮   18  ',0,1.055,.606,2,.26,cream,navy)
 if(!bus)B(a,navy,0,2.39,0,.06,1.2,.06).rotation.z=.56
 return a
}
function construct(len,map,branches,players,home=false){
 if(city){city.traverse(o=>{if(o.isInstancedMesh)o.dispose?.()});world.remove(city)}
 city=group(world);let g=group(city);detail=group(city);showcase=home;overview=false;spin=0;zoom=1;tilt=.84;tiles={};trees=[];flourish=[]
 let rows=Math.ceil(len/10),depth=(rows-1)*5.55,mid=-depth/2
 let reach=home?14:len===50?24:36
 sun.target.position.set(home?-9:0,0,home?-4:mid)
 sun.position.copy(sun.target.position).add(new V(-18,38,15))
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,bottom:-reach,top:reach,near:.1,far:105})
 sun.shadow.camera.updateProjectionMatrix()
 gpu.shadowMap.enabled=!low
 for(let i=0;i<9;i++){
 const cloud=group(detail,-43+i*10,4+i%3*2,-depth-19-i%2*10)
 for(let j=-2;j<=2;j++)S(cloud,'#fffef3',j*1.6,-Math.abs(j)*.34,0,3.8,3.4-Math.abs(j),2.9)
 }
 if(home){
 for(let i=0;i<12;i++){
 let h=2.4+(i*7%5)*.85,x=-26+i*3
 B(detail,i%2?'#7ab1cd':'#93c5da',x,h*.5,-depth-9,2.35,h,3)
 for(let j=1;j<h;j++)B(detail,'#c3e4e8',x,j,-depth-7.48,1.96,.32,.06)
 }
 // Curved waterfront stage for the school team
 C(g,'#ba6b41',-11,.19,1.55,9.75,.57,3.7)
 C(g,'#ffbf53',-11,.45,1.55,9.9,.14,3.8)
 C(g,'#fff1c9',-11,.53,1.55,9.7,.11,3.6)
 for(let k=0;k<4;k++)C(g,colors[k],-13.95+k*1.86,.593,1.47,1.71,.05,1.71)
 for(let side of [-1,1]){
 let x=-11+side*4.55
 for(let j=-1;j<2;j++){
 let h=1.35+(j===0?.69:.2),xx=x+j*.39
 C(detail,cream,xx,h*.5+.48,1.38,.023,h,.023)
 S(detail,[red,yellow,mint][j+1],xx,h+.57,1.38,.59,.76,.59)
 S(detail,'#fff9dc',xx-.105,h+.71,1.64,.079,.116,.04)
 }
 }
 }
 B(g,'#3bb3c6',0,-1.04,mid,160,.34,160)
 for(let i=0;i<170;i++)B(detail,'#9ee4df',Math.sin(i*55)*39,-.85,mid+Math.cos(i*7.6)*43,.33+i%6*.28,.01,.059)
 B(g,'#e4b579',0,-.59,mid,33,.65,depth+11)
 for(let row=0;row<rows;row++){let y=row*.21,z=-row*5.55
 B(g,['#abd989','#ffd99a','#aecfd1','#87c983','#fed09a'][Math.floor(row*5/rows)],0,y-.19,z,32,.41,5.57)
 for(let x of [-14,13,15,-15.4]){let h=Math.abs(Math.sin(row*10+x))*1.3+1.2
 C(detail,'#85b976',x,y+.028,z-1,1.51,.018,1.18);C(g,wood,x,y+.53,z-1,.24,1.16,.24);let tree=S(city,row%2?mint:'#60b564',x,y+h*.67,z-1,1.36,h,1.36);trees.push(tree)}
 for(let j=0;j<9;j++)B(g,cream,j*2.44-9.77,y+.08,z,1,.1,.78)
 if(row)B(g,cream,row%2?10.98:-10.98,y+.015,z+2.7,1.17,.21,4)
 }
 function tile(i,k,lane=0){
 let v=loc(i,lane),t=group(g,v.x,v.y,v.z)
 B(t,'#897a63',.08,-.303,.09,2.32,.034,2.21);B(t,'#726449',.06,-.24,.07,2.29,.12,2.17);B(t,inks[k],0,-.143,0,2.25,.255,2.14)
 if(!geo.tile){let s=new T.Shape();s.moveTo(-.89,-.97);s.lineTo(.89,-.97);s.quadraticCurveTo(1.04,-.97,1.04,-.8);s.lineTo(1.04,.8);s.quadraticCurveTo(1.04,.97,.89,.97);s.lineTo(-.89,.97);s.quadraticCurveTo(-1.04,.97,-1.04,.8);s.lineTo(-1.04,-.8);s.quadraticCurveTo(-1.04,-.97,-.89,-.97);geo.tile=new T.ExtrudeGeometry(s,{depth:.07,bevelSize:.066,bevelThickness:.05,bevelSegments:2})}
 let m=new T.Mesh(geo.tile,mat(cream));t.add(m);m.rotation.x=-Math.PI/2
 sign(t,i?String(i):'起點',0,.14,.44,1.23,.71,navy,'',true)
 if(i){
 C(t,inks[k],0,.128,-.405,k?1.02:.38,.015,k?.92:.38)
 if(k)sign(t,symbols[k],0,.15,-.405,.76,.71,'white','',true)
 }
 tiles[i+':'+lane]=v
 }
 for(let i=0;i<=len;i++){let fork=branches[i];tile(i,map[i]||0,fork!==undefined?-.47:0);if(fork!==undefined)tile(i,fork,.54)}
 for(let row=0;row<rows;row++){
 let z=-row*5.55-2.76,y=row*.21
 if(row===0){for(let x of [-14.9,-10.6]){B(g,'#e89160',x,1.48,z,.62,3,.73);B(g,cream,x,3,z,.84,.23,.95)}
 B(g,cream,-12.75,2.85,z,4.8,.91,.72);sign(g,'香 港 中 學',-12.75,2.82,z+.37,3.74,.66,navy)
 B(g,'#e99659',-15,2.05,z-1.65,2.09,4,1.7);C(g,cream,-15,3.43,z-.76,1.27,.16,1.27).rotation.x=Math.PI/2;B(g,navy,-15,3.63,z-.63,.067,.45,.06);B(g,navy,-14.83,3.43,z-.63,.41,.067,.06)
 B(g,red,-15,4.3,z-1.65,2.4,.38,2.1);tram=vehicle(city,-6,z)
 }
 if(row===Math.floor(rows*.2)){vehicle(g,6,z,true);for(let j=0;j<3;j++){let x=-4+j*2.84
 B(g,wood,x,y+.52,z,2.48,.81,1);for(let a=-3;a<=3;a++){B(g,a%2?cream:[red,mint,blue][j],x+a*.36,y+1.68,z,.36,.17,1.45).rotation.x=.22;S(g,[red,yellow,mint][(a+3)%3],x+a*.32,y+1,z+.21,.32,.32,.32)}
 sign(g,['鮮 果','花 店','茶 餐 廳'][j],x,y+1.94,z+.18,2,.38,cream,navy)}}
 if(row===Math.floor(rows*.4)){
 for(let h=-3;h<=3;h++){let x=2.5*h;C(g,wood,x,y+.45,z,.16,.86,.16);S(g,h%2?mint:'#67b761',x,y+1.21,z,1.3,1.47,1.3)}
}
 if(row===Math.floor(rows*.6)){B(g,'#53bfea',0,y+.07,z,18,.09,1.55);for(let j=-3;j<4;j++)B(g,wood,j*.49,y+.153,z,.44,.13,1.7)
 for(let j=0;j<4;j++)B(g,'#18476a',4+j*1.18,y+.52,z,1.1,.1,1.45).rotation.x=.44}
 }
 for(let s of [-1,1])for(let j=0;j<8;j++){
 let x=s*(17.7+j%2*2.4),z=-depth*.43-j*2.6+7,h=3+(j*7%9)
 B(detail,j%2?'#5d99b0':'#43899d',x,h/2-1,z,2,h,2.2)
 for(let n=1;n<h;n++){B(detail,'#b3e6f1',x,n-.65,z,2.04,.27,2.24)}
 }
 let top=(rows-1)*.21;wheel=group(city,1,top+3.2,-depth-4)
 R(wheel,red,0,0,0,5.68,5.68,.9);C(wheel,yellow,0,0,.13,.95,.32,.95).rotation.x=Math.PI/2
 for(let j=0;j<12;j++){let a=j*Math.PI/6;B(wheel,cream,0,0,0,.084,5.18,.09).rotation.z=a;S(wheel,colors[j%4],Math.sin(a)*2.61,Math.cos(a)*2.61,.1,.64,.73,.69)}
 for(let j=0;j<rows-1;j++){
 let x=j%2?-10.98:10.98,z=-j*5.55-2.79,y=j*.21+.23
 B(g,'#51adc4',x,y-.13,z,4.55,.16,1.52)
 for(let h=-2;h<=2;h++)B(g,'#dc995b',x,y,z+h*.38,1.48,.11,.33)
 for(let side of [-1,1]){B(g,red,x+side*.72,y+.32,z,.076,.08,1.9)
 for(let h of [-.8,0,.8])C(g,wood,x+side*.72,y+.15,z+h,.1,.42,.1)}
}
let end=loc(len);if(!home){for(let i of [-1,1])C(g,red,end.x+i*1.32,end.y+1,end.z-.91,.25,2.56,.25)
 sign(g,'公民嘉年華',end.x,end.y+2.45,end.z-.91,3.63,.83,navy,yellow)
 }boat=group(city,18,-.53,4);B(boat,cream,0,.43,0,2.8,1.24,1.34);B(boat,mint,0,.26,0,3.1,.28,1.4);B(boat,navy,0,.74,0,2.84,.31,1.39)
 batch(g);batch(detail)
 actors=players.map((p,i)=>{let m=student(city,p.k,p.f,p.n);m.scale.setScalar(home?1.27:.769);m.position.copy(home?new V(-13.95+i*1.86,.618,1.47):seat(p));return m})
 dice=group(city);B(dice,cream,0,0,0,1.3,1.3,1.3)
 for(let [i,rx,ry] of [[1,-1,0],[6,1,0],[2,0,0],[5,0,2],[3,0,1],[4,0,-1]]){let f=group(dice);f.rotation.set(rx*Math.PI/2,ry*Math.PI/2,0);for(let [x,y] of [[[0,0]], [[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]],[-1,1].flatMap(x=>[-1,0,1].map(y=>[x,y]))][i-1])S(f,i===1?red:navy,x*.36,y*.36,.655,.24,.24,.04)}
 city.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.receiveShadow=!low;o.castShadow=!low}});dice.visible=false;focus.set(-11.05,1.92,1.47);goal.copy(focus);distance=home?19:14
}
function seat(p){let v=tiles[p.pos+':'+(p.path[p.pos]||0)]||loc(p.pos);return v.clone().add(new V(p.n%2?.62:-.62,.14,p.n>1?.53:-.52))}
function centre(p){goal.copy(seat(p));goal.y+=.6}
function fit(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();gpu.setPixelRatio(Math.min(devicePixelRatio,low?1:1.65));gpu.setSize(innerWidth,innerHeight)}
onresize=fit;fit()
let hold=null
canvas.onpointerdown=e=>{if(!showcase){hold=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}}
canvas.onpointermove=e=>{if(hold){spin-=(e.clientX-hold[0])*.009;tilt=Math.max(.19,Math.min(1.54,tilt+(e.clientY-hold[1])*.008));hold=[e.clientX,e.clientY]}}
canvas.onpointerup=canvas.onpointercancel=()=>hold=null
canvas.onwheel=e=>{zoom=Math.min(2,Math.max(.42,zoom+Math.sign(e.deltaY)*.11))}
let startAt=performance.now(),anim=null
function frame(now){
 let t=quiet?1:now/1000
 let isHome=showcase,ratio=camera.aspect
 if(actors.length){
 detail.visible=!low;wheel.rotation.z=t*.17;tram.position.x=-5.2+2*Math.sin(t*.38);boat.position.z=4+Math.sin(t*.25)*6
 if(!low)trees.forEach((m,i)=>m.rotation.z=.052*Math.sin(t+i))
 let open=isHome&&!quiet?Math.max(0,1-(now-startAt)/2900):0
 let target=overview?new V(0,.5,-(Object.keys(tiles).length>70?24:11)):goal
 focus.lerp(target,quiet?1:.13)
 let d=overview?Math.max(35/ratio,tiles['100:0']?56:30)*1.65:isHome?Math.max(12.45,14.2/ratio)+open*open*18:Math.max(18,18/ratio)*zoom
 distance+=(d-distance)*(quiet?1:.14)
 let a=isHome?-.075:spin,b=overview?1.42:isHome?.19+.48*open:tilt
 camera.position.set(focus.x+distance*Math.cos(b)*Math.sin(a),focus.y+distance*Math.sin(b),focus.z+distance*Math.cos(b)*Math.cos(a));camera.lookAt(focus)
 actors.forEach((m,i)=>{m.pose(t+i*.18,m.action);if(isHome)m.rotation.y=.12*Math.sin(t+i)-.15})
 if(anim)anim(now)
 gpu.render(world,camera)
 }
 frames++;if(now-lastFrame>1000){fps=Math.round(frames*1000/(now-lastFrame));frames=0;lastFrame=now}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
