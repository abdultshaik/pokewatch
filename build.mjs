import fs from 'node:fs'
import vm from 'node:vm'
const read=f=>fs.readFileSync('src/'+f,'utf8')+'\n'
const combine=(...names)=>names.map(n=>read(n+'.js')).join(';\n')
const url=new URL(process.env.SITE_URL||'http://localhost:8080/')
const base=url.pathname.replace(/\/$/,'')
const origin=url.origin+base
const verification=process.env.GOOGLE_SITE_VERIFICATION||''
if(verification&&!/^[A-Za-z0-9_=-]+$/.test(verification))throw new Error('Invalid Google verification token')
const full=combine('data','episodes','guide','core','shared','dates','render','page')
const render=read('render.js')
const {seasons,dates,paths}=vm.runInNewContext(full+';({seasons,dates,paths:[...routes.keys()]})')
const minimal='const seasons='+JSON.stringify(seasons.map(s=>s.length))+'.map(n=>Array(n).fill(""));\n'
const client=combine('data','guide','core')+minimal+combine('shared')+'series.forEach((r,i)=>r.debut='+JSON.stringify(dates.map(s=>s.slice().sort()[0]))+'[i]);\n'+render.slice(render.indexOf('const paths='),render.indexOf('const crumbs='))+combine('app')
const files={'app.js':client,'journey.js':read('journey.js'),'search.js':'const episodeNames='+JSON.stringify(seasons)+';\n'+read('search.js'),'style.css':read('style.css')}
const page=vm.runInNewContext(full.replaceAll('SITE_ORIGIN',origin)+';pageFor')
fs.rmSync('dist',{recursive:true,force:true})
for(const p of paths){
 fs.mkdirSync('dist'+p,{recursive:true})
 const html=page(p).replaceAll('href="/','href="'+base+'/').replaceAll('src="/','src="'+base+'/').replaceAll('srcset="/','srcset="'+base+'/').replaceAll(', /art/',', '+base+'/art/')
 fs.writeFileSync('dist'+p+'index.html',p==='/'&&verification?html.replace('</head>',`<meta name="google-site-verification" content="${verification}"></head>`):html)
}
fs.cpSync('src/art','dist/art',{recursive:true})
fs.copyFileSync('src/icon.png','dist/icon.png')
files['app.js']='const base='+JSON.stringify(base)+';\n'+client.replace('const $=','rows.forEach(r=>r.path=base+r.path);const $=').replaceAll('/art/',base+'/art/')
for(const [name,data] of Object.entries(files))fs.writeFileSync('dist/'+name,data)
fs.writeFileSync('dist/.nojekyll','')
fs.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.filter(p=>p!=='/journey/').map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml')
console.log(paths.length,'pages built for',origin)
