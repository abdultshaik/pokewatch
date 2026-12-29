import fs from 'node:fs'
import vm from 'node:vm'
const read=f=>fs.readFileSync('src/'+f,'utf8')+'\n'
const combine=(...names)=>names.map(n=>read(n+'.js')).join(';\n')
const url=new URL(process.env.SITE_URL||'https://pokewatch-zeta.vercel.app/')
if(url.username||url.password||url.search||url.hash||(!['localhost','127.0.0.1'].includes(url.hostname)&&url.protocol!=='https:')||!/^[a-zA-Z0-9._/-]+$/.test(url.pathname))throw Error('Invalid site URL')
const base=url.pathname.replace(/\/$/,'')
const origin=url.origin+base
const verification=process.env.GOOGLE_SITE_VERIFICATION||''
if(verification&&!/^[A-Za-z0-9_=-]+$/.test(verification))throw new Error('Invalid Google verification token')
const full=combine('data','episodes','guide','core','shared','dates','render','guides','page')
const render=read('render.js')
const {seasons,dates,indexable,paths}=vm.runInNewContext(full+';({seasons,dates,indexable,paths:[...routes.keys()]})')
const minimal='const seasons='+JSON.stringify(seasons.map(s=>s.length))+'.map(n=>Array(n).fill(""));\n'
// Descriptions only appear in static HTML. Keep the search index on demand.
const slim=read('data.js').replace(/^(.*?\|.*?\|.*?\|[^|]+\|)[^\n`]+/gm,'$1')
const client=slim+';'+combine('guide','core')+minimal+combine('shared')+'series.forEach((r,i)=>r.debut='+JSON.stringify(dates.map(s=>s.slice().sort()[0]))+'[i]);\n'+render.slice(render.indexOf('const paths='),render.indexOf('const crumbs='))+combine('app')
const files={'calculator.js':read('calculator.js'),'app.js':client,'journey.js':read('journey.js'),'search.js':'const episodeNames='+JSON.stringify(seasons)+';\n'+read('search.js'),'style.css':read('style.css')}
const page=vm.runInNewContext(full.replaceAll('SITE_ORIGIN',origin)+';pageFor')
fs.rmSync('dist',{recursive:true,force:true})
for(const p of paths){
 fs.mkdirSync('dist'+p,{recursive:true})
 const html=page(p).replaceAll('href="/','href="'+base+'/').replaceAll('src="/','src="'+base+'/').replaceAll('srcset="/','srcset="'+base+'/').replaceAll(', /art/',', '+base+'/art/')
 fs.writeFileSync('dist'+p+'index.html',p==='/'&&verification?html.replace('</head>',`<meta name="google-site-verification" content="${verification}"></head>`):html)
}
fs.writeFileSync('dist/404.html',page('/404/').replaceAll('href="/','href="'+base+'/').replaceAll('src="/','src="'+base+'/'))
fs.cpSync('src/art','dist/art',{recursive:true})
fs.copyFileSync('src/icon.png','dist/icon.png')
files['app.js']='const base='+JSON.stringify(base)+';\n'+client.replace('const $=','rows.forEach(r=>r.path=base+r.path);const $=').replaceAll('/art/',base+'/art/')
for(const [name,data] of Object.entries(files))fs.writeFileSync('dist/'+name,data)
fs.writeFileSync('dist/.nojekyll','')
fs.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.filter(indexable).map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml')
console.log(paths.length,'pages built for',origin)

// Fail the deployment before serving a broken checklist or conflicting metadata.
import assert from 'node:assert/strict'
vm.runInNewContext(full+`
assert.equal(routes.size,Object.keys(menu).length+Object.keys(guides).length+rows.length+total)
for(const r of series){
 const ds=dates[r.season-1]
 assert.equal(r.eps.length,r.grades.length)
 assert.equal(r.eps.length,ds.length)
 assert.ok(r.eps.every(t=>t.trim())&&r.grades.every(k=>['E','M','R','F'].includes(k)))
 assert.ok(ds.every(d=>new Date(d).toISOString().slice(0,10)===d))
}
for(const m of films){
 assert.ok(m.title.trim()&&Number.isFinite(Date.parse(m.date)))
 if(m.after)assert.ok(series[m.s-1].eps[m.after-1]&&series[m.s-1].eps[m.after])
}
const sample=validate({...empty(),episodes:{1:[0,1]},last:1},true)
assert.equal(resume(validate(JSON.parse(JSON.stringify(sample))))[1],2)
assert.throws(()=>validate({...sample,episodes:{...sample.episodes,1:[-1]}}))
`,{assert})
for(const [file,source] of Object.entries(files))if(file.endsWith('.js'))new vm.Script(source,{filename:file})
const readOut=file=>fs.readFileSync('dist'+file,'utf8')
const map=[...readOut('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
const expected=paths.filter(indexable).map(p=>origin+p)
assert.deepEqual([...map],[...expected])
assert.ok(readOut('/robots.txt').includes(origin+'/sitemap.xml'))
const titles=new Set(),descriptions=new Set(),graph=new Map(),anchors=new Map(),fragments=[]
for(const p of paths){
 const html=readOut(p+'index.html')
 const field=re=>{const v=html.match(re)?.[1];assert.ok(v,p+' missing '+re);return v}
 const title=field(/<title>(.*?)<\/title>/),desc=field(/name="description" content="([^"]+)"/)
 assert.ok(!titles.has(title)&&!descriptions.has(desc),p+' duplicate metadata')
 titles.add(title);descriptions.add(desc)
 assert.equal(field(/rel="canonical" href="([^"]+)"/),origin+p)
 assert.equal(field(/property="og:url" content="([^"]+)"/),origin+p)
 assert.equal((html.match(/<h1>/g)||[]).length,1,p)
 assert.equal(html.includes('content="noindex"'),!indexable(p),p)
 const schema=JSON.parse(field(/application\/ld\+json">(.+?)<\/script>/))
 assert.equal(schema.url,origin+p)
 assert.ok(schema.name&&schema['@context']==='https://schema.org')
 if(p!=='/')assert.equal(schema.breadcrumb.itemListElement.at(-1).item,origin+p)
 if(indexable(p))assert.ok(field(/<main[^>]*>([\s\S]+?)<\/main>/).replace(/<[^>]+>/g,' ').trim().length>180,p+' thin')
 anchors.set(p,new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])))
 const links=[]
 for(const [,href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)){
  if(href.startsWith('https://'))continue
  const [to,id]=href.split('#'),dest=to?to.slice(base.length):p
  links.push(dest)
  if(id)fragments.push([dest,id])
 }
 graph.set(p,links)
 for(const [tag] of html.matchAll(/<img [^>]+>/g))assert.ok(/alt="[^"]+"/.test(tag)&&tag.includes('width=')&&tag.includes('height='),p)
 for(const [,src] of html.matchAll(/(?:src|href)="(\/[^"?]+)(?:\?[^"]*)?"/g)){
  const file=src.slice(base.length)
  if(!file.startsWith('/_vercel/')&&!file.endsWith('/')&&!file.includes('#'))assert.ok(fs.existsSync('dist'+file),src)
 }
}
for(const [dest,id] of fragments)assert.ok(anchors.get(dest)?.has(id),dest+'#'+id)
const visited=new Set(['/'])
for(const p of visited){
 assert.ok(graph.has(p),'Broken link '+p)
 for(const next of graph.get(p))visited.add(next)
}
assert.equal(visited.size,paths.length)
assert.ok(readOut('/404.html').includes('content="noindex"'))
assert.ok(Buffer.byteLength(files['app.js'])<31000&&Buffer.byteLength(files['style.css'])<18000&&Buffer.byteLength(readOut('/index.html'))<27000)
console.log('Passed metadata, JSON-LD, graph, fragment, asset, content, data and progress checks.',map.length,'sitemap URLs.')
