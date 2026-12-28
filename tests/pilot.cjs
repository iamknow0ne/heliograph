// Reference player. Follows the free lane, counters heavy fire and spends supplies on repairs.
module.exports=function pilot(Sectors,s,target){
 const m=Sectors.init(s),before=m.cleared;
 let actions=0;
 while(m.cleared<target){
  if(++actions>500*(target-before))throw Error('Stalled at '+m.mode)
  const html=Sectors.view(s)
  const legal=[...html.matchAll(/<button\b[^>]*>/g)].filter(([tag])=>!tag.includes('disabled')).map(([tag])=>tag.match(/data-act="sector-([^"]+)"/)?.[1]).filter(Boolean)
  const can=a=>legal.includes(a)
  let a=legal[0]
  if(m.mode==='fight'){
   const incoming=Number(html.match(/data-hit="(\d+)"/)[1])
   if(m.hp<=5&&can('repair'))a='repair'
   else if(can('beam')&&(m.fight.hp<=8||incoming<=3))a='beam'
   else if(incoming>=4||incoming===1)a='shield'
   else a='shot'
  }else if(m.mode==='guild'){
   a=legal.sort((a,b)=>m.favor[a[1]]-m.favor[b[1]])[0]
  }
  if(!a||!Sectors.act(s,a))throw Error('Invalid navigation '+a+' at '+m.mode)
 }
 return actions
}
