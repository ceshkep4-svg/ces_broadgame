const sheetNames=['知識題庫','機會卡','挑戰卡','對決卡'],columns=['難度,題型,題目,選項 A,選項 B,選項 C,選項 D,答案,解說','事件,效果,數值,學習提點','類型,指示,秒數,指定次數,成功準則,替代活動','玩法,指示,秒數,判定準則'].map(x=>('編號,學段,年級或主題,單元或課題,'+x+',啟用').split(','))
const xmlns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rels='http://schemas.openxmlformats.org/officeDocument/2006/relationships',abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',xml=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const allowed={'學段':'初中,高中','年級或主題':'中一,中二,中三,主題一,主題二,主題三','單元或課題':unitsInfo.map(v=>v[2]).join(','),'啟用':'是,否','難度':'基礎,進階','題型':'四選一,是非','答案':'A,B,C,D','類型':'口述,演繹,合作,體能','效果':'前進,後退,抽道具,加擲,減速','玩法':'快問快答,記憶翻牌'}
async function workbook(data,format='blob'){
 let zip=new JSZip(),put=(n,t)=>zip.file(n,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+t),ns='http://schemas.openxmlformats.org/package/2006/relationships'
 let paths=['workbook','styles',...data.map((a,i)=>'worksheets/sheet'+(i+1))]
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+paths.map((p,i)=>'<Override PartName="/xl/'+p+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+['sheet.main','styles','worksheet'][Math.min(i,2)]+'+xml"/>').join('')+'</Types>')
 put('_rels/.rels','<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rels+'/officeDocument" Target="xl/workbook.xml"/></Relationships>')
 put('xl/workbook.xml','<workbook xmlns="'+xmlns+'" xmlns:r="'+rels+'"><sheets>'+data.map((_,i)=>'<sheet name="'+sheetNames[i]+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>')
 put('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+ns+'">'+paths.slice(1).map((p,i)=>'<Relationship Id="rId'+i+'" Type="'+rels+'/'+(i?'worksheet':'styles')+'" Target="'+p+'.xml"/>').join('')+'</Relationships>')
 put('xl/styles.xml','<styleSheet xmlns="'+xmlns+'"><fonts count="2"><font><sz val="11"/><name val="Microsoft JhengHei"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Microsoft JhengHei"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF146D70"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
 data.forEach((list,i)=>{
 let cols=columns[i],valid=cols.map((c,j)=>allowed[c]?'<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="'+abc[j]+'2:'+abc[j]+'5000"><formula1>&quot;'+allowed[c]+'&quot;</formula1></dataValidation>':'').filter(Boolean)
 put('xl/worksheets/sheet'+(i+1)+'.xml','<worksheet xmlns="'+xmlns+'"><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="1" topLeftCell="B2" state="frozen"/></sheetView></sheetViews><cols>'+cols.map((v,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+(/題目|解說|指示|事件|提點|準則|替代/.test(v)?48:j===3?36:v.startsWith('選項')?23:16)+'" style="1" customWidth="1"/>').join('')+'</cols><sheetData>'+[cols,...list].map((row,n)=>'<row r="'+(n+1)+'" ht="'+(n?51:28)+'" customHeight="1">'+row.map((v,j)=>'<c r="'+abc[j]+(n+1)+'" t="inlineStr" s="'+(n?1:2)+'"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData><autoFilter ref="A1:'+abc[cols.length-1]+Math.max(2,list.length+1)+'"/><dataValidations count="'+valid.length+'">'+valid.join('')+'</dataValidations></worksheet>')
 })
 return zip.generateAsync({type:format,compression:'DEFLATE'})
}
function validate(row,i){
 let errors=[],bad=(j,t)=>errors.push(columns[i][j]+'　'+t)
 columns[i].forEach((k,j)=>{if(!row[j]&&!(i===0&&row[5]==='是非'&&[9,10].includes(j))&&!(i===1&&j===6&&!['前進','後退'].includes(row[5]))&&!(i===2&&j===7&&row[4]!=='體能'))bad(j,'必填')
 else if(allowed[k]&&!allowed[k].split(',').includes(row[j]))bad(j,'不支援此值')})
 if(!unitsInfo.some(v=>v.slice(0,3).every((k,j)=>row[j+1]===k)))bad(3,'與學段或年級不符')
 if(i===0){
 let tf=row[5]==='是非',options=row.slice(7,tf?9:11)
 if(tf&&(row.slice(7,11).join('|')!=='是|非||'))bad(7,'是非題限「是」「非」，其餘留空')
 if(new Set(options).size!==options.length)bad(7,'選項不可相同')
 if(tf&&!['A','B'].includes(row[11]))bad(11,'超出範圍')
 }
 if(i===1&&['前進','後退'].includes(row[5])&&!/^[1-4]$/.test(row[6]))bad(6,'限 1 至 4')
 if(i>1&&(!Number.isInteger(+row[6])||+row[6]<=0))bad(6,'須為正整數')
 if(i===2&&(!Number.isInteger(+row[7])||+row[7]<0||row[4]==='體能'&&(!row[5].includes('{次數}')||+row[7]<1)))bad(7,'請核對次數和 {次數}')
 return errors
}
async function parseBook(bytes){
 let z=await JSZip.loadAsync(bytes),out=[[],[],[],[]],seen=new Set(),errors=[],count=0
 async function doc(path){
 let f=z.file(path);if(!f||f._data.uncompressedSize>12000000)throw Error('找不到工作表或檔案過大')
 let str=await f.async('string');if(/<!DOCTYPE|<!ENTITY/i.test(str))throw Error('不支援外部參照')
 let d=new DOMParser().parseFromString(str,'application/xml');if(d.querySelector('parsererror'))throw Error('工作表格式錯誤');return d}
 let book=await doc('xl/workbook.xml'),links=await doc('xl/_rels/workbook.xml.rels'),strings=z.file('xl/sharedStrings.xml')?[...(await doc('xl/sharedStrings.xml')).querySelectorAll('si')].map(n=>n.textContent):[]
 for(let sheet of book.querySelectorAll('sheet')){
 let name=sheet.getAttribute('name'),i=sheetNames.indexOf(name);if(i<0)continue;count++
 let ref=[...links.querySelectorAll('Relationship')].find(v=>v.getAttribute('Id')===sheet.getAttributeNS(rels,'id'))
 let path=ref?.getAttribute('Target')||'';if(!/^([/]xl[/])?worksheets[/][\w.-]+\.xml$/.test(path))throw Error('無法讀取 '+name)
 let d=await doc(path.startsWith('/')?path.slice(1):'xl/'+path),header=false
 for(let el of d.querySelectorAll('sheetData row')){
 let n=+el.getAttribute('r'),prefix=name+' 第 '+n+' 行　',row=columns[i].map(()=>'')
 for(let cell of el.querySelectorAll('c')){
 let col=cell.getAttribute('r').replace(/\d/g,''),j=abc.indexOf(col)
 if(cell.querySelector('f'))errors.push(prefix+col+' 欄不接受公式')
 if(j<0||j>=row.length||col.length!==1)continue
 let v=cell.querySelector('v')?.textContent||'',t=cell.getAttribute('t')
 row[j]=(t==='s'?strings[+v]||'':t==='inlineStr'?cell.querySelector('is')?.textContent||'':v).trim()
 }
 if(n===1){header=true;columns[i].forEach((v,j)=>{if(row[j]!==v)errors.push(prefix+abc[j]+' 欄應為「'+v+'」')});continue}
 if(!row.some(Boolean))continue
 if(seen.has(row[0]))errors.push(prefix+'編號重複 '+row[0]);seen.add(row[0])
 errors.push(...validate(row,i).map(v=>prefix+v));out[i].push(row)
 }
 if(!header)errors.push(name+' 第 1 行欠欄名')
 }
 if(!count||!seen.size)errors.push('沒有可匯入的題目或卡牌。請使用範本。')
 return {out,errors}
}
async function downloadBook(data,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(await workbook(data));a.download=name+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function teacher(){
 clear();screenBox.onchange=null;let old=read('custom',[[],[],[],[]])
 panel('教師專區','<p>自訂題庫共 '+old.flat().length+' 筆。可只填「知識題庫」。請用文字格式，不接受公式。</p><div class="row">'+button('空白範本',()=>downloadBook([[],[],[],[]],'公民大冒險範本'))+button('內置題庫',()=>downloadBook(built,'內置題庫'))+button('自訂備份',()=>downloadBook(old,'自訂備份'))+'</div><p>初中填單元編號，高中填課題全名。</p><select id="replace">'+opts(['按編號新增或更新','取代全部自訂題庫'])+'</select> <input type="file" accept=".xlsx" id="import"><div id="validation" class="pill">選取 Excel 檔案預覽，確認後才匯入。</div>',button('首頁',home)+button('還原上一版本',()=>{let v=read('backup',null);if(!v)return toast('尚無備份');if(confirm('確定還原上一版本？')){write('backup',old);write('custom',v);teacher()}})+button('開始設定',setup,'hot'))
 async function check(){
 let f=$('import').files[0],v=$('validation'),replace=$('replace').selectedIndex;if(!f)return
 v.textContent='正在驗證…'
 try{
 if(f.size>5000000)throw Error('請使用 5 MB 以下的題庫。')
 let {out,errors}=await parseBook(await f.arrayBuffer())
 if(errors.length){v.innerHTML=errors.slice(0,80).map(E).join('<br>');return}
 let next=old.map((a,i)=>replace?out[i]:[...new Map([...a,...out[i]].map(r=>[r[0],r])).values()])
 let removed=0,added=0,updated=0
 old.forEach((a,i)=>{let ids=new Map(a.map(r=>[r[0],r]));for(let row of next[i])if(!ids.has(row[0]))added++;else if(JSON.stringify(ids.get(row[0]))!==JSON.stringify(row))updated++
 removed+=a.filter(x=>!next[i].some(y=>y[0]===x[0])).length})
 let q=out[0].find(x=>x[5]==='四選一')||out[0][0],c=out[2].find(x=>x[4]==='體能')
 v.innerHTML='新增 '+added+'　更新 '+updated+'　刪除 '+removed+(q?'<p>'+E(q[6])+'</p>'+[false,true].map(cut=>'<p>'+(cut?'學習型':'一般')+'　'+choicesFor(q,cut).map(x=>E(q[7+abc.indexOf(x)])).join(' ／ ')+'</p>').join(''):'')+(c?'<p>體能型　'+E(c[5]).replaceAll('{次數}',half({k:2},+c[7]))+'</p>':'')+button('確認匯入',()=>{if(write('backup',old)&&write('custom',next)){teacher();toast('已更新自訂題庫')}},'teal')
 }catch(e){v.textContent='未能匯入。'+e.message}}
 $('import').onchange=check;$('replace').onchange=check
}
if(typeof module!=='undefined')module.exports={workbook,validate,parseBook}
