// بيانات السيارات (تقرأ من LocalStorage إن وجد، وإلا افتراضي 3 سيارات)
const STORAGE_KEY = 'showroom.cars.v1';
const DEFAULT_CARS = [
  { id: 'toyota-corolla-2021', images:['https://picsum.photos/seed/corolla-1/800/500','https://picsum.photos/seed/corolla-2/800/500','https://picsum.photos/seed/corolla-3/800/500'], make:'Toyota', model:'Corolla', year:2021, mileage:32000, price:14500, transmission:'أوتوماتيك', fuel:'بنزين', seats:5, description:'تويوتا كورولا بحالة ممتازة، صيانة دورية وكفاءة عالية في الاستهلاك.', tags:['اقتصادية','مضمونة','صيانة دورية'] },
  { id: 'hyundai-tucson-2020', images:['https://picsum.photos/seed/tucson-1/800/500','https://picsum.photos/seed/tucson-2/800/500','https://picsum.photos/seed/tucson-3/800/500'], make:'Hyundai', model:'Tucson', year:2020, mileage:41000, price:17800, transmission:'أوتوماتيك', fuel:'بنزين', seats:5, description:'هيونداي توسان SUV مريحة مع مساحة واسعة وتقنيات أمان.', tags:['SUV','مريحة','عائلية'] },
  { id: 'bmw-320i-2019', images:['https://picsum.photos/seed/bmw320i-1/800/500','https://picsum.photos/seed/bmw320i-2/800/500','https://picsum.photos/seed/bmw320i-3/800/500'], make:'BMW', model:'320i', year:2019, mileage:52000, price:22800, transmission:'أوتوماتيك', fuel:'بنزين', seats:5, description:'بي إم دبليو 320i قيادة ديناميكية مع فخامة ألمانية.', tags:['فاخرة','رياضية'] }
];
function loadCars(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return DEFAULT_CARS;
    const arr = JSON.parse(raw);
    if(Array.isArray(arr) && arr.length) return arr;
    return DEFAULT_CARS;
  }catch(e){ return DEFAULT_CARS; }
}
const cars = loadCars().slice(0, 3);

const priceJOD = n => `JOD ${Number(n).toLocaleString('en-US')}`;
const featGrid = document.getElementById('featGrid');

function cardHTML(c){
  const tags = c.tags.map(t=>`<span class="chip">${t}</span>`).join('');
  return `
    <article class="card" role="button" tabindex="0" aria-label="${c.make} ${c.model} ${c.year}" data-id="${c.id}">
      <div class="media"><img src="${c.images[0]}" alt="${c.make} ${c.model}" loading="lazy" decoding="async" sizes="(max-width:640px) 100vw, (max-width:960px) 50vw, 33vw" /></div>
      <div class="body">
        <div class="title-row"><h3 style="margin:0;font-size:1.05rem;color:var(--heading);">${c.year} ${c.make} ${c.model}</h3><div class="price">${priceJOD(c.price)}</div></div>
        <div style="color:var(--muted);font-size:.92rem">${c.mileage.toLocaleString('en-US')} كم • ${c.transmission} • ${c.fuel}</div>
        <div class="tags">${tags}</div>
      </div>
    </article>`;
}

function renderFeatured(){
  if(featGrid) featGrid.innerHTML = cars.map(cardHTML).join('');
}

// وظائف المودال
const els = { modal: document.getElementById('modal'), closeModal: document.getElementById('closeModal'), carouselImg: document.getElementById('carouselImg'), prevSlide: document.getElementById('prevSlide'), nextSlide: document.getElementById('nextSlide'), modalTitle: document.getElementById('modalTitle'), modalDesc: document.getElementById('modalDesc'), modalStatus: document.getElementById('modalStatus') };
let activeCar = null, slideIndex = 0, lastFocused = null;

function openModalById(id){
  const car = cars.find(x=>x.id===id); if(!car) return;
  activeCar = car; slideIndex = 0; els.modalTitle.textContent = `${car.make} ${car.model} ${car.year}`; els.modalDesc.innerHTML = specsHTML(car); updateSlide(); els.modal.setAttribute('open',''); els.modalStatus.textContent=''; lastFocused = document.activeElement; els.closeModal.focus();
}

function close(){ els.modal.removeAttribute('open'); if(lastFocused && lastFocused.focus) lastFocused.focus(); }
function updateSlide(){ if(!activeCar) return; const t = activeCar.images.length; const s = ((slideIndex%t)+t)%t; els.carouselImg.src = activeCar.images[s]; els.carouselImg.alt = `${activeCar.make} ${activeCar.model} — صورة ${s+1} من ${t}`; }
function specsHTML(c){
  const rows = [ ['السعر', priceJOD(c.price)], ['الموديل', `${c.year}`], ['المشَى', `${c.mileage.toLocaleString('en-US')} كم`], ['ناقل الحركة', c.transmission], ['الوقود', c.fuel], ['عدد المقاعد', `${c.seats}`] ]
    .map(([k,v])=>`<div class="row"><span>${k}</span><strong>${v}</strong></div>`).join('');
  const tagList = c.tags.map(t=>`<span class="chip">${t}</span>`).join('');
  return `<div style="grid-column:1/-1"><p style="margin:.2rem 0;color:var(--muted)">${c.description}</p></div>${rows}<div class="row" style="grid-column:1/-1;justify-content:flex-start;gap:.35rem;flex-wrap:wrap"><span style="font-weight:700;color:var(--heading)">التصنيفات:</span>${tagList}</div>`;
}

function bind(){
  featGrid.addEventListener('click', e=>{ const card = e.target.closest('.card'); if(card?.dataset.id) openModalById(card.dataset.id); });
  featGrid.addEventListener('keydown', e=>{ if((e.key==='Enter'||e.key===' ') && e.target.classList.contains('card')){ e.preventDefault(); openModalById(e.target.dataset.id); } });
  els.closeModal.addEventListener('click', close);
  els.modal.addEventListener('click', e=>{ if(e.target===els.modal) close(); });
  document.addEventListener('keydown', e=>{ if(!els.modal.hasAttribute('open')) return; if(e.key==='Escape') close(); if(e.key==='ArrowLeft'){ slideIndex--; updateSlide(); } if(e.key==='ArrowRight'){ slideIndex++; updateSlide(); } if(e.key==='Tab'){ const f=els.modal.querySelectorAll('button,[href],input,textarea,[tabindex]:not([tabindex="-1"])'); if(!f.length) return; const first=f[0], last=f[f.length-1]; if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); } else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); } } });
  document.getElementById('prevSlide').addEventListener('click', ()=>{ slideIndex--; updateSlide(); });
  document.getElementById('nextSlide').addEventListener('click', ()=>{ slideIndex++; updateSlide(); });
}

// سنة الفوتر
document.addEventListener('DOMContentLoaded', ()=>{
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  renderFeatured();
  bind();
});