const origin='SITE_ORIGIN'
const menu={'/':'Watch order','/series/':'Series','/movies/':'Movies','/specials/':'Specials','/journey/':'My Journey','/guide/':'Guide & sources'}
const routes=new Map(Object.keys(menu).map(p=>[p,{}]))
for(const r of rows){
 routes.set(r.path,{r})
 r.eps?.forEach((_,i)=>routes.set(episodePath(r,i),{r,i}))
}
const paths={search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',chart:'M12 3a9 9 0 1 0 9 9h-9z M15 2v7h7a9 9 0 0 0-7-7Z',play:'M6 4L20 12 6 20Z',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',check:'M5 12l5 5 9-10'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const bar=(id,n)=>`<progress data-bar="${id}" max="${n}" value="0" aria-label="Watch progress"></progress>`
const opts=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')
const mode=()=>`<label>Episode guide<select data-mode>${opts(labels)}</select></label>`
const movieToggle=()=>`<label class="switch"><input type="checkbox" data-movies checked>Include movie breaks</label>`
const mark=(r,i)=>`<button class="mark" data-mark="${r.id}" ${i==null?'':'data-ep="'+i+'"'} aria-pressed="false"><span class="tick">${icon('check')}</span><span>Mark watched</span></button>`
const pic=(r,big=false)=>`<img class="land" width="500" height="328" alt="${land[r.art]}" decoding="async" loading="${big?'eager':'lazy'}" src="/art/land-${r.art}.webp" srcset="/art/thumb-${r.art}.webp 280w, /art/land-${r.art}.webp 500w" sizes="${big?'(max-width:700px) 95vw, 440px':'(max-width:700px) 95px, 168px'}">`
const placement=m=>m.after?`<a class="place" href="${series[m.s-1].path}#ep-${m.after}">Suggested after ${code(m.s,m.after)}</a>`:''
function card(r,num){
 return `<article class="entry" data-id="${r.id}"><span class="node">${pad(num)}</span><div class="card">${pic(r)}<div class="info"><div class="meta"><b class="${r.type}">${serial(r)}</b> · ${r.region} · ${r.year}</div><h3><a href="${r.path}">${esc(r.title)}</a></h3>${r.eps?`<div class="meter">${bar(r.id,r.eps.length)}<span data-count="${r.id}">${r.eps.length} episodes</span></div>`:placement(r)||'<small>Standalone</small>'}</div>${r.eps?`<a class="btn quiet" href="${r.path}" aria-label="Episodes of ${esc(r.title)}">Episodes</a>`:mark(r)}</div></article>`
}
const crumbs=(p,r)=>`<nav class="crumb" aria-label="Breadcrumb"><a href="/">Watch order</a>${p==='/'?'':' / <a href="'+p+'">'+menu[p]+'</a>'}${r?' / <a href="'+r.path+'">'+esc(r.title)+'</a>':''}</nav>`
function catalogue(path){
 const root=path==='/',items=rows.filter(r=>root||r.path.startsWith(path)).sort((a,b)=>storyKey(a)-storyKey(b))
 const top=root?`<section class="hero"><img fetchpriority="high" alt="A traveler and a white fox look out over a coastal town" width="1983" height="793" src="/art/trail-1400.webp" srcset="/art/trail-800.webp 800w, /art/trail-1400.webp 1400w, /art/trail-1983.webp 1983w" sizes="100vw"><div class="wrap"><div class="kicker">${icon('map')} Unofficial anime guide</div><h1>Pokémon<br><em>Watch Order</em></h1><p>Follow Ash from Indigo League or start fresh with Horizons. Track episodes and see when to watch each movie.</p><div class="row"><a class="btn gold" id="resume" href="${series[0].path}">${icon('play')}<span>Start watching</span></a><a class="btn glass" href="#timeline">Explore timeline</a></div></div></section>`:`<div class="wrap">${crumbs('/')}<h1>${path==='/series/'?'Pokémon seasons in order':path==='/movies/'?'Pokémon movie watch order':'Pokémon specials'}</h1></div>`
 return top+`<nav class="wrap quick" aria-label="Viewing shortcuts"><a href="#directory">Full list</a><a href="/beginners/">Start here</a><a href="/filler-list/">Filler list</a><a href="/essential-episodes/">Essential episodes</a><a href="/watch-time-calculator/">Watch time</a><a href="/release-order/">Release order</a></nav><div class="wrap layout" id="timeline"><section><div class="line"><h2>${root?'Watch timeline':path==='/series/'?'Seasons':path==='/movies/'?'Feature films':'Selected specials'}</h2><span id="resultCount" role="status">${items.length} titles</span></div>
 <div class="controls"><select id="region" aria-label="Region"><option value="">All regions</option>${[...new Set(items.map(r=>r.region))].map(t=>'<option>'+t+'</option>').join('')}</select><select id="status" aria-label="Watch status">${opts({all:'All statuses',open:'Unwatched',partial:'In progress',done:'Watched'})}</select><select id="order" aria-label="Sort titles">${opts({story:'Story order',date:'U.S. release'})}</select></div>
 <div id="cards">${items.slice(0,8).map((r,i)=>card(r,i+1)).join('')}</div><nav id="pager" class="row" aria-label="Title pages"></nav><noscript>Use the full list below to browse all titles. Tracking requires JavaScript.</noscript></section>
 <aside><section class="panel"><div class="line"><h2>Your journey</h2>${icon('chart')}</div><div class="metric"><strong data-total>0</strong> / ${total.toLocaleString('en-US')} episodes</div>${bar(0,total)}<a class="place" href="/journey/">View progress & planner</a></section>
 <section class="panel"><h2>Watch preferences</h2>${mode()}${movieToggle()}<a href="/guide/" class="place">How the guide works</a></section><div id="queue"></div></aside></div>`
}
function detail(r,i){
 const episode=i!=null,s=r.season,parent=s?'/series/':r.type==='Movie'?'/movies/':'/specials/'
 const date=s?dates[s-1][i??0]:r.date
 const title=episode?r.eps[i]:r.title
 const heading=`${crumbs(parent,episode?r:null)}<section class="feature"><div><div class="kicker">${episode?code(s,i+1):serial(r)} · ${r.region}</div><h1>${esc(title)}</h1><p>${episode?esc(r.title)+' · <a href="/guide/">'+labels[r.grades[i]]+' (fan guide)</a>':esc(r.desc)}</p><div class="meta">${date?(s&&!episode?'First episode · ':'U.S. release · ')+formatDate(date):r.year}${s&&!episode?' · '+r.eps.length+' episodes':''}</div>${s&&!episode?`<div class="meter">${bar(r.id,r.eps.length)}<span data-count="${r.id}"></span></div>`:mark(r,i)}</div>${pic(r,true)}</section>`
 let body=''
 if(s&&!episode){
 body=`<section class="season"><div class="line"><h2>Episodes</h2><span id="shown" role="status"></span></div><div class="controls">${mode()}<label>Order<select id="epOrder">${opts({story:'Story order',date:'U.S. release'})}</select></label>${movieToggle()}<a href="/guide/">Label guide</a></div>
 <div class="actions row"><button id="next" class="btn gold">Next episode</button><button class="btn" id="bulk">Mark all watched</button><button class="btn" id="undo" disabled>Undo</button></div>
 <div id="episodes">${r.eps.map((t,j)=>`<div class="episode" id="ep-${j+1}" data-index="${j}"><label><input type="checkbox" aria-label="Watched episode ${j+1}"><span>E${pad(j+1)}</span></label><div><a href="${episodePath(r,j)}">${esc(t)}</a><small data-iso="${dates[s-1][j]}">${formatDate(dates[s-1][j])}</small></div><span class="grade ${r.grades[j]}">${labels[r.grades[j]]}</span><button class="through" aria-label="Mark through episode ${j+1}">Watch through here</button></div>`).join('')}</div>
 <div class="line bottom">${[series[s-2],series[s]].filter(Boolean).map(n=>`<a href="${n.path}">Season ${pad(n.season)} · ${esc(n.title)}</a>`).join('')}</div></section>`
 }else if(episode){
 const prev=i?[r,i-1]:s>1?[series[s-2],series[s-2].eps.length-1]:null,next=i+1<r.eps.length?[r,i+1]:series[s]?[series[s],0]:null
 body=`<div class="line bottom"><a class="btn" href="${r.path}#ep-${i+1}">Season checklist</a>${prev?`<a href="${episodePath(...prev)}">Previous episode</a>`:''}${next?`<a class="btn gold" id="nextLink" href="${episodePath(...next)}">Next episode</a>`:''}</div><div id="filteredNext"></div><div id="breaks">${r.breaks.filter(m=>m.after===i+1).map(m=>card(m,films.indexOf(m)+1)).join('')}</div>`
 }else{
 const group=rows.filter(t=>t.type===r.type),index=group.indexOf(r)
 body=`<section class="panel"><h2>Where it fits</h2>${r.after?`<p>${placement(r)} in ${esc(series[r.s-1].title)}. ${r.s===14?'Black and White tell two versions of one story. Choose either.':'This optional break follows the fan viewing guide.'}</p><a class="btn" href="${episodePath(series[r.s-1],r.after)}">Continue with ${code(r.s,r.after+1)}</a>`:`<p>${r.type==='Movie'?'Alternate story or retelling. Watch separately from the main series.':'A companion title tracked as one complete special. No fixed episode break is assigned.'}</p>`}</section><div class="line bottom">${[group[index-1],group[index+1]].filter(Boolean).map(n=>`<a href="${n.path}">${esc(n.title)}</a>`).join('')}</div>`
 }
 return '<div class="wrap detail">'+heading+body+'</div>'
}
function journey(){
 return `<div class="wrap detail">${crumbs('/')}<h1>My Journey</h1><div class="panel"><div class="metric"><strong data-total></strong> / ${total.toLocaleString('en-US')} episodes</div>${bar(0,total)}<p id="stats"></p><div class="row"><a class="btn gold" id="resume" href="${series[0].path}"><span>Get started</span></a><a href="#backup">Backups</a></div></div><div id="queue"></div>
 <section class="panel"><h2>Watch planner</h2><div class="controls">${mode()}<label>Scope<select id="scope"><option value="all">Entire anime</option>${series.map(r=>`<option value="${r.season}">${pad(r.season)} · ${esc(r.title)}</option>`).join('')}</select></label><label>Episodes per day<input type="number" min="1" max="100" value="3" id="pace"></label></div><p role="status" id="estimate"></p><small>Estimates use 22 minutes per episode. Movies and specials are separate. Guide changes also update your watch list.</small>${movieToggle()}<a class="btn" id="apply" href="/series/">Open watch list</a></section>
 <section id="backup" class="panel"><h2>Backups</h2><p id="syncStatus">Progress stays in this browser. Export a file before switching devices or clearing your browser. Importing replaces the current history.</p><div class="row"><button id="export" class="btn">Export backup</button><button id="import" class="btn">Import backup</button><input hidden type="file" id="file" accept=".json,application/json"><button id="reset" class="danger">Reset progress</button></div></section>
 <h2>Season progress</h2><div class="tiles">${series.map(r=>`<a class="panel" href="${r.path}"><small>Season ${pad(r.season)}</small>${esc(r.title)}${bar(r.id,r.eps.length)}<small data-count="${r.id}"></small></a>`).join('')}</div></div>`
}
