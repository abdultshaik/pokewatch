const pad=n=>String(n).padStart(2,'0')
const code=(s,e)=>'S'+pad(s)+' E'+pad(e)
const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const slug=t=>norm(t).replaceAll(' ','-')
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const series=rows.filter(r=>r.type==='Series'),films=rows.filter(r=>r.type==='Movie')
const released='1999-11-10 2000-07-21 2001-04-06 2002-10-11 2003-05-16 2004-06-01 2005-01-22 2006-09-19 2007-03-23 2008-02-24 2009-02-13 2009-11-20 2011-02-05 2011-12-10 2011-12-03 2012-12-08 2013-10-19 2014-11-08 2015-11-05 2016-11-04 2017-11-05 2018-11-24 2020-02-27 2021-10-08'.split(' ')
const regions=['Kanto','Orange Islands','Johto','Hoenn','Sinnoh','Unova','Kalos','Alola','World','Horizons','Alternate','Galar','Hisui','Paldea']
const land=['Red rooftops among green hills','Sailboat off a tropical island','Golden pagoda in autumn','Bridges in a forest canopy','Snowy peaks above a lake','City skyline at sunset','Tower above a flower-lined street','Palms over a sunny beach','Airship above the clouds']
const labels={A:'All episodes',S:'Skip filler',E:'Essential',R:'Recommended',M:'Mixed',F:'Filler'}
const picks={1:[9,19,35,36,39,42,45,48],2:[10,16,18,34,37],3:[1,41],5:[64],9:[47],13:[34],16:[45],19:[48],20:[1],22:[54],23:[1],26:[1]}
const matchesMode=(k,m)=>m==='A'||(m==='S'?k!=='F':m===k)
const episodePath=(r,i)=>r.path+'episode-'+pad(i+1)+'-'+slug(r.eps[i])+'/'
const formatDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const time=n=>Math.floor(n*22/60)+'h '+(n*22%60)+'m'
const byId=id=>rows[id-1]
const serial=r=>r.season?'Season '+pad(r.season):r.type
const total=seasons.flat().length
for(const r of rows){
 const s=series.indexOf(r)
 r.art=[0,1,2,3,4,5,6,7,8,8,8,5,4,7][regions.indexOf(r.region)]
 if(s>=0){
  r.season=s+1;r.eps=seasons[s];r.grades=[...guide[s]].map((g,i)=>picks[s+1]?.includes(i+1)?'R':g)
  r.path='/series/'+pad(s+1)+'-'+slug(r.title)+'/'
  r.breaks=movies.filter(m=>m[1]===s+1).map(m=>byId(m[0]))
 }else{
  r.path=(r.type==='Movie'?'/movies/':'/specials/')+slug(r.title)+'/'
  const placement=movies.find(m=>m[0]===r.id)
  if(placement){r.s=placement[1];r.after=placement[2]}
  r.date=r.type==='Movie'?released[films.indexOf(r)]:['2013-11-15','2016-09-16','2020-01-15','2021-09-09','2022-09-23','2022-05-18','2023-09-06'][r.id-53]
 }
}
const storyKey=r=>r.after?series[r.s-1].id+r.after/100:r.id
const empty=()=>({format:'pokewatch-progress',version:1,episodes:Object.fromEntries(series.map(r=>[r.id,[]])),seen:[],last:0,filter:'A',showMovies:true})
function validate(v,legacy=false){
 if(!v||v.format!=='pokewatch-progress'||v.version!==1||!Array.isArray(v.seen)||!v.episodes||typeof v.episodes!=='object'||Array.isArray(v.episodes))throw Error('Invalid PokéWatch backup.')
 if(v.seen.some(id=>!Number.isInteger(id)||!byId(id))||v.seen.length>rows.length)throw Error('Unrecognized title.')
 const out=empty()
 for(const [id,a] of Object.entries(v.episodes)){
  const r=series.find(r=>String(r.id)===id)
  if(!r||!Array.isArray(a)||a.length>r.eps.length||a.some(i=>!Number.isInteger(i)||i<0||i>=r.eps.length))throw Error('Invalid episode data.')
  out.episodes[id]=[...new Set(a)].sort((a,b)=>a-b)
 }
 if(!legacy&&series.some(r=>!Object.hasOwn(v.episodes,r.id)))throw Error('Incomplete episode backup.')
 for(const r of series){
  if(legacy&&v.seen.includes(r.id))out.episodes[r.id]=r.eps.map((_,i)=>i)
  if(!legacy&&v.seen.includes(r.id)!==(out.episodes[r.id].length===r.eps.length))throw Error('Inconsistent season progress.')
 }
 out.seen=rows.filter(r=>r.eps?out.episodes[r.id].length===r.eps.length:v.seen.includes(r.id)).map(r=>r.id)
 out.last=series.some(r=>r.id===v.last)?v.last:0
 out.filter=Object.hasOwn(labels,v.filter)?v.filter:'A'
 out.showMovies=v.showMovies!==false
 return out
}
function merge(a,b){
 const v=structuredClone(a)
 for(const r of series)v.episodes[r.id]=[...new Set([...a.episodes[r.id],...b.episodes[r.id]])]
 v.seen=[...new Set([...a.seen,...b.seen])];v.last=a.last||b.last
 return validate(v,true)
}
const progressCount=v=>series.reduce((sum,r)=>sum+v.episodes[r.id].length,0)
const eligible=(r,m)=>r.grades.flatMap((g,i)=>matchesMode(g,m)?[i]:[])
function nextEpisode(v,r){
 return eligible(r,v.filter).find(i=>!v.episodes[r.id].includes(i))
}
function resume(v){
 const open=series.filter(r=>nextEpisode(v,r)!=null),last=byId(v.last)
 const r=open.find(r=>r===last&&v.episodes[r.id].length)||open.find(r=>v.episodes[r.id].length)||open.find(r=>last&&r.season>last.season&&v.episodes[last.id].length)||open[0]
 if(r)return [r,nextEpisode(v,r)]
}
function ready(v,m){
 if(!m.after||!v.showMovies||v.seen.includes(m.id)||([28,29].includes(m.id)&&v.seen.some(id=>id===28||id===29)))return false
 const r=series[m.s-1],part=eligible(r,v.filter).filter(i=>i<m.after)
 return part.length>0&&part.every(i=>v.episodes[r.id].includes(i))
}
