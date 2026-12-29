const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const current=byId(Number(document.body.dataset.current)),number=Number(document.body.dataset.number),path=location.pathname.slice(base.length).replace(/index[.]html$/,'').replace(/([^/])$/,'$1/')
const key='pokewatch.v6',syncKey='pokewatch.sync.v6'
let state=empty(),locked=false,undo=[],timer,syncRevision=null,syncBusy=false,dirty=false,conflict=false
function warn(t){$('#alert').hidden=!t;$('#alert').textContent=t}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3500)}
function ask(title,message,action,label='Confirm'){
 $('#ask').textContent=title;$('#message').textContent=message;$('#yes').textContent=label
 $('#yes').onclick=()=>{$('#confirm').close();action()}
 $('#confirm').showModal()
}
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function read(){
 try{
  const get=(k,f)=>JSON.parse(localStorage.getItem(k)??JSON.stringify(f))
  const saved=get(key,null)
  state=saved?validate(saved):validate({...empty(),episodes:get('pokeEpisodes',{}),seen:get('pokeSeen',[]),last:Number(localStorage.getItem('pokeLast')),filter:localStorage.getItem('pokeGuide')||'A'},true)
 }catch{locked=true;warn('Saved data could not be read. Changes are temporary. Export a backup before leaving.')}
}
read()
function persist(){
 try{
  if(locked)throw Error()
  localStorage.setItem(key,JSON.stringify(state))
  return true
 }catch{warn('This browser cannot save changes. Export a backup in My Journey before leaving.');return false}
}
function commit(){
 const oldSeen=state.seen
 state.seen=rows.filter(r=>r.eps?state.episodes[r.id].length===r.eps.length:state.seen.includes(r.id)).map(r=>r.id)
 if(series.some(r=>!oldSeen.includes(r.id)&&state.seen.includes(r.id)))metric("Season completed")
 dirty=syncRevision!=null
 const ok=persist();paint()
 
}
function toggleTitle(r,i){
 if(r.eps){
  const a=state.episodes[r.id];if(!a.includes(i))metric('Episode marked');state.episodes[r.id]=a.includes(i)?a.filter(j=>j!==i):[...a,i];state.last=r.id
 }else state.seen=state.seen.includes(r.id)?state.seen.filter(id=>id!==r.id):[...state.seen,r.id]
 commit()
}
function updateMarks(){
 for(const b of all('[data-mark]')){
  const id=+b.dataset.mark,r=byId(id),done=r.eps?state.episodes[id].includes(+b.dataset.ep):state.seen.includes(id)
  b.setAttribute('aria-pressed',done);b.lastElementChild.textContent=done?'Watched':'Mark watched'
  b.setAttribute('aria-label',(done?'Mark unwatched · ':'Mark watched · ')+(r.eps?$('h1').textContent:r.title))
 }
 const totalSeen=progressCount(state)
 for(const b of all('[data-bar]'))b.value=+b.dataset.bar?state.episodes[b.dataset.bar].length:totalSeen
 all('[data-count]').forEach(b=>{const r=byId(+b.dataset.count);b.textContent=state.episodes[r.id].length+' / '+r.eps.length+' watched · '+Math.floor(100*state.episodes[r.id].length/r.eps.length)+'%'})
 all('[data-total]').forEach(b=>b.textContent=totalSeen.toLocaleString())
}
function paint(){
 all('[data-mode]').forEach(el=>el.value=state.filter)
 all('[data-movies]').forEach(el=>el.checked=state.showMovies)
 const next=resume(state),link=$('#resume')
 if(link){
  link.href=next?next[0].path+'#ep-'+(next[1]+1):base+'/journey/#backup'
  link.querySelector('span').textContent=next?(progressCount(state)?'Continue · '+code(next[0].season,next[1]+1):'Start watching'):'View progress'
 }
 if($('#queue')){
  const q=films.filter(m=>ready(state,m))
  $('#queue').innerHTML=q.length?'<section class="panel"><h2>Movie breaks</h2>'+q.map(m=>`<a class="place" href="${m.path}">${esc(m.title)}</a>`).join('')+'</section>':''
 }
 if($('#cards'))listTitles()
 if($('#episodes'))paintSeason()
 if($('#breaks')){
  $('#breaks').hidden=!state.showMovies
  if(state.filter!=='A'){
   let target
   for(const r of series.slice(current.season-1)){
    const i=eligible(r,state.filter).find(i=>r!==current||i>=number)
    if(i!=null){target=[r,i];break}
   }
   $('#filteredNext').replaceChildren();if(target)$('#filteredNext').innerHTML='<a class="place" href="'+target[0].path+'#ep-'+(target[1]+1)+'">Next in '+labels[state.filter]+' · '+code(target[0].season,target[1]+1)+'</a>'
  }else $('#filteredNext').replaceChildren()
 }
 if($('#stats'))journeyStats()
 updateMarks()
}
all('[data-mode]').forEach(b=>b.onchange=()=>{state.filter=b.value;commit();metric('Viewing filter changed')})
all('[data-movies]').forEach(b=>b.onchange=()=>{state.showMovies=b.checked;commit()})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-mark]')
 if(!b)return
 const focus=b.dataset.mark
 toggleTitle(byId(+focus),Number(b.dataset.ep))
 if(!b.isConnected)($('[data-mark="'+focus+'"]')||$('#status'))?.focus({preventScroll:true})
})
function listTitles(){
 const status=$('#status').value,region=$('#region').value,order=$('#order').value
 const group=rows.filter(r=>(path==='/'||r.path.startsWith(base+path))&&(!region||r.region===region)&&
 (status==='all'||(status==='partial'?r.eps&&state.episodes[r.id].length&&!state.seen.includes(r.id):state.seen.includes(r.id)===(status==='done')))&&
 (state.showMovies||!r.after||path!=='/'))
 const keyFor=storyKey
 const debut=r=>r.date||r.debut||r.year+'-01-01'
 group.sort((a,b)=>order==='date'?debut(a).localeCompare(debut(b))||keyFor(a)-keyFor(b):keyFor(a)-keyFor(b))
 const pages=Math.ceil(group.length/8),p=Math.min(pages,Math.max(1,parseInt(new URLSearchParams(location.search).get('page'))||1))||1
 $('#resultCount').textContent=group.length+' title'+(group.length===1?'':'s')
 const batch=group.slice((p-1)*8,p*8),signature=batch.map(r=>r.id).join(',')+':'+p
 const deck=$('#cards')
 if(deck.dataset.keys!==signature){
  const current=all('#cards .entry').map(el=>el.dataset.id).join(',')+':1'
  if(deck.dataset.keys||!batch.length||current!==signature)deck.innerHTML=batch.map((r,i)=>card(r,(p-1)*8+i+1)).join('')||'<p>No titles match these filters.</p><button class="btn" id="clear">Clear filters</button>'
  deck.dataset.keys=signature
 }
 if($('#clear'))$('#clear').onclick=()=>{for(const s of all('#timeline select:not([data-mode])'))s.selectedIndex=0;changePage(1)}
 $('#pager').innerHTML=pages<2?'':`<button class="btn" ${p===1?'disabled':''} data-p="${p-1}">Previous</button><div class="pageNumbers">${Array.from({length:pages},(_,i)=>i+1).map(n=>`<button class="btn" data-p="${n}" aria-label="Page ${n}" ${n===p?'aria-current="page"':''}>${n}</button>`).join('')}</div><button class="btn" ${p===pages?'disabled':''} data-p="${p+1}">Next</button>`
}
function changePage(p,scroll=false){
 const q=new URLSearchParams()
 for(const id of ['region','status','order'])if($('#'+id).selectedIndex)q.set(id,$('#'+id).value)
 if(p>1)q.set('page',p)
 history.pushState(null,'',base+path+(q.size?'?'+q:'')+'#timeline');paint()
 if(scroll){$('#timeline').scrollIntoView();$('#region').focus({preventScroll:true})}
}
function restoreFilters(){
 const q=new URLSearchParams(location.search)
 for(const id of ['region','status','order']){
  const el=$('#'+id);el.value=q.get(id)||'';if(el.selectedIndex<0)el.selectedIndex=0;el.onchange=()=>changePage(1)
 }
}
if($('#cards')){
 restoreFilters()
 $('#pager').onclick=e=>{if(e.target.dataset.p&&!e.target.hasAttribute("aria-current"))changePage(+e.target.dataset.p,true)}
 addEventListener('popstate',()=>{restoreFilters();paint()})
}
function paintSeason(){
 const r=current,ids=eligible(r,state.filter),a=state.episodes[r.id],next=nextEpisode(state,r)
 $('#shown').textContent=ids.filter(i=>a.includes(i)).length+' / '+ids.length+' in this view · '+time(ids.filter(i=>!a.includes(i)).length)+' left'
 $('#next').disabled=next==null;$('#next').textContent=next!=null?'Go to E'+pad(next+1):ids.length?'View complete':'No matches'
 $('#bulk').disabled=!ids.length;$('#bulk').textContent=next==null?'Clear shown':state.filter==='A'?'Mark season watched':'Mark shown watched'
 $('#undo').disabled=!undo.length
 const list=$('#episodes'),sorted=$('#epOrder').value==='date'
 if(list.dataset.sorted!==String(sorted)){
  const els=all('.episode')
  els.sort((a,b)=>sorted?a.querySelector('small').dataset.iso.localeCompare(b.querySelector('small').dataset.iso)||a.dataset.index-b.dataset.index:a.dataset.index-b.dataset.index)
  list.append(...els);list.dataset.sorted=String(sorted)
 }
 all('.episode').forEach(el=>{
  const i=+el.dataset.index;el.hidden=!ids.includes(i);el.querySelector('input').checked=a.includes(i)
  el.classList.toggle('up',next===i);el.classList.toggle('checked',a.includes(i))
  el.querySelector('.through').hidden=sorted
 })
 all('.break').forEach(el=>el.remove())
 if(state.showMovies&&!sorted)for(const m of [...r.breaks].reverse()){
  const el=all('.episode').filter(el=>!el.hidden&&+el.dataset.index<m.after).at(-1)
  if(el)el.insertAdjacentHTML('afterend',`<div class="break"><div><small>Optional film after E${m.after}${m.s===14?' · Choose one':''}</small><a href="${m.path}">${esc(m.title)}</a></div>${mark(m)}</div>`)
 }
 if(!ids.length)list.insertAdjacentHTML('beforeend','<p class="break">No episodes in this category. Choose another guide.</p>')
}
if($('#episodes')){
 const r=current,saveUndo=()=>{undo.push([...state.episodes[r.id]]);if(undo.length>50)undo.shift()}
 all('.episode').forEach(el=>{
  const i=+el.dataset.index
  el.querySelector('input').onchange=()=>{saveUndo();toggleTitle(r,i)}
  el.querySelector('.through').onclick=()=>{saveUndo();state.episodes[r.id]=[...new Set([...state.episodes[r.id],...eligible(r,state.filter).filter(j=>j<=i)])];state.last=r.id;commit();toast('Marked through E'+pad(i+1))}
 })
 $('#epOrder').onchange=()=>{paintSeason();updateMarks()}
 $('#next').onclick=()=>jump(nextEpisode(state,r))
 $('#undo').onclick=()=>{state.episodes[r.id]=undo.pop();commit()}
 $('#bulk').onclick=()=>{
  const ids=eligible(r,state.filter),clear=nextEpisode(state,r)==null
  const act=()=>{saveUndo();const a=state.episodes[r.id];state.episodes[r.id]=clear?a.filter(i=>!ids.includes(i)):[...new Set([...a,...ids])];state.last=r.id;commit()}
  if(clear)ask('Clear these episodes?',ids.length+' episodes will be marked unwatched.',act,'Clear shown');else act()
 }
}
function jump(i){
 const el=$('#ep-'+(i+1));if(!el)return
 if(el.hidden){el.hidden=false;toast('Showing this episode outside your filter.')}
 el.scrollIntoView({block:'center'});el.querySelector('input').focus({preventScroll:true})
}
function legacyRoute(){
 const [k,n,kind,target]=location.hash.slice(1).split('/')
 if(/^ep-\d+$/.test(k)&&$('#episodes'))return jump(+k.slice(3)-1)
 if(path!=='/')return
 const r=series[n-1]
 if(k==='season'&&r){
  const ep=kind==='movie'?byId(+target)?.after:kind==='episode'?Number(target):kind==='next'?nextEpisode(state,r)+1:0
  location.replace(r.path+(ep?'#ep-'+ep:''))
 }
 else if(['series','movies','journey'].includes(k))location.replace((k==='series'?r:k==='movies'?films[n-1]:null)?.path||base+'/'+k+'/')
}
function loadScript(url){
 return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=base+url+'?v=9';el.onload=resolve;el.onerror=reject;document.head.append(el)})
}
$('.find').onclick=async()=>{
 const d=$('#search');d.showModal();$('#query').focus()
 if(!window.searchReady){
  $('#found').textContent='Loading episode index…'
  try{await loadScript('/search.js')}catch{$('#found').textContent='Search could not load. Close and try again.'}
 }else window.searchReady()
}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!$('dialog[open]')&&!e.target.matches('input,select,textarea')){e.preventDefault();$('.find').click()}})
function start(){
 paint();legacyRoute()
 addEventListener('hashchange',legacyRoute)
 
 addEventListener('pageshow',e=>{if(e.persisted){read();undo=[];paint()}})
 addEventListener('storage',e=>{if(e.key===key&&!syncBusy){read();undo=[];paint()}})
}
if($('#stats'))loadScript('/journey.js').then(start).catch(()=>warn('Could not load the planner. Please reload.'))
else start()
function metric(name){
 if(navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl&&typeof window.va==='function'){
  try{window.va('event',{name})}catch{}
 }
}
$('#resume')?.addEventListener('click',()=>metric('Resume selected'))
$('#query').addEventListener('input',()=>metric('Search used'),{once:true})
if(path==='/')metric('Watch order viewed')
