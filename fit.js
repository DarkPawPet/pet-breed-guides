'use strict';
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
 const clean=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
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
 function refresh(){
  const cat=pet.value==='Cat', harness=!cat&&goal.value==='harness';
  $('goalRow').hidden=cat;goal.disabled=cat;
  $('chestRow').hidden=!(cat||harness);chest.disabled=!(cat||harness);
  neck.required=!cat&&!harness;chest.required=harness;
  $('neckLabel').textContent=harness?'Neck (optional)':cat?'Neck (for collars)':'Neck';
  $('chestLabel').textContent=cat?'Chest (for harnesses)':'Chest (required)';
  $('submit').textContent=cat?'Check cat size charts':harness?'Check dog harness charts':'Check dog collar charts';
  $('error').textContent='';
  $('converted').textContent=[neck,chest].filter(n=>!n.disabled&&+n.value>0).map(n=>n.id+' ≈ '+convert(n.value,unit.value).toFixed(2)+' '+(unit.value==='in'?'cm':'in')).join(' · ');
 }
 for(const field of [neck,chest])field.addEventListener('input',()=>{remember(field);refresh()});
 unit.onchange=()=>{if(last!==unit.value){for(const n of [neck,chest]){
  const cm=measured.get(n);
  if(cm!=null&&Number.isFinite(cm))n.value=unit.value==='cm'?cm:cm/2.54;
 }last=unit.value}refresh()};
 pet.onchange=goal.onchange=refresh;
 form.onsubmit=e=>{e.preventDefault();try{location.assign(build(pet.value,unit.value,neck.value,chest.disabled?'':chest.value,goal.value))}catch(err){$('error').textContent=err.message}};refresh();
 if($('search')){
 let filter='All';const buttons=[...document.querySelectorAll('[data-filter]')];
 function search(){let count=0;for(const card of document.querySelectorAll('[data-breed]')){card.hidden=(filter!=='All'&&card.dataset.kind!==filter)||!matchesBreed(card.dataset.breed,$('search').value);if(!card.hidden)count++}
 $('count').textContent=count?count+' guide'+(count===1?'':'s'):'No matches. Try the measurement tool below.'}
 for(const b of buttons)b.onclick=()=>{filter=b.dataset.filter;buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));if(filter!=='All'){pet.value=filter;refresh()}search()};$('search').oninput=search;search()
 }
}
