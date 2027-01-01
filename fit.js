'use strict';
// Store neck charts checked 2027-01-01. Public collar styles only.
// Keep raw centimetres while switching units. Never select a size from breed alone.
const fitCharts=[
 ['cowhide','Genuine leather','brown',{S:[35,45],M:[38,52],L:[40,62]}],
 ['starry','Starry velvet','green',{XS:[20,30],S:[25,40],M:[28,48],L:[32,55],XL:[38,60]}],
 ['vegan','Vegan leather','brown',{XS:[18,27],S:[23,32],M:[28,37],L:[35,45],XL:[42,55]}],
 ['reflective','Waterproof reflective','pink',{XS:[15,23],S:[24,33],M:[30,43],L:[38,58]}]
]
function chartMatches(style,cm){
 return Object.entries(fitCharts[style][3]).filter(([, [lo,hi]])=>Number.isFinite(cm)&&cm>=lo-1e-9&&cm<=hi+1e-9)
 .sort(([,a],[,b])=>Math.min(cm-b[0],b[1]-cm)-Math.min(cm-a[0],a[1]-cm))
}
function convert(n,from){return +(Number(n)*(from==='in'?2.54:1/2.54)).toFixed(6)}
function build(species,unit,neck,chest,goal='collar'){
 if(!['in','cm'].includes(unit)||!['Dog','Cat'].includes(species)||!['collar','harness'].includes(goal))throw Error('Choose a pet, a product type and a measurement unit.');
 const cat=species==='Cat', harness=!cat&&goal==='harness';
 if(cat&&!neck&&!chest)throw Error('Enter a neck or chest measurement.');
 if(harness&&!chest)throw Error('Enter a chest measurement for a harness.');
 if(!cat&&!harness&&!neck)throw Error('Enter a neck measurement for a collar.');
 const url=new URL(cat?'cat-collar-harness-size-calculator.html':harness?'dog-harness-size-calculator.html':'','https://tools.darkpawpet.com/');
 url.searchParams.set('unit',unit);
 for(const [key,n] of [[cat||harness?'neck':'measure',neck],['chest',cat||harness?chest:'']])if(n){
 if(!Number.isFinite(+n)||+n<=0||+n*(unit==='in'?2.54:1)>300)throw Error('Check the unit and enter a positive measurement up to 300 cm.');
 url.searchParams.set(key,String(+n))}
 return url.href;
}
function matchesBreed(value,query){
 const clean=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').replace(/\b(dog|cat)s\b/g,'$1').trim();
 return clean(query).split(' ').every(term=>clean(value).includes(term));
}
if(typeof module!=='undefined')module.exports={convert,build,matchesBreed};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),form=$('fit'),pet=$('pet'),goal=$('goal'),unit=$('unit'),neck=$('neck'),chest=$('chest');let last=unit.value;
 // Store the original centimetre value while switching displayed units so
 // repeated conversions don't slowly drift across a chart boundary.
 const measured=new Map();
 function remember(field){
  measured.set(field,field.value?Number(field.value)*(unit.value==='in'?2.54:1):null);
 }
 const shortlist=document.createElement('div')
 shortlist.className='fit-picks';shortlist.setAttribute('aria-live','polite')
 form.after(shortlist)
 function localFit(cat,harness){
  const cm=measured.get(neck)
  shortlist.replaceChildren();shortlist.hidden=true
  if(cat||harness||!Number.isFinite(cm)||cm<=0||cm>300)return
  const heading=document.createElement('h3')
  heading.textContent='Collars for a '+Number(cm.toFixed(3))+' cm neck'
  const note=document.createElement('p')
  note.textContent='Compare the ranges below. Sizes with more room to adjust both ways appear first. Select a size for a 3D preview on a Golden Retriever.'
  shortlist.append(heading,note);shortlist.hidden=false
  let count=0
  for(const [i,[key,label,color]] of fitCharts.entries()){
   const hits=chartMatches(i,cm)
   if(!hits.length)continue
   count++
   const row=document.createElement('div'),title=document.createElement('strong')
   title.textContent=label;row.append(title)
   for(const [size,span] of hits){
    const link=document.createElement('a')
    link.href='https://go.darkpawpet.com/#engrave-'+key+'/'+color+'/size-'+size
    const range=span.map(v=>unit.value==='in'?+(v/2.54).toFixed(2):v).join('–')
    link.textContent=size+' · '+range+' '+unit.value
    link.setAttribute('aria-label','Try '+label+', '+link.textContent)
    row.append(link)
   }
   shortlist.append(row)
  }
  if(!count)note.textContent='No 3D style matches this measurement. Check the unit or use the full chart comparison above.'
 }
 function refresh(){
  const cat=pet.value==='Cat', harness=!cat&&goal.value==='harness';
  localFit(cat,harness)
  $('goalRow').hidden=cat;goal.disabled=cat;
  $('chestRow').hidden=!(cat||harness);chest.disabled=!(cat||harness);
  neck.required=!cat&&!harness;chest.required=harness;
  $('neckLabel').textContent=harness?'Neck (optional)':cat?'Neck (for collars)':'Neck';
  $('chestLabel').textContent=cat?'Chest (for harnesses)':'Chest (required)';
  $('submit').textContent=cat?'Check cat size charts':harness?'Check dog harness charts':'Check dog collar charts';
  $('error').textContent='';
  $('converted').textContent=[neck,chest].filter(n=>!n.disabled&&+n.value>0).map(n=>n.id+' ≈ '+convert(n.value,unit.value).toFixed(2)+' '+(unit.value==='in'?'cm':'in')).join(' · ');
 }
 for(const field of [neck,chest]){remember(field);field.addEventListener('input',()=>{remember(field);refresh()})}
 unit.onchange=()=>{if(last!==unit.value){for(const n of [neck,chest]){
  const cm=measured.get(n);
  if(cm!=null&&Number.isFinite(cm))n.value=+(unit.value==='cm'?cm:cm/2.54).toFixed(6);
 }last=unit.value}refresh()};
 pet.onchange=goal.onchange=refresh;
 form.onsubmit=e=>{e.preventDefault();try{const raw=field=>field.value&&measured.has(field)&&measured.get(field)!=null?String(measured.get(field)/(unit.value==='in'?2.54:1)):field.value
 location.assign(build(pet.value,unit.value,raw(neck),chest.disabled?'':raw(chest),goal.value))}catch(err){$('error').textContent=err.message}};refresh();
 if($('search')){
 let filter='All';const buttons=[...document.querySelectorAll('[data-filter]')];
 function search(){let count=0;for(const card of document.querySelectorAll('[data-breed]')){card.hidden=(filter!=='All'&&card.dataset.kind!==filter)||!matchesBreed(card.dataset.breed+' '+card.dataset.kind,$('search').value);if(!card.hidden)count++}
 $('count').textContent=count?count+' guide'+(count===1?'':'s'):'No matches. Try the measurement tool below.'}
 for(const b of buttons)b.onclick=()=>{filter=b.dataset.filter;buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));if(filter!=='All'){pet.value=filter;refresh()}search()};$('search').oninput=search;search()
 }
}
