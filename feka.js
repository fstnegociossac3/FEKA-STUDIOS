'use strict';
const $ = (selector,root=document) => root.querySelector(selector);
const $$ = (selector,root=document) => [...root.querySelectorAll(selector)];
const designs = [
  ['francesa','Francesa clásica','Clásicos','Una línea blanca delgada sobre una base rosa translúcida. Puedes pedir la punta más fina o más marcada.'],
  ['cereza','Rojo cereza','Clásicos','Un rojo vino intenso con brillo de espejo y forma almendrada. También queda precioso en uñas cortas.'],
  ['flores','Margaritas','Nail art','Pequeñas margaritas blancas con un toque amarillo sobre una base natural. Elige cuántas flores llevar en cada uña.'],
  ['perla','Efecto perla','Con brillo','Reflejos rosados y nacarados que cambian con la luz sobre una base lechosa.'],
  ['dorado','Hilos de oro','Nail art','Trazos dorados que recorren cada uña de forma distinta sobre una base nude cálida.'],
  ['rosa-leche','Rosa pastel','Clásicos','Rosa empolvado de acabado brillante en uñas cortas de punta cuadrada con bordes suaves.'],
  ['cerecitas','Mini cerezas','Nail art','Cerezas en miniatura combinadas con una línea francesa roja y una base semitransparente.'],
  ['champan','Brillo champán','Con brillo','Un acabado magnético con destellos finos en tonos champán y plata.']
].map(([id,title,category,description])=>({id,title,category,description}));
const nav = $('#nav');
const menu = $('.nav-toggle');
function toggleNav(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
  menu.setAttribute('aria-expanded',String(open));
  $('use',menu).setAttribute('href',open?'#cross':'#menu');
}
menu.addEventListener('click',()=>toggleNav(!nav.classList.contains('open')));
document.addEventListener('click',e=>{ if(nav.classList.contains('open')&&!menu.contains(e.target))toggleNav(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&nav.classList.contains('open')){toggleNav(false);menu.focus();} });
const links = $$('nav a');
const sections = links.map(link=>$(link.hash));
function markSection(){
  $('header').classList.toggle('scrolled',window.scrollY>5);
  const threshold=$('header').offsetHeight+window.innerHeight*.19;
  let index=sections.findLastIndex(section=>section.getBoundingClientRect().top<=threshold);
  if (window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)index=links.length-1;
  links.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
}
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
markSection();
let selectedTone='';
const tones=$$('.tone');
const photos=$$('.photos img');
tones.forEach((btn,i)=>btn.addEventListener('click',()=>{
  selectedTone=btn.getAttribute('aria-label');
  $('#tone-label').textContent=selectedTone;
  $('.hero').style.setProperty('--pink',['#f5ced0','#f9d4d7','#f8d3d4','#f8d1d5'][i]);
  tones.forEach((tone,j)=>{
    tone.setAttribute('aria-pressed',String(i===j));
    photos[j].classList.toggle('visible',i===j);
    photos[j].setAttribute('aria-hidden',String(i!==j));
  });
}));
// Los importes del formulario y del catálogo provienen de los mismos botones.
let place='estudio';
const feeButtons=$$('[data-service]');
const switchButtons=$$('[data-place]');
function selectPlace(nextPlace){
  place=nextPlace;
  switchButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===place)));
  feeButtons.forEach(button=>{
    const price=button.dataset[place];
    $('.amount',button.parentElement).textContent=price;
    const action=price==='Consultar'?'Cotizar':'Elegir';
    button.textContent=action;
    button.setAttribute('aria-label',action+' '+button.dataset.service.toLowerCase());
  });
  $('#place-note').textContent=place==='estudio'?
    'Coordina con Grecia la ubicación del estudio y el horario de tu cita.':
    'El traslado está incluido. Consulta la cobertura de tu zona en San Miguel, Jesús María, Pueblo Libre o Magdalena.';
}
switchButtons.forEach(button=>button.addEventListener('click',()=>selectPlace(button.dataset.place)));
selectPlace(place);
$$('[data-book],[data-service]').forEach(btn=>btn.addEventListener('click',()=>{
  const service=btn.classList.contains('advise')?'Necesito una recomendación':btn.dataset.service||'';
  const useTone=!/^(Retiro|Retoque)/.test(service);
  window.abrirCita({servicio:service, diseno:useTone?selectedTone:'', modalidad:btn.hasAttribute('data-campus')?'pucp':place});
}));
let ids = new Set();
try{
  const list=JSON.parse(localStorage.getItem('feka-favs')||'[]');
  ids=new Set(designs.filter(d=>list.includes(d.id)).map(d=>d.id));
}catch{}
const favBtn=$('.favorites');
const gallery=$('#gallery');
const more=$('#more');
const detail=$('#detail');
const filters=$$('.filters button');
let filter='Todos', expanded=false, opened;
function updateCount(){
  const badge=$('span',favBtn);
  badge.hidden=!ids.size;
  badge.textContent=ids.size;
  favBtn.setAttribute('aria-label','Ver favoritos ('+ids.size+')');
}
function setHeart(btn,d){
  const saved=ids.has(d.id);
  btn.setAttribute('aria-pressed',String(saved));
  btn.setAttribute('aria-label',(saved?'Quitar de favoritos, ':'Guardar en favoritos, ')+d.title);
}
function toggleSave(d){
  if(ids.has(d.id))ids.delete(d.id);else ids.add(d.id);
  try{localStorage.setItem('feka-favs',JSON.stringify([...ids]));}catch{}
  updateCount();
  if(filter==='Favoritos') render();
  const cardButton=$('[data-id="'+d.id+'"] .save');
  if(cardButton)setHeart(cardButton,d);
  if(detail.open)setHeart($('.save',detail),d);
}
function showDetail(d){
  opened=d;
  const preview=$('.detail-photo',detail);
  preview.src='assets/'+d.id+'.webp';
  preview.alt=d.title;
  $('#design-title').textContent=d.title;
  $('#design-type').textContent=d.category;
  $('#design-text').textContent=d.description;
  setHeart($('.save',detail),d);
  detail.showModal();
  detail.scrollTop=0;
}
$('.close',detail).onclick=()=>detail.close();
detail.addEventListener('click',e=>{
  if(e.target!==detail)return;
  const rect=detail.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)detail.close();
});
$('.save',detail).onclick=()=>toggleSave(opened);
$('#design-book').onclick=()=>{
  detail.close();
  window.abrirCita({diseno:opened.title,servicio:'Esmaltado semipermanente',modalidad:place});
};
function render(){
  const saved=filter==='Favoritos';
  const list=designs.filter(d=>saved?ids.has(d.id):filter==='Todos'||d.category===filter);
  $('#galeria-title').innerHTML=saved?'Mis <em>favoritos</em>':'Galería de <em>diseños</em>';
  filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.textContent===filter)));
  $('#empty').hidden=list.length>0;
  more.hidden=list.length<=4||saved;
  more.textContent=expanded?'Ver menos diseños':'Ver más diseños';
  more.setAttribute('aria-expanded',String(expanded));
  gallery.replaceChildren();
  list.slice(0,expanded||saved?list.length:4).forEach(d=>{
    const item=document.createElement('article');
    item.className='design';
    item.dataset.id=d.id;
    item.innerHTML='<button class="view" aria-haspopup="dialog"><span class="thumb"><img alt="" width="623" height="623" loading="lazy"></span><span class="caption"></span></button><button class="circle save"><svg class="ico" aria-hidden="true"><use href="#heart"/></svg></button>';
    $('img',item).src='assets/'+d.id+'.webp';
    $('.caption',item).textContent=d.title;
    $('.view',item).onclick=()=>showDetail(d);
    const heart=$('.save',item);
    setHeart(heart,d);
    heart.onclick=()=>toggleSave(d);
    gallery.append(item);
  });
  markSection();
}
function filterBy(category){ filter=category;expanded=false;render(); }
filters.forEach(btn=>btn.addEventListener('click',()=>filterBy(btn.textContent)));
$('#empty button').onclick=()=>filterBy('Todos');
favBtn.addEventListener('click',()=>{
  filterBy('Favoritos');
  $('#disenos').scrollIntoView();
});
$$('a[href="#disenos"]').forEach(link=>link.addEventListener('click',()=>{
  if(filter!=='Todos')filterBy('Todos');
}));
more.addEventListener('click',()=>{
  expanded=!expanded;
  render();
  if(!expanded)$('#disenos').scrollIntoView();
  else $('.design:nth-child(5)').scrollIntoView({block:'nearest'});
});
updateCount();
render();
