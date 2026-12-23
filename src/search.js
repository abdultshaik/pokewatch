(()=>{
 const index=[]
 for(const r of rows){
  index.push({r,type:r.type,title:r.title,url:r.path,meta:serial(r)+' · '+r.region,text:norm(r.title+' '+r.region+' '+serial(r)+' '+r.year+' '+(r.season?'season '+r.season:''))})
  if(r.season)episodeNames[r.season-1].forEach((t,i)=>{
   const id=code(r.season,i+1)
   index.push({r,i,type:'Episode',title:t,url:r.path+'episode-'+pad(i+1)+'-'+slug(t)+'/',meta:id+' · '+r.title,text:norm(id+' '+id.replace(' ','')+' '+t+' '+r.region+' '+r.title+' '+labels[r.grades[i]])})
  })
 }
 function find(limit=15){
  const q=norm($('#query').value).replace(/\bs0*(\d+)\s*e0*(\d+)\b/g,(_,s,e)=>code(+s,+e).toLowerCase()),type=$('#kind').value,watch=$('#watch').value
  const results=index.filter(x=>(type==='all'||x.type===type)&&(watch==='all'||(watch==='done')===(x.i==null?state.seen.includes(x.r.id):state.episodes[x.r.id].includes(x.i)))&&q.split(' ').every(w=>x.text.includes(w)))
  const rank=x=>norm(x.title)===q?0:x.text.startsWith(q)?1:norm(x.title).includes(q)?2:3
  if(q)results.sort((a,b)=>rank(a)-rank(b))
  $('#found').textContent=results.length?results.length+' matches':'No matches. Try another title or filter.'
  $('#results').innerHTML=results.slice(0,limit).map(x=>`<a href="${x.url}"><small>${esc(x.meta)}</small>${esc(x.title)}</a>`).join('')+(results.length>limit?'<button id="more" class="btn">Show more</button>':'')
  if($('#more'))$('#more').onclick=()=>{find(limit+25);all('#results a')[limit]?.focus()}
 }
 $('#query').oninput=$('#kind').onchange=$('#watch').onchange=()=>find()
 $('#query').onkeydown=e=>{if(['Enter','ArrowDown'].includes(e.key)){e.preventDefault();$('#results a')?.[e.key==='Enter'?'click':'focus']()}}
 window.searchReady=find;find()
})()
