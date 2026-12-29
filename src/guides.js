const link=(p,t)=>`<a href="${p}">${esc(t)}</a>`
const seasonLink=r=>link(r.path,'S'+pad(r.season)+' · '+r.title)
const count=(group,k)=>group.reduce((v,r)=>v+eligible(r,k).length,0)
const ash=series.slice(0,25),sky=series.slice(25)
const plans={A:'All episodes',S:'Skip filler',E:'Essential only'}
const groups={all:series,ash,horizons:sky}
const guides={
 '/filler-list/':['Pokémon filler list by season','Which Pokémon episodes can you skip? Compare fan picks with mixed episodes, see titles and jump to the full season checklist.',()=>gradeList('F')],
 '/essential-episodes/':['Essential Pokémon episodes','Build a shorter Pokémon watch list. See the essential episode numbers for every season and compare time saved against skipping filler alone.',()=>gradeList('E')],
 '/watch-time-calculator/':['Pokémon watch time calculator','Estimate hours and viewing days for Ash, Horizons or both. Compare all episodes, skip filler and essential only at your own pace.',calculator],
 '/release-order/':['Pokémon release order vs. story order','Compare U.S. season premieres with movie release dates and see where each film fits if you follow the story instead.',releaseOrder],
 '/beginners/':['Where to start watching Pokémon','Choose a first episode, try a short introduction and match streaming titles to the checklist even when season numbers differ.',()=>`
 <p>Start with ${link(episodePath(ash[0],0),'Pokémon – I Choose You!')} for Ash and Pikachu. For a newer adventure with different leads, start with ${link(episodePath(sky[0],0),sky[0].eps[0])}. You can follow Liko and Roy without finishing Ash’s journey.</p>
 <h2>Try five episodes first</h2><p>The first five Indigo League episodes take about 110 minutes. You’ll see Ash meet his partner, make his first catch and face Brock in Pewter City. Leave the guide on All episodes for this stretch.</p>
 <ol>${ash[0].eps.slice(0,5).map((t,i)=>'<li>'+link(episodePath(ash[0],i),t)+'</li>').join('')}</ol>
 <h2>Why does my app have a different episode count?</h2><p>PokéWatch uses English digital seasons. The first checklist ends at 52, while the next season still includes Kanto stories. Search for the last title you watched, open its season checklist and use Watch through here with All episodes selected. This marks the earlier episodes in that season too.</p>
 <h2>Do I need the films?</h2><p>No. If you want a movie night, wait until ${link(series[1].path+'#ep-11','season 2, episode 11')} for our first suggested break. The similarly named 2017 film I Choose You! retells the beginning. It is separate from the TV premiere.</p>`],
 '/ash/':['Ash Ketchum’s Pokémon journey in order','Follow Ash from Pallet Town to Ultimate Journeys with region-by-region starting points, season checklists and movie breaks.',()=>`
 <p>Watch seasons 1–25 in order for Ash and Pikachu’s journey. That’s ${count(ash,'A')} episodes, or about ${time(count(ash,'A'))} before movies. Horizons starts a new story.</p>
 ${[[1,2,'Kanto and the Orange Islands','Stay with season 2 after Indigo League to finish the Kanto stretch before Tracey joins the group.'],[3,5,'Johto','Follow the badge quest across three seasons. For a shorter revisit, compare the standalone adventures in Johto League Champions with the league episodes later in Master Quest.'],[6,9,'Hoenn and Battle Frontier','May’s Contests run alongside Ash’s Gym challenge. Continue through Battle Frontier to see the group return to Kanto.'],[10,13,'Sinnoh','Start at Diamond and Pearl for Dawn’s introduction. Her Contest ambitions and Ash’s rivalry with Paul develop across all four seasons.'],[14,16,'Unova','Iris and Cilan join Ash. The two Victini films offer different takes on the same adventure, so choose one for a single movie break.'],[17,19,'Kalos','Start with XY for Serena, Clemont and Bonnie. Save XYZ for the end of the Kalos run.'],[20,22,'Alola','The Pokémon School becomes a home base. Begin with Sun & Moon for the classmates’ introductions before Ultra Legends.'],[23,25,'Journeys','Goh joins Ash on trips across regions. Finish Ultimate Journeys before moving to Liko and Roy if you want to follow the change of leads.']].map(([a,b,t,d])=>'<h2>'+t+'</h2><p>'+d+'</p>'+directory(series.slice(a-1,b))).join('')}`],
 '/horizons/':['Pokémon Horizons watch order','Start Liko and Roy’s adventure with Horizons, then follow The Search for Laqua and Rising Hope with English season numbering.',()=>`
 <p>Start with Horizons, then watch The Search for Laqua and Rising Hope. These are seasons 1–3 of Horizons and 26–28 in the full PokéWatch checklist. Ash’s finale and films are optional.</p>
 ${sky.map((r,i)=>`<h2>${i+1}. ${seasonLink(r)}</h2><p>${esc(r.desc)} Start with ${link(episodePath(r,0),r.eps[0])}. This checklist covers ${r.eps.length} episodes (about ${time(r.eps.length)}).</p>`).join('')}
 <h2>When a streaming batch ends</h2><p>Look up the last episode by title before switching seasons. A new batch can continue the same season. For all three checklists together, budget ${time(count(sky,'A'))}. A season with no filler labels means this guide hasn’t singled out any episodes to skip.</p>`],
 '/where-to-watch/':['Where to watch Pokémon legally in the U.S.','Find official viewing links for Pokémon animation and check a streaming season against the English episode list before you subscribe.',()=>`
 <p>Check <a href="https://www.pokemon.com/us/animation/where-to-watch-pokemon-episodes-movies">Pokémon’s U.S. viewing directory</a> first. Search the provider’s catalog for the series subtitle as well as Pokémon. Availability varies by territory and changes over time.</p>
 <h2>Match the right version</h2><ul><li>For the beginning, look for Indigo League and compare the first title with ${seasonLink(series[0])}.</li><li>For Liko and Roy, search for Pokémon Horizons. A provider’s season 1 corresponds to ${seasonLink(sky[0])} here.</li><li>For Mewtwo, check the year. The First Movie and the computer-animated Evolution retell the same New Island encounter. See the ${link('/movies/','film checklist')} before renting.</li></ul>
 <h2>Missing the next episode?</h2><p>Check language options and the next batch’s first title. If there’s a gap, leave that episode unchecked. The tracker can remember later episodes without marking the missing one. PokéWatch hosts no streams.</p>`],
 '/about/':['About PokéWatch','How the independent guide handles corrections, fan judgments, personal data and progress backups.',()=>`
 <p>PokéWatch is an independent fan checklist. It has no affiliation with Nintendo, Game Freak or The Pokémon Company. The artwork depicts imagined landscapes. No episodes are hosted here.</p>
 <h2>Corrections and contact</h2><p>Use the ${link('/guide/','source list')} to compare the English title and U.S. date. Include the page URL, the disputed entry, a suggested correction and a source. For a fan label, explain what a viewer would miss. Leave personal details and backups out.</p>
 ${feedback}
 <h2 id="privacy">Privacy and backups</h2><p>The tracker saves watch history, filters, planner settings and a recovery copy in this browser when available. Search runs locally. The hosting provider processes web requests. Vercel Web Analytics may record page visits. Interaction events contain only action names. Search text, backups and viewing history are excluded from event payloads. Shared plan URLs include your selected story, path and pace.</p><p>Export a JSON file from ${link('/journey/#backup','My Journey')} before changing browsers or domains. Reset retains a recovery copy. Clearing site data removes local storage, including that copy. Delete any downloads separately.</p>`]
}
const directory=items=>'<ul class="directory">'+items.map(r=>'<li>'+(r.season?seasonLink(r):link(r.path,r.title))+'</li>').join('')+'</ul>'
function ranges(ids){
 const runs=[]
 for(const i of ids){
  const last=runs.at(-1)
  if(last&&last[1]===i)last[1]++
  else runs.push([i+1,i+1])
 }
 return runs.map(([a,b])=>a===b?a:a+'–'+b).join(', ')
}
function gradeList(k){
 const f=k==='F',n=count(series,k)
 return `<p>${f?`You can skip ${n} of the ${total} listed episodes on our fan guide’s Skip filler path. That saves about ${time(n)} and keeps every Mixed and Recommended episode.`:`For the shortest preset, watch these ${n} episodes in order. Budget about ${time(n)}. This drops ${count(series,'S')-n} more episodes than Skip filler, including character detours and some mixed stories.`}</p>
 <p>These are fan judgments. For example, we mark Indigo League E06 Mixed, E08 Filler and E09 Recommended. Skip filler keeps E06 and E09. Essential only drops all three. Neither setting changes your watched history.</p>
 <p>Open a season and select <strong>${f?'Skip filler':'Essential'}</strong> under Episode guide. Use title search if your service numbers episodes differently. ${link('/guide/','How we classify episodes')}</p>
 ${series.map(r=>{
 const ids=eligible(r,k)
 return `<section><h2>${seasonLink(r)}</h2><p>${ids.length? (f?'Skip ':'Watch ')+ids.length+' of '+r.eps.length+' · '+time(ids.length)+(f?' saved':''):'No episodes marked '+labels[k]}.</p>${f&&ids.length?'<ul>'+ids.map(i=>'<li>'+link(r.path+'#ep-'+(i+1),'E'+pad(i+1)+' · '+r.eps[i])+'</li>').join('')+'</ul>':ranges(ids)}</section>`
 }).join('')}`
}
function calculator(){
 return `<p>The ${total} TV episodes listed here take about ${time(total)} at 22 minutes each. That’s ${Math.ceil(total/3)} days at three episodes a day. Movies, specials and breaks are excluded.</p>
 <form id="calc" class="panel"><div class="controls"><label>Story<select id="story">${opts({all:'All seasons',ash:'Ash only',horizons:'Horizons only'})}</select></label><label>Viewing path<select id="plan">${opts(plans)}</select></label><label>Episodes per day<input type="number" min="1" max="100" value="3" id="daily"></label></div>
 <p id="answer" role="status"></p><button class="btn gold" type="button" id="sharePlan">Copy plan link</button></form>
 <h2>Compare paths</h2>${Object.entries(plans).map(([k,l])=>`<p><strong>${l}</strong> · ${count(series,k)} episodes · ${time(count(series,k))}</p>`).join('')}
 <p>Watching just on weekends? Count the result as viewing days. For example, ten viewing days take five weekends if you watch both days. To subtract episodes you’ve marked, use the private ${link('/journey/','progress planner')}.</p>`
}
function releaseOrder(){
 const entries=[...series,...films].map(r=>[r.season?dates[r.season-1].slice().sort()[0]:r.date,r]).sort(([a],[b])=>a.localeCompare(b))
 return `<p>Choose story order for a first watch. U.S. release order follows what viewers could see first, including early previews. A film may have arrived after the story had moved on. For example, the first film opened in the U.S. in November 1999. Our movie break uses season 2, episode 11.</p>
 <p>This calendar sorts season debuts and film releases, including alternate films. For individual air dates open a season and choose U.S. release. Same-day ties keep checklist order. Japanese premiere dates can differ.</p>
 <ol>${entries.map(([d,r])=>'<li>'+formatDate(d)+' · '+(r.season?seasonLink(r):link(r.path,r.title))+'</li>').join('')}</ol>`
}
const feedback='<p><a href="https://github.com/abdultshaik/pokewatch/issues/new">Report a correction on GitHub</a> (public, requires sign-in).</p>'
for(const p of Object.keys(guides))routes.set(p,{})
// A dedicated episode URL enters the sitemap only after individual editorial review.
const episodeNotes=new Map(`10-31|Look for Gardenia here, then return for the Eterna Gym match in The Grass Menagerie. The two titles are easy to confuse when searching for the battle.
07-48|This is the Slakoth and Snorlax story at the banana garden. It works as a short comedy break if you’re revisiting Hoenn between Gym challenges.
14-40|The Club Battle has already started. Go back one episode for the tournament setup, then keep watching for the next round after Cilan and Ash take the field.
23-44|This is the third part of the Sword and Shield run. Begin with episode 42 to see why Ash and Goh are investigating Galar, and keep episode 45 for the resolution.
25-50|The story revisits Banette and the question of a lost bond. It belongs to Ash’s farewell stretch, after the championship battles.
10-14|Brock and a wild Nuzleaf take center stage. Look for the episode where the group gets separated if your service lists the title with different punctuation.
20-12|Follow Team Rocket and Bewear for a look at the Alola hideout. This is a useful detour if their unusual living arrangements have you confused.
23-14|Ash and Goh head to the Desert Resort in Unova. For viewers following Goh’s team, this is the raid involving a giant Golurk.
18-01|This opens the English Kalos Quest checklist and continues Serena’s interest in performing. If your app groups all XY episodes together, use the title to find the season boundary.
25-25|Start here for the opening of the Masters Eight tournament. Watch the previous episode first if you want the context for Ash’s preparations.
25-42|Watch this for Ash and Goh’s parting decisions. Keep going for the concluding stretch of Ash’s travels before switching to Horizons.
12-29|Look for the forest story involving Tangrowth and an ailing tree. It makes a useful standalone pick for viewers interested in how Pokémon help their habitat.
25-24|This is the lead-in to the Masters Eight. It revisits Ash’s earlier partners and rivals before the tournament opens in the next episode.
25-31|This is the Cynthia and Ash semifinal opener. Allow time for the next two episodes if you want to see the match through.
25-53|This is Ash and Pikachu’s farewell episode. The final entry in this English checklist is a separate special, so the episode count can look different elsewhere.
07-10|Start May’s Fallarbor Contest story here before the competition continues in the next episode. Look for Drew and the introduction of a new rival.
09-47|Finish Battle Frontier here before moving to Diamond and Pearl. The episode closes out the group’s travels and sets up Ash’s next destination.
12-08|Pikachu and Piplup are separated from their trainers. Search for the island story if you’re following the friendship between these two partners.
14-35|A string of Audino disappearances turns this into a mystery. Pick it for Cilan’s detective work rather than the Gym challenge.
25-09|This is Ash’s World Coronation Series match against Marnie in Spikemuth. It comes before the Masters Eight tournament.
25-35|This is the opening of Ash’s final match with Leon. Stay through episode 38 for the full battle.
17-39|The summer camp is already underway. Start with the camp arrival one episode earlier to meet the other teams before the film project.
18-28|Look for the Noibat egg and the first attempts at flight. This is a starting point for following Noibat’s place on Ash’s Kalos team.
18-44|This is the Anistar City lead-in featuring Olympia. Pair it with the next episode for the Gym battle.
09-24|Ash challenges Anabel at the Battle Tower. Save the following episode for the rematch rather than treating this as the end of the challenge.
10-37|This is the Eterna Gym match against Gardenia. For the earlier encounter in the forest, go back to episode 31.
14-12|The schoolchildren’s attachment to Trubbish drives this story. It also introduces an Egg that matters later on Ash’s Unova journey.
25-20|Follow Goh’s Project Mew trial involving a Sea Mauville challenge. This belongs to his research storyline, separate from Ash’s tournament bracket.
10-27|Watch the preceding episode for the Floaroma Contest setup. This installment focuses on Dawn’s contest battles and her rivalry with Kenny.
18-15|This is a Jessie and Wobbuffet story. A chance encounter gives Jessie a reason to reconsider life with Team Rocket.
04-04|Look for the National Park Bug-Catching Contest and Casey’s return. This is the Johto contest featuring Beedrill, distinct from May’s later Pokémon Contests.
04-35|Wobbuffet has the key to Team Rocket’s plan, literally. The pursuit makes this a self-contained choice for a Team Rocket rewatch.
09-04|The Battle Arena challenge pits Ash against Greta. Choose this entry for the Frontier Brain battle, before the later Battle Tower arc.
07-30|This is the Petalburg Gym showdown with Norman. Start one episode earlier for the family reunion and the setup to Ash’s challenge.
07-35|Ash’s Badge goes missing in a story about a giant Whiscash. Watch after Petalburg if you want the context for why it matters.
01-08|A.J.’s Sandshrew gives Ash a different example of how a trainer can prepare for battle. This is a detour between the Cerulean Gym and the Pokémon school.
07-14|Team Magma and Team Aqua clash at Mt. Chimney. Include this episode if you’re following the two teams’ plans through Hoenn.
25-18|Ash and Lucario train with Greninja. This is a useful bridge between their Kalos connection and Lucario’s later tournament battles.
10-09|This is the Buneary encounter to watch for Dawn’s team. It also starts a recurring connection between Buneary and Pikachu.
10-51|This concludes the Hearthome tag tournament. Start two episodes earlier to follow the pairing of Ash and Paul from the beginning.
07-43|This is the Weather Institute story featuring Castform. It follows the continuing struggle between Team Aqua and Team Magma.
05-64|Close the Johto run here and continue with Pokémon Advanced. Look one episode earlier for the original group’s goodbye before Ash heads for Hoenn.`.split('\n').map(line=>line.split('|')))
const noteFor=(r,i)=>episodeNotes.get(pad(r.season)+'-'+pad(i+1))
const indexable=p=>{
 const entry=routes.get(p)
 return Boolean(entry&&p!=='/journey/'&&entry.r?.type!=='Special'&&(entry.i==null||noteFor(entry.r,entry.i)?.length>=85))
}
const guideNav=()=>'<nav class="resources" aria-label="More viewing guides">'+Object.entries(guides).map(([p,[title]])=>link(p,title)).join('')+'</nav>'
function extra(path,r,i){
 if(i!=null&&noteFor(r,i)){
  const grade=r.grades[i],left=r.eps.length-i-1
  const advice={E:'Both Essential and Skip filler keep this episode.',R:'Skip filler keeps this optional character or side story. Essential only leaves it out.',M:'Skip filler keeps this mixed entry for continuity. Essential only leaves it out.',F:'Both shorter paths skip this standalone story.'}
  const adjacent=[i-1,i+1].filter(j=>r.eps[j]!=null)
  return `<section class="prose"><h2>Where this episode fits</h2><p>${esc(noteFor(r,i))}</p>
  <p>${advice[grade]} These are ${link('/guide/','fan recommendations')}. ${left?left+' more episodes follow in this season (about '+time(left)+').':'This closes the season.'}</p>
  <h2>Find your place in ${esc(r.title)}</h2><p>${adjacent.map(j=>link(episodePath(r,j),code(r.season,j+1)+' · '+r.eps[j])).join(' · ')}</p><p>${link('/essential-episodes/','Essential path')} · ${link('/filler-list/','Filler list')} · ${link('/where-to-watch/','Where to watch')}</p></section>`
 }
 if(i!=null)return '<p class="prose">'+link(r.grades[i]==='F'?'/filler-list/':'/essential-episodes/','Compare viewing paths')+'</p>'
 if(r?.season)return `<section class="panel prose"><h2>Plan this season</h2><p>${time(r.eps.length)} for all episodes. ${link('/filler-list/','Skip filler')} keeps ${eligible(r,'S').length} episodes. ${link('/essential-episodes/','Essential only')} keeps ${eligible(r,'E').length}. These estimates use 22 minutes per episode.</p>${r.breaks.map(m=>'<p>After '+link(episodePath(r,m.after-1),r.eps[m.after-1])+', try '+link(m.path,m.title)+'.</p>').join('')}${link(r.season>25?'/horizons/':'/ash/','See the full story arc')}</section>`
 if(r?.type==='Movie'){
 const s=series[r.s-1]
 return `<section class="prose"><h2>Movie night checklist</h2><p>${s?`Finish ${link(episodePath(s,r.after-1),s.eps[r.after-1])} in ${esc(s.title)} first. If your app numbers the episodes differently, match that title. After the credits, return to ${link(episodePath(s,r.after),s.eps[r.after])}. The film has a separate checkmark, so skipping it won’t interrupt your TV checklist.`:[
 'This version follows a rainbow feather and Ho-Oh. For the original meeting with Pikachu, start with '+link(episodePath(ash[0],0),'the television premiere')+'. The two share an English title.',
 'Watch on its own for the Fula City festival. For a double feature about Ash meeting new companions, start with '+link(films[20].path,'I Choose You!')+'.',
 'Choose this version for a computer-animated take on New Island. Compare it with '+link(films[0].path,'the original film')+' if you want to see both treatments of Mewtwo’s invitation.',
 'The story centers on Koko and Zarude. You can watch it without following the television badge quests. For another self-contained story about a community and a mythical Pokémon, try '+link(films[21].path,'The Power of Us')+'.'
 ][films.indexOf(r)-20]}</p><p>${link('/movies/#directory','Compare all movie breaks')} · ${link('/release-order/','U.S. release calendar')}</p></section>`
 }
 if(r||!['/','/series/','/movies/','/specials/'].includes(path))return ''
 const items=rows.filter(t=>t.path.startsWith(path)).sort((a,b)=>storyKey(a)-storyKey(b))
 return `<section id="directory" class="wrap prose"><h2>${path==='/movies/'?'When to watch each Pokémon movie':path==='/'?'Pokémon watch order at a glance':'Full '+menu[path].toLowerCase()+' checklist'}</h2>
 ${path==='/movies/'?`<p>These optional breaks follow our English season numbers. Choose either Victini film for the same slot. The last four titles are separate stories or retellings.</p><ol>${films.map(m=>'<li>'+link(m.path,m.title)+' · '+(placement(m)||'Watch separately')+'</li>').join('')}</ol>`:path==='/series/'?directory(items):path==='/specials/'?items.map(t=>'<p>'+link(t.path,t.title)+' · '+esc(t.desc)+'</p>').join(''):`<p>Start at ${seasonLink(ash[0])} for Ash, or ${seasonLink(sky[0])} for Liko and Roy. Movies are optional. Follow the TV seasons in order and pause at the suggested breaks below.</p><ol>${series.map(r=>'<li>'+seasonLink(r)+r.breaks.map(m=>' · After E'+m.after+' '+link(m.path,m.title)).join('')+'</li>').join('')}</ol><p>Also available separately</p>${directory([...films.filter(m=>!m.after),...rows.filter(t=>t.type==='Special')])}`}</section>`
}
