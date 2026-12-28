/* Les voix du Sénat. All testimony is generated from a single hidden dossier. */
window.Envoy=(()=>{

  const envoys=['Ilya','Suvi','Orsa','Aster','Taï','Mika','Alix','Oryn','Yori','Luz','Tess','Névé','Ravi','Ziya','Yuna','Enki','Nima','Lyra']
  const places=['les arches de Sel','le port de Janus','les anneaux jumeaux','le lac du Vide','la lune de Lait','la mer des Pluies','le puits de Jade','la ceinture de Cuivre']
  const stories=[
    ['La trêve','Un seul émissaire porte le traité qui sauvera les colonies.'],
    ['Les archives','Une carte interdite a quitté le coffre du Sénat. Retrouve son porteur.'],
    ['Le passage','Le dernier pilote des marées se cache dans la délégation.'],
    ['Le premier souffle','Une graine capable d’éveiller une planète attend dans une poche.'],
    ['La rançon','Le passeur des naufragés ne répondra qu’à son nom.'],
    ['La révolte','Un membre du Conseil protège les rebelles. Offre-lui l’asile.'],
    ['Le serment','La mémoire de la reine survit dans un seul esprit.'],
    ['La relève','Le capitaine a désigné son héritier en secret.']
  ]
  const labels=['Métal','Sceau','Quai']
  const values=[['Or','Argent','Cuivre'],['Lune','Onde','Astre'],['Nord','Sud','Est']]
  const hue=['#ffd08a','#b8dffe','#f5a491']
  function random(s,n){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
    return Math.floor(s.seed*n/4294967296)
  }
  function shuffle(s,a){
    for(let i=a.length-1;i>0;i--){
      const j=random(s,i+1)
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  function holds(person,q){
    const yes=person.a[q.key]===q.value
    return q.neg?!yes:yes
  }
  function text(q){
    return labels[q.key]+' '+(q.neg?'≠':'=')+' '+values[q.key][q.value]
  }
  // With k false statements, a partial dossier is viable iff k is still reachable.
  function possible(s,i){
    let wrong=0,unknown=0
    for(const q of s.clues){
      if(!q.open)unknown++
      else if(!holds(s.people[i],q))wrong++
    }
    return wrong<=s.k&&wrong+unknown>=s.k
  }
  function generate(s,n,names){
    // A pair of people differs on at least two axes.
    const axes=values.map(()=>shuffle(s,[0,1,2]))
    const seats=shuffle(s,[0,1,2,3,4,5,6,7,8])
    s.people=seats.slice(0,n).map(id=>{
      const row=Math.floor(id/3),col=id%3
      return {name:names.pop(),a:[axes[0][row],axes[1][col],axes[2][(row+col)%3]]}
    })
    s.target=random(s,n)
    const m=4+s.k+Math.floor(s.d/4)
    const options=[]
    values.forEach((v,key)=>v.forEach((_,value)=>{
      const count=s.people.filter(p=>p.a[key]===value).length
      if(count&&count<n)options.push({key,value})
    }))
    // Construct a witness panel, then prove uniqueness by exhaustive enumeration.
    for(let attempt=0;;attempt++){
      const entries=shuffle(s,options).slice(0,Math.min(m,options.length))
      const q=entries.map(({key,value},j)=>{
        const lie=j<s.k
        return {key,value,neg:(s.people[s.target].a[key]===value)===lie,open:true,cleared:false}
      })
      s.clues=q
      if(s.people.filter((_,i)=>possible(s,i)).length===1)break
      if(attempt===40){
        // Put both lies on a single axis. Each other profile differs on >=2 axes.
        // On the first axis it can redeem at most one lie; another axis always adds two.
        s.clues=[]
        for(let key=0;key<3;key++)for(let value=0;value<3;value++){
          const match=s.people[s.target].a[key]===value
          const lie=key===0&&!match&&s.clues.filter(x=>!holds(s.people[s.target],x)).length<s.k
          s.clues.push({key,value,neg:match===lie,open:false,cleared:false})
        }
        break
      }
    }
    shuffle(s,s.clues).forEach(q=>{q.name=names.pop();q.open=false})
  }
  function prepare(s){
    s.k=(s.d>=1||s.index!==0?1:0)+(s.d>=5&&s.index%2===0?1:0)
    s.focus=-1
    s.phase='ask'
    s.assisted=false
    s.dismissed=[]
    s.note='Interroge deux témoins, puis compare les profils.'
    generate(s,4+(s.d>=2)+(s.d>=6),shuffle(s,envoys.slice()))
  }
  function create(seed,d,boost){
    const s={seed:seed>>>0,d,index:0,errors:0,grace:boost,stories:[],sites:[]}
    s.stories=shuffle(s,stories.map((_,i)=>i)).slice(0,4+(d>=3)+(d>=7))
    s.sites=shuffle(s,places.slice())
    prepare(s)
    return s
  }
  function score(s){return s.phase==='done'?Math.max(1,3-Math.max(0,s.errors-s.grace)):null}
  function solved(s){
    s.phase='report'
    s.note='Le message passe. Les portes du Sénat se rouvrent.'
  }
  function act(s,a){
    if(typeof a!=='string'||score(s))return false
    if(s.phase==='report'){
      if(a!=='next')return false
      if(++s.index===s.stories.length)s.phase='done'
      else prepare(s)
      return true
    }
    const i=Number(a[1]),q=s.clues[i]
    if(s.phase==='judge'){
      if(!/^j[0-8]$/.test(a)||!q||q.cleared)return false
      q.cleared=true
      if(holds(s.people[s.target],q)){
        s.errors++
        s.note=q.name+' disait vrai. Une erreur de protocole.'
      } else {
        s.note=q.name+' se rétracte. La preuve est irréfutable.'
        if(!s.clues.some(x=>!x.cleared&&!holds(s.people[s.target],x)))solved(s)
      }
      return true
    }
    if(/^q[0-8]$/.test(a)&&q&&!q.open){
      q.open=true
      if(s.assisted&&s.focus!==-1&&!possible(s,s.focus))s.focus=-1
      const missing=s.clues.filter(x=>!x.open).length
      s.note=q.name+' indique « '+text(q)+' ». '+(missing?missing+' voix en attente.':'Toutes les voix sont enregistrées.')
      return true
    }
    if(a==='hint'&&!s.assisted&&s.clues.some(x=>x.open)){
      s.assisted=true
      s.focus=-1
      s.errors++
      s.note='Les dossiers impossibles sont grisés. Pose encore des questions si nécessaire.'
      return true
    }
    if(/^p[0-5]$/.test(a)&&s.people[i]&&(!s.assisted||possible(s,i))&&!s.dismissed.includes(i)&&i!==s.focus){
      s.focus=i
      s.note='Hypothèse · '+s.people[i].name+'. Vérifie les témoignages avant de confirmer.'
      return true
    }
    if(a!=='send'||s.focus===-1||s.clues.filter(x=>x.open).length<2)return false
    if(s.focus!==s.target){
      s.errors++
      s.dismissed.push(s.focus)
      s.note=s.people[s.focus].name+' décline la mission. Ce profil est écarté.'
      s.focus=-1
    } else {
      s.clues.forEach(x=>x.open=true)
      s.phase='judge'
      s.note='Mandat confirmé. Confronte chaque témoin qui contredit ce profil.'
      if(!s.k)solved(s)
    }
    return true
  }


  function glyph(p){
    const [metal,seal,dock]=p.a
    const sigil=['M10 -11A14 14 0 1 0 10 11Q-6 0 10 -11Z','M-12 -3Q-6 -15 0 -3T12 -3V3Q6 15 0 3T-12 3Z','M0 -15L4 -4L14 0L4 4L0 15L-4 4L-14 0L-4 -4Z'][seal]
    return `<svg viewBox="-35 -26 70 52" aria-hidden="true" style="color:${hue[metal]}">
    <g fill="none" stroke="currentColor"><circle r="20" opacity=".5"/><circle r="23" stroke-dasharray="1 3"/>
    <path d="M-34 0L-20 -4M34 0L20 -4M-34 0L-20 4M34 0L20 4"/><g transform="rotate(${[0,180,90][dock]})"><path d="M-4 -19L0 -25L4 -19Z" fill="white"/></g>
    <path d="${sigil}" fill="currentColor" fill-opacity=".72"/></g></svg>`
  }
  function button(a,h,attr=''){return `<button type="button" data-act="mission-${a}" ${attr}>${h}</button>`}
  function profile(s,p,i) {
    const dead=s.dismissed.includes(i)||s.assisted&&!possible(s,i)
    return button('p'+i,`${glyph(p)}<strong>${p.name}</strong>${p.a.map((v,k)=>`<span>${values[k][v]}</span>`).join('')}`,`style="--hue:${hue[p.a[0]]}" aria-pressed="${s.focus===i}" ${dead||s.focus===i?'disabled':''}`)
  }
  function testimony(s,q,i){
    const judge=s.phase==='judge'
    const person=s.people[s.focus]
    const note=judge&&q.cleared?(holds(person,q)?'· vrai':'· faux'):''
    return button((judge?'j':'q')+i,
      `<strong>${q.name} ${note}</strong><span>${q.open?text(q):'Demander · '+labels[q.key]}</span>`,
      `class="${q.open?'ev-open':''} ${q.cleared?'ev-clear':''}" ${judge?q.cleared?'disabled':'':q.open?'disabled':''}`)
  }
  function view(s){
    if(score(s))return `<div class="ev">${s.index} traités signés · ${'★'.repeat(score(s))}</div>`
    const [title,story]=stories[s.stories[s.index]]
    const judge=s.phase==='judge',p=s.people[s.focus]
    const count=s.clues.filter(q=>q.open).length
    const heading=`<div class="ev-row"><b>Audience ${s.index+1}/${s.stories.length}</b><span>Erreurs permises ${Math.max(0,s.grace-s.errors)} · ${'★'.repeat(Math.max(1,3-Math.max(0,s.errors-s.grace)))}</span></div>`
    if(s.phase==='report'){
      return `<div class="ev">${heading}<div class="ev-banner">${glyph(p)}<strong>${title} · ${p.name}</strong>
      <p>${s.note}</p>
      ${s.clues.filter(q=>!holds(p,q)).map(q=>`<div>${q.name} prétendait « ${text(q)} ». Le dossier indique ${values[q.key][p.a[q.key]]}.</div>`).join('')}
      </div>${button('next',s.index+1===s.stories.length?'Sceller les traités':'Audience suivante','class="gold"')}</div>`
    }
    const left=s.clues.filter(q=>judge&&!q.cleared&&!holds(p,q)).length
    const task=judge?'Dénonce les mensonges · '+left+' à trouver':s.k?'Exactement '+s.k+' mensonge'+(s.k>1?'s':''):'Tous les témoins disent vrai'
    return `<div class="ev">${heading}
      <div class="ev-title"><strong>${title}</strong> · ${s.sites[s.index]}<div>${story}</div></div>
      <div class="ev-row"><strong>${task}</strong><span>≠ signifie « sauf »</span></div>
      ${judge?`<div class="ev-confirm">${glyph(p)}<strong>${p.name} · ${p.a.map((v,k)=>values[k][v]).join(' · ')}</strong></div>`:
      `<div class="ev-grid ${s.people.length===4?'ev-four':''}">${s.people.map((person,i)=>profile(s,person,i)).join('')}</div>`}
      <div class="ev-note" role="status">${s.note}</div>
      <div class="ev-witness">${s.clues.map((q,i)=>testimony(s,q,i)).join('')}</div>
      ${judge?'':button('send',p?'Confier le mandat à '+p.name:'Sélectionne un profil',!p||count<2?'disabled':'class="gold"')}
      ${judge||s.assisted||!count?'':button('hint','Écarter les profils impossibles · 1 erreur','class="ev-hint"')}
      <details><summary>Comment enquêter</summary>
      <p>Les trois lignes de chaque dossier indiquent le métal, le sceau et le quai. « Quai ≠ Est » signifie que le quai est au Nord ou au Sud. Un mensonge contredit le vrai dossier.</p>
      <p>Interroge autant de témoins que nécessaire. Tous ensemble, ils ne laissent qu’un seul dossier possible avec le nombre exact de mensonges annoncé. Sélectionne ce profil et confirme le mandat. Tu devras ensuite désigner les témoins qui ont menti.</p>
      <p>Une mauvaise réponse ou l’aide coûte une erreur. Chaque soutien en efface une. Ensuite, chaque erreur coûte une étoile. La dernière étoile est garantie.</p></details>
    </div>`
  }
  return {create,view,act,score}

})()
