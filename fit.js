'use strict';
function convert(n,from){return +(Number(n)*(from==='in'?2.54:1/2.54)).toFixed(3)}
function build(species,unit,neck,chest){
 if(!['in','cm'].includes(unit)||!['Dog','Cat'].includes(species))throw Error('Choose a pet and a measurement unit.');
 const cat=species==='Cat';
 if(!neck&&!(cat&&chest))throw Error(cat?'Enter a neck or chest measurement.':'Enter a neck measurement for a collar.');
 const url=new URL(cat?'cat-collar-harness-size-calculator.html':'','https://tools.darkpawpet.com/');
 url.searchParams.set('unit',unit);
 for(const [key,n] of [[cat?'neck':'measure',neck],['chest',cat?chest:'']])if(n){
 if(!Number.isFinite(+n)||+n<=0||+n*(unit==='in'?2.54:1)>300)throw Error('Check the unit and enter a positive measurement up to 300 cm.');
 url.searchParams.set(key,String(+n))}
 return url.href
}
if(typeof module!=='undefined')module.exports={convert,build};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),form=$('fit'),pet=$('pet'),unit=$('unit'),neck=$('neck'),chest=$('chest');let last=unit.value;
 function refresh(){const cat=pet.value==='Cat';$('chestRow').hidden=!cat;chest.disabled=!cat;neck.required=!cat;$('harness').hidden=cat;$('submit').textContent=cat?'Check cat size charts':'Check dog collar charts';$('error').textContent='';$('converted').textContent=[neck,chest].filter(n=>!n.disabled&&+n.value>0).map(n=>n.id+' ≈ '+convert(n.value,unit.value).toFixed(2)+' '+(unit.value==='in'?'cm':'in')).join(' · ')}
 unit.onchange=()=>{if(last!==unit.value){for(const n of [neck,chest])if(n.value)n.value=convert(n.value,last);last=unit.value}refresh()};
 form.oninput=refresh;form.onsubmit=e=>{e.preventDefault();try{location.assign(build(pet.value,unit.value,neck.value,chest.value))}catch(err){$('error').textContent=err.message}};refresh();
 if($('search')){
 let filter='All';const buttons=[...document.querySelectorAll('[data-filter]')];
 function search(){let count=0;for(const card of document.querySelectorAll('[data-breed]')){card.hidden=(filter!=='All'&&card.dataset.kind!==filter)||!card.dataset.breed.toLowerCase().includes($('search').value.trim().toLowerCase());if(!card.hidden)count++}
 $('count').textContent=count?count+' guide'+(count===1?'':'s'):'No matches. Try the measurement tool below.'}
 for(const b of buttons)b.onclick=()=>{filter=b.dataset.filter;buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));if(filter!=='All'){pet.value=filter;refresh()}search()};$('search').oninput=search;search()
 }
}
