// /assets/products.js
const DATA_URL = '../data/products.json';
let allProducts = [];
const resolveProductImage = (imgPath) => new URL(imgPath, window.location.href).href;

// Create one card with data-* attributes we can read on the detail page
function productCard(p){
  const subtitle = p.subtitle ?? '';
  const imgSrc = resolveProductImage(p.img);
  const tagsLine = Array.isArray(p.tags)
    ? `<div class="text-white-50 small">${p.tags.map(t=>`#${t}`).join(' ')}</div>`
    : ``;

  return `
  <div class="col">
    <div class="product-card h-100"
         data-id="${p.id}"
         data-title="${p.title}"
         data-price="${p.price}"
         data-img="${imgSrc}"
         data-subtitle="${subtitle}"
         data-alt="${p.alt || ''}"
         data-desc="${p.desc || ''}">
      <img class="w-100 product-img" src="${imgSrc}" alt="${p.alt}">
      <div class="p-3">
        <h6 class="card-title">${p.title}</h6>
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span class="muted">${subtitle}</span>
          <span class="price">$${p.price}</span>
        </div>
        ${tagsLine}
      </div>
    </div>
  </div>`;
}

function render(list){
  const grid = document.getElementById('products-grid');
  grid.innerHTML = list.map(productCard).join('');
  grid.querySelectorAll('.product-card').forEach(c => c.style.cursor = 'pointer');

  // Delegate the click once after render to avoid stacking listeners
  const DETAIL_PATH = 'checkout/details.html';
  const onClick = (e) => {
    const card = e.target.closest('.product-card');
    if (!card || !grid.contains(card)) return;

    const payload = {
      id: card.dataset.id,
      title: card.dataset.title,
      price: Number(card.dataset.price || 0),
      img: card.dataset.img,
      subtitle: card.dataset.subtitle || '',
      alt: card.dataset.alt || '',
      desc: card.dataset.desc || ''
    };

    sessionStorage.setItem('pd_item', JSON.stringify(payload));
    const qs = new URLSearchParams(payload).toString();
    window.location.href = `${DETAIL_PATH}?${qs}`;
  };
  grid.addEventListener('click', onClick, { once: true });
}

function applyFilters(){
  const q = document.getElementById('q')?.value.trim().toLowerCase() || '';
  const sort = document.getElementById('sort')?.value || 'default';
  let list = [...allProducts];

  if (q){
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.subtitle && p.subtitle.toLowerCase().includes(q)) ||
      (Array.isArray(p.tags) && p.tags.some(t => String(t).toLowerCase().includes(q)))
    );
  }

  switch (sort){
    case 'price-asc':  list.sort((a,b)=>a.price-b.price); break;
    case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
    case 'name-asc':   list.sort((a,b)=>a.title.localeCompare(b.title)); break;
    case 'name-desc':  list.sort((a,b)=>b.title.localeCompare(a.title)); break;
  }

  render(list);
}

async function load(){
  try{
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    const data = await res.json();
    allProducts = Array.isArray(data) ? data : (data.products || []);
    render(allProducts);
  }catch(err){
    console.error('Failed to load products:', err);
    document.getElementById('products-grid').innerHTML =
      `<div class="col"><div class="product-card p-3">Unable to load products.</div></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('apply')?.addEventListener('click', applyFilters);
  document.getElementById('q')?.addEventListener('keydown', e => { if (e.key==='Enter') applyFilters(); });
  document.getElementById('sort')?.addEventListener('change', applyFilters);
  load();
});
