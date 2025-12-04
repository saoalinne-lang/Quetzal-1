const qs = sel => document.querySelector(sel);
const qsa = sel => Array.from(document.querySelectorAll(sel));

document.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initTheme();
  initcarrusel();
  initContactForm();
  initClientsList();
  initGallery();
  initWishlistButtons();
  initCalculator();
});

function initMenu(){
  const toggle = qs('#menu-toggle');
  const menu = qs('#menu');
  if(!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('open');
  });
}

function initTheme(){
  const btn = qs('#theme-toggle');
  if(!btn) return;
  const saved = localStorage.getItem('theme');
  if(saved === 'dark') document.body.classList.add('dark');

  updateThemeIcon();
  btn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    updateThemeIcon();
  });
}
function updateThemeIcon(){
  const btn = qs('#theme-toggle');
  if(!btn) return;
  btn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
}

function initcarrusel(){
  const track = qs('.carrusel-track');
  if(!track) return;
  const items = qsa('.carrusel-item');
  const prev = qs('.carrusel-btn.prev');
  const next = qs('.carrusel-btn.next');
  let index = 0;
  const total = items.length;

  function show(i){
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
  }
  next && next.addEventListener('click', ()=> show(index+1));
  prev && prev.addEventListener('click', ()=> show(index-1));

  let auto = setInterval(()=> show(index+1), 5000);
  [prev,next,track].forEach(el=>{
    if(!el) return;
    el.addEventListener('mouseenter', ()=> clearInterval(auto));
    el.addEventListener('mouseleave', ()=> auto = setInterval(()=> show(index+1), 5000));
  });
}

function initContactForm(){
  const form = qs('#contact-form');
  if(!form) return;
  const feedback = qs('#form-feedback');

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    const email = form.email.value.trim();
    const tel = form.telefono.value.trim();
    const msg = form.mensaje.value.trim();

    if(!nombre || !email || !msg){
      feedback.textContent = '⚠️ Nombre, correo y mensaje son obligatorios.';
      feedback.style.color = 'crimson';
      return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      feedback.textContent = '⚠️ Ingresa un correo válido.';
      feedback.style.color = 'crimson';
      return;
    }
    if(msg.length < 8){
      feedback.textContent = '⚠️ El mensaje debe tener al menos 8 caracteres.';
      feedback.style.color = 'crimson';
      return;
    }

    const cliente = {nombre,email,tel,msg,fecha:new Date().toLocaleString()};
    const clientes = JSON.parse(localStorage.getItem('clientes')||'[]');
    clientes.push(cliente);
    localStorage.setItem('clientes', JSON.stringify(clientes));

    feedback.textContent = '✅ Mensaje enviado. Cliente agregado a la lista.';
    feedback.style.color = 'green';
    form.reset();
    renderClients(); 
  });
}

function initClientsList(){
  const limpiar = qs('#limpiar-lista');
  if(limpiar) limpiar.addEventListener('click', () => {
    if(confirm('¿Borrar toda la lista de clientes?')) {
      localStorage.removeItem('clientes');
      renderClients();
    }
  });
  renderClients();
}

function renderClients(){
  const list = qs('#clientes-list');
  if(!list) return;
  list.innerHTML = '';
  const clientes = JSON.parse(localStorage.getItem('clientes')||'[]').slice().reverse();
  if(clientes.length === 0){
    list.innerHTML = '<li class="muted">No hay clientes aún.</li>';
    return;
  }
  clientes.forEach((c, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${c.nombre}</strong> <small>(${c.fecha})</small><div class="muted">${c.email}${c.tel? ' · '+c.tel:''}</div></div>
                    <div><button class="btn small remove-client" data-index="${i}">Eliminar</button></div>`;
    list.appendChild(li);
  });

  qsa('.remove-client').forEach(btn=>{
    btn.addEventListener('click', (ev)=>{
      const idx = parseInt(ev.target.dataset.index,10);
      let arr = JSON.parse(localStorage.getItem('clientes')||'[]');
      arr.splice(arr.length - 1 - idx, 1);
      localStorage.setItem('clientes', JSON.stringify(arr));
      renderClients();
    });
  });
}

function initGallery(){
  const grid = qs('#gallery-grid');
  if(!grid) return;
  const filterBtns = qsa('.filter-btn');

  filterBtns.forEach(btn=>{
    btn.addEventListener('click', () => {
      filterBtns.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      qsa('.gallery-item').forEach(item=>{
        item.style.display = (f === 'all' || item.dataset.category === f) ? 'block' : 'none';
      });
    });
  });

  const lightbox = qs('#lightbox');
  const lightImg = qs('#lightbox-img');
  const closeLb = qs('#close-lightbox');
  qsa('.gallery-item img').forEach(img=>{
    img.addEventListener('click', (e)=>{
      lightImg.src = e.currentTarget.src;
      lightbox.style.display = 'flex';
      lightbox.setAttribute('aria-hidden','false');
    });
  });
  closeLb.addEventListener('click', ()=> {
    lightbox.style.display = 'none';
    lightbox.setAttribute('aria-hidden','true');
  });
}

function initWishlistButtons(){
  qsa('.add-wishlist').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const name = e.currentTarget.dataset.name || 'Producto';
      const arr = JSON.parse(localStorage.getItem('wishlist')||'[]');
      arr.push({name,fecha:new Date().toLocaleString()});
      localStorage.setItem('wishlist', JSON.stringify(arr));
      renderWishlist();
      alert(`${name} agregado a tu lista.`);
    });
  });
  renderWishlist();
}
function renderWishlist(){
  const wish = qs('#wishlist');
  if(!wish) return;
  const arr = JSON.parse(localStorage.getItem('wishlist')||'[]');
  wish.innerHTML = arr.length ? arr.map(w=>`<li>${w.name} <small class="muted">(${w.fecha})</small></li>`).join('') : '<li class="muted">Sin elementos</li>';
}

function initCalculator(){
  const open = qs('#open-calculator');
  const modal = qs('#calc-modal');
  const close = qs('#close-calc');
  const display = qs('#calc-display');
  let expr = '';

  if(open) open.addEventListener('click', ()=> {
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden','false');
  });
  if(close) close.addEventListener('click', ()=> {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden','true');
    expr = '';
    display.value = '';
  });

  qsAllSafe('.calc-grid button').forEach(b=>{
    b.addEventListener('click', (e)=>{
      const v = e.currentTarget.dataset.val;
      if(!v && e.currentTarget.id === 'calc-eq'){
        try {
          const result = Function('"use strict";return (' + expr + ')')();
          display.value = result;
          expr = String(result);
        } catch (err){
          display.value = 'Error';
          expr = '';
        }
        return;
      }
      if(v){
        expr += v;
        display.value = expr;
      }
    });
  });

  function qsAllSafe(sel){ try { return qsa(sel); } catch(e) { return []; } }
}