{
 const query=new URLSearchParams(location.search)
 const story=$('#story'),plan=$('#plan'),daily=$('#daily')
 for(const field of [story,plan])if([...field.options].some(o=>o.value===query.get(field.id)))field.value=query.get(field.id)
 if(query.has('daily'))daily.value=query.get('daily')
 function calculate(){
  const n=daily.valueAsNumber
  const list=story.value==='ash'?series.slice(0,25):story.value==='horizons'?series.slice(25):series
  const episodes=list.reduce((sum,r)=>sum+eligible(r,plan.value).length,0)
  const valid=Number.isInteger(n)&&n>=1&&n<=100
  $('#answer').textContent=valid?episodes+' episodes · '+time(episodes)+' · '+Math.ceil(episodes/n)+' viewing days':'Enter 1–100 whole episodes per day.'
  $('#sharePlan').disabled=!valid
  if(valid)history.replaceState(null,'',location.pathname+'?'+new URLSearchParams({story:story.value,plan:plan.value,daily:n}))
 }
 $('#calc').oninput=calculate
 $('#calc').onsubmit=e=>{e.preventDefault();calculate()}
 $('#sharePlan').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);toast('Plan link copied');metric('Plan shared')}
  catch{toast('Copy the link from the address bar.')}
 }
 calculate()
}
