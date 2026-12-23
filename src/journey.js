function journeyStats(){
 const stats=['Series','Movie','Special'].map((t,i)=>rows.filter(r=>r.type===t&&state.seen.includes(r.id)).length+' / '+rows.filter(r=>r.type===t).length+' '+['seasons','movies','specials'][i])
 $('#stats').textContent=[(100*progressCount(state)/total).toFixed(1)+'%',...stats,'≈ '+time(progressCount(state))+' watched'].join(' · ')
 estimate()
}
function estimate(){
 const scope=$('#scope').value,n=Number($('#pace').value),valid=Number.isInteger(n)&&n>=1&&n<=100
 const list=scope==='all'?series:[series[+scope-1]]
 const count=list.reduce((a,r)=>a+eligible(r,state.filter).filter(i=>!state.episodes[r.id].includes(i)).length,0)
 $('#estimate').textContent=valid?count.toLocaleString()+' episodes left · '+time(count)+' · '+Math.ceil(count/n)+' viewing days':'Choose a whole number from 1 to 100.'
 $('#apply').href=scope==='all'?base+'/series/':list[0].path
 if(valid)try{localStorage.setItem('pokePlanner',JSON.stringify({scope,pace:n}))}catch{}
}
try{
 const plan=JSON.parse(localStorage.getItem('pokePlanner'))
 if(series[+plan.scope-1])$('#scope').value=plan.scope
 if(Number.isInteger(plan.pace)&&plan.pace>0&&plan.pace<=100)$('#pace').value=plan.pace
}catch{}
$('#scope').onchange=$('#pace').oninput=estimate
$('#export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()})],{type:'application/json'}))
 a.download='pokewatch-'+new Date().toISOString().slice(0,10)+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
$('#import').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  if(f.size>100000)throw Error('The file is too large.')
  const v=validate(JSON.parse(await f.text()))
  ask('Restore backup?',`This replaces your ${syncRevision==null?'local':'local and synced'} history with ${progressCount(v)} watched episodes and ${v.seen.filter(id=>!byId(id).eps).length} movie/special entries.`,()=>replace(v),'Restore')
 }catch{warn('Invalid or incomplete PokéWatch file. Your progress was kept.')}
}
function replace(v){
 try{localStorage.setItem(key+'.recovery',JSON.stringify(state))}catch{warn('Could not save a recovery copy. No changes were made.');return}
 state=v;commit();recovery();toast('Progress updated.')
}
function recovery(){
 try{
 if(localStorage.getItem(key+'.recovery')&&!$('#recover')){
  const b=document.createElement('button');b.className='btn';b.id='recover';b.textContent='Restore previous history'
  b.onclick=()=>ask('Restore previous history?','Your current history will become the recovery copy.',()=>replace(validate(JSON.parse(localStorage.getItem(key+'.recovery')))))
  $('#backup .row').append(b)
 }
 }catch{}
}
recovery()
$('#reset').onclick=()=>ask('Reset progress?',`This clears watched episodes, movies and specials ${syncRevision==null?'on this device':'on this device and your synced account'}. A recovery copy stays in this browser.`,()=>replace({...empty(),filter:state.filter,showMovies:state.showMovies}),'Reset progress')
