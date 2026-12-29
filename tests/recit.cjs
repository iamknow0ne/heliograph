const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(){
 const R=window.Recit
 const s=begin({},81)
 assert.equal(chapters.length,18)
 assert.equal(messages.length,13)
 assert.equal(chapters[17][3],2e58)
 for(let p=0;p<=17;p++){
  s.phase=p
  window.Phare.enter(s)
  if(p===9)window.Sectors.init(s)
  const before=JSON.stringify(s)
  const j=R.journal(s)
  assert.equal(JSON.stringify(s),before)
  assert(j.includes(chapters[p][2]))
  assert(!/undefined|NaN|Infinity|<script/.test(j))
  assert(!/undefined|NaN|Infinity|<script/.test(R.goal(s)))
  assert(R.summary(s).length<120&&R.goal(s).length<130)
  if(p<1)assert(!j.includes('Alma'))
  if(p<2)assert(!j.includes('Inès'))
  if(p<10)assert(!j.includes('Noé'))
  if(p<14)assert(!j.includes('a causé la panne'))
 }
 s.depth=1;s.ending=4
 assert(R.journal(s).includes(endings[4][1]))
 for(const row of window.Voyage.chaptersAt)assert(row[2]&&row[1])
 const answer=begin({wins:1,endings:[4]},2)
 resumeVoyage(answer)
 assert(R.journal(answer).includes('repris en cours de route'))
 assert(!R.journal(answer).includes('Tu as gardé le silence'))
 const j=begin({},77)
 j.phase=9
 j.horizon.crossing=2
 j.horizon.chosen=[0]
 assert(R.journal(j).includes(offers[0][1]))
 assert(R.journal(j).includes(endings[2][0]))
 console.log('18 chapters, decisions, story gates, replay, old saves')
}
new Function('assert','require','window',model+';('+verify+')()')(assert,require,{})
