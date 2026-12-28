/* Schémas d'exploitation. L'état du pupitre est lu au moment du rendu. */
window.pupitre = (() => {
  'use strict'
  const gold='#ffc573', cream='#fff1bc', ice='#82f6de', blue='#5bbcec', ink='#06141e', steel='#497083'
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const path=(d,c,w=1,f='none',attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" ${attr}/>`
  const disc=(x,y,r,f,c='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
  const box=(x,y,w,h,f,c='none',r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}"/>`
  const at=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`
  const turn=(angle,s)=>`<g transform="rotate(${angle})">${s}</g>`
  const label=(x,y,s,c)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="17" font-family="Plex, monospace">${s}</text>`
  const ticks=(n,inner,outer,c,w=1)=>many(n,i=>turn(i*360/n,path(`M0 -${inner}V-${outer}`,c,w)))
  return s=>{
    const {phase:p,core:a}=s
    if(!a||p<3)return ''
    const stage=p<6?0:p<9?1:p<13?2:p===17&&s.depth>0?4:3
    const id='hg-pup-'+stage+'-', paint=key=>'url(#'+id+key+')'
    const move=typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches
    const signal=(d,c,t=3,w=2)=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="${w}" stroke-dasharray="4 32">${move?`<animate attributeName="stroke-dashoffset" values="0;-72" dur="${t}s" repeatCount="indefinite"/>`:''}</path>`
    const glow=(x,y,r,warm=false)=>disc(x,y,r,paint(warm?'warm':'cold'))
    const gradient=(key,c)=>`<radialGradient id="${id+key}"><stop stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    const defs=`<defs>${gradient('cold','#37e3df')}${gradient('warm','#ff9b27')}<linearGradient id="${id}metal" x2="0" y2="1"><stop stop-color="#476b7b"/><stop offset=".35" stop-color="#223e50"/><stop offset=".75" stop-color="#0d2132"/><stop offset="1" stop-color="#1b3746"/></linearGradient><linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#060d12"/><stop offset="1" stop-color="#103045"/></linearGradient></defs>`
    const metal=paint('metal')
    let art=box(0,0,540,145,paint('sky'),'none',7)
    art+=many(76,i=>disc(5+i*79%530,5+(i*37+i*i*13)%135,i%4?.6:1,i%3?'#3f6277':'#9ec3d4'))
    if(stage===0){
      // Twilight, three feeders and their twelve-segment local load meters.
      art+=path('M0 94V73L48 54L81 72L119 62L177 83L213 57L278 71L331 62L384 77L425 53L495 72L540 58V94Z','none',0,'#1a3b4e')
      art+=many(42,i=>box(13*i,65+(i*27%21),12,33,'#0d2132'))
      art+=box(0,95,540,45,ink)
      art+=many(60,i=>path(`M${(i*49)%525} ${102+i*19%39}h${3+i%11}`,i%5?'#173447':'#245566'))
      art+=path('M36 34H504 M270 34V23',steel,1.3)
      art+=at(270,21,glow(0,0,26,true)+disc(0,0,15,ink,gold)+path('M2 -11L-6 2H-1L-3 10L7 -3H2Z',gold,1,cream))
      const harbor=path('M-51 -12H-7L-17 -2H-43Z M-38 -13V-22H-26V-13 M-34 -22V-32',ice,1.5,metal)+
        path('M7 0V-39L17 -49L47 -37H-24L7 -49 M17 -49V-32L30 0 M-19 -37V-22H-14V-25 M10 -31H20V-22H10Z',ice,1.6)+
        box(31,-13,15,12,metal,ice)+box(13,-11,15,10,metal,ice)
      const clinic=box(-43,-30,86,30,ink,ice)+box(-18,-45,36,45,metal,ice)+
        path('M0 -37V-21M-8 -29H8',cream,5)+box(-9,-12,18,12,ink,ice)+
        many(8,i=>box((i<4?-38:23)+i%2*9,-24+Math.floor(i%4/2)*10,6,6,ice))
      const forge=path('M-43 0L-40 -46H-28L-25 0M-21 -10L-17 -38H-8L-5 -10',ice,1.3,metal)+
        path('M-45 0V-24L-21 -34V-24L0 -34V-24L22 -34V-24L45 -34V0Z',ice,1.4,ink)+
        many(8,i=>box(-39+i*10,-17,7,10,i<5?gold:cream))
      art+=a.power.map((n,i)=>{
        const x=90+180*i,line=`M270 34H${x}V46`
        return path(line,n?gold:steel,1.4)+(n?signal(line,cream,2.7):'')+
          at(x,95,(n?glow(0,-12,24+n*4):'')+
          `<g opacity="${n?1:.4}">${[harbor,clinic,forge][i]}</g>`+
          path('M-62 0H62',ice,2)+many(12,k=>box(-59+k*10,8,8,4,k<n?gold:'#26485b'))+
          label(0,37,['Port','Hôpital','Atelier'][i],n?cream:'#7796ac'))
      }).join('')
    }else if(stage===1){
      // The beacon ring is numbered clockwise, with six possible power levels.
      const orbit=[[270,21],[422,33],[477,88],[373,120],[167,120],[63,88],[118,33]]
      art+='<ellipse cx="270" cy="72" rx="211" ry="53" fill="none" stroke="#437885" stroke-dasharray="2 6"/>'
      art+=orbit.map(([x,y],i)=>{
        const [u,v]=orbit[(i+1)%7],active=a.nodes[i]&&a.nodes[(i+1)%7]
        const d=`M${x} ${y}Q${(x+u)/2+(y-v)*.14} ${(y+v)/2+(u-x)*.14} ${u} ${v}`
        const ray=`M270 72Q${(x+270)/2+(72-y)*.25} ${(72+y)/2+(x-270)*.12} ${x} ${y}`
        return path(d,active?ice:steel,active?1.8:1)+path(ray,a.nodes[i]?gold:'#28495b')+(a.nodes[i]?signal(ray,cream,2.4):'')
      }).join('')
      art+=at(270,72,glow(0,0,61,true)+ticks(24,22,25,gold,1.6)+ticks(8,24,30,cream,1.3)+disc(0,0,19,'#ffb74c',cream,1.6)+disc(-2,-3,14,cream))
      art+=orbit.map(([x,y],i)=>at(x,y,(a.nodes[i]?glow(0,0,32):'')+disc(0,0,14,ink,a.nodes[i]?ice:steel,1.4)+
        many(6,k=>turn(k*60,path('M-6 -17Q0 -19 6 -17',k<a.nodes[i]?gold:'#35566a',3)))+
        label(0,6,i+1,a.nodes[i]?cream:'#b7d4da'))).join('')
    }else if(stage===2){
      // Longitudinal section of the ark, with the three working watches.
      art+=glow(47,73,53)
      art+=path('M63 44L119 13H181L202 36H385L408 26H451L490 50V95L456 119H408L385 109H202L181 132H119L63 101Z',steel,1.3,metal)
      art+=path('M79 33H426L457 41Q501 44 526 72Q503 102 457 105L426 113H79Z','#9dcfda',1.8,metal)
      art+=path('M461 53Q490 55 505 72Q489 89 461 91L475 72Z',ice,1.3,ink)
      art+=path('M477 60L491 72L477 84',gold,2.5)
      art+=many(3,i=>at(41,49+i*23,path('M0 -7L47 -10V10L0 7Z',steel,1.5,metal)+path('M-28 0H0',ice,3)+signal('M-4 0H-36',cream,1.6,4)+box(-3,-8,6,16,ice)))
      art+=path('M108 38H424M108 108H424',gold,1.5)+signal('M112 108H424',cream)
      art+=a.teams.map((n,i)=>at(97+i*119,44,box(0,0,111,57,ink,steel,4)+many(5,j=>{
        const color=j<n?ice:steel
        return at(13+21*j,16,box(-7,-11,14,22,metal,color,6)+disc(0,-3,3,color)+path('M-4 6V3Q0 -1 4 3V6',color,1,color))
      })+many(8,k=>box(6+k*7,33,5,4,k<n?gold:'#203c4d'))+label(84,48,n,cream)+
        path('M7 44H55M7 49H39',steel,1.6))).join('')
    }else if(stage===3){
      // Astronomical escapement. Gold needle = actual time, cyan notch = target.
      art+=path('M29 72H511',steel,1.5)
      art+=many(2,i=>at(185+170*i,72,ticks(14,15,18,steel,3)+disc(0,0,14,ink,steel,2)+disc(0,0,6,metal,gold)))
      art+=a.clocks.map((v,i)=>{
        const ok=v===a.target,c=ok?ice:gold
        return at(100+170*i,72,glow(0,0,72,!ok)+disc(0,0,61,ink,c)+disc(0,0,56,metal,steel)+disc(0,0,52,ink,steel)+
          ticks(60,47,50,steel)+ticks(12,40,50,cream,2)+disc(0,0,29,'none',steel)+
          turn(a.target*30,path('M-6 -58L0 -44L6 -58Z',ice,1,ice)+disc(0,-36,3,ice))+
          turn(v*30,path('M0 -42L4 0L0 16L-4 0Z',c,1,c))+disc(0,0,6,ink,cream,2)+
          at(0,v===6?-48:0,box(-16,18,32,21,ink,steel,3)+label(0,35,v,cream))+
          (ok?signal('M-62 0A62 62 0 1 0 62 0A62 62 0 1 0 -62 0',ice,5,2):''))
      }).join('')
    }else{
      // An assembly line and the outbound plume of self-replicating lighthouses.
      const lamp=path('M-11 0H11L6 -23H-6Z',ice,1.4,metal)+box(-7,-32,14,9,cream,gold)+path('M-10 -32L0 -39L10 -32Z',ice,1.3,metal)
      art+=glow(439,73,70)
      art+=many(3,i=>`<ellipse cx="439" cy="73" rx="${47+i*24}" ry="${12+i*11}" transform="rotate(-27 439 73)" stroke="${i===1?ice:steel}" fill="none" stroke-dasharray="4 5"/>`)
      art+=many(28,i=>{
        const t=i*.73,r=8+i*3,x=439+Math.cos(t)*r,y=73+Math.sin(t)*r*.44-(x-439)*.37
        return disc(x,y,i%3?1.5:3,i<2+Math.log2(1+a.generations)*3?cream:steel)
      })+glow(439,73,33,true)+disc(439,73,7,cream,gold)
      art+=box(20,88,296,22,metal,steel,8)+many(17,i=>disc(32+17*i,99,5,ink,steel))+signal('M27 89H307',gold)
      art+=a.units.map((n,i)=>at(70+i*96,84,path('M-40 1V-63H40V1',steel,4)+box(-35,-60,70,6,metal,steel)+
        path('M0 -54V-46M-13 -40V-46H13V-40',gold,2)+
        (i===0?many(3,k=>box(-16+4*k,-8-8*k,32-8*k,6,metal,ice)):i===1?lamp:glow(0,-26,32,true)+lamp+path('M-32 -20L-9 -28M9 -28L32 -20',gold,2))+
        label(0,48,n<10000?n:n.toExponential(1).replace('+',''),cream))).join('')
      art+=path('M285 55Q337 13 423 63',gold)+signal('M285 55Q337 13 423 63',cream,2,3)
    }
    const names=['Distribution électrique','Anneau de phares','Équipages de l’arche','Synchronisation des cadrans','Fabrication des phares']
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 540 145" style="display:block;height:auto" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${names[stage]}">${defs+art}</svg>`
  }
})()
