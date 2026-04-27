// /assets/details.js
const SIZE_LIST = ["US 7","US 7.5","US 8","US 8.5","US 9","US 9.5","US 10","US 10.5","US 11","US 11.5","US 12"];

function fmtUSD(n){ return `$${Number(n||0).toFixed(2).replace(/\.00$/,'')}`; }
const $ = id => document.getElementById(id);

function getPayload(){
  const s = sessionStorage.getItem('pd_item');
  if (s){ try{ return JSON.parse(s); }catch{} }
  const u = new URL(location.href);
  return {
    id: u.searchParams.get('id') || 'p1',
    title: u.searchParams.get('title') || 'Air Jordan',
    price: Number(u.searchParams.get('price') || 0),
    img: u.searchParams.get('img') || '../../images/products/product1.png',
    subtitle: u.searchParams.get('subtitle') || '',
    alt: u.searchParams.get('alt') || '',
    desc: u.searchParams.get('desc') || ''
  };
}

document.addEventListener('DOMContentLoaded', ()=>{
  const p = getPayload();

  // Primary fields
  const img = $('pdImg');
  if (img){
    img.src = p.img || '../../images/products/product1.png';
    img.alt = p.alt || p.title || 'Shoe';
  }
  $('pdTitle') && ($('pdTitle').textContent = p.title || 'Air Jordan');
  $('pdSubtitle') && ($('pdSubtitle').textContent = p.subtitle || '');
  $('pdPrice') && ($('pdPrice').textContent = fmtUSD(p.price));
  $('pdAlt') && ($('pdAlt').textContent = p.alt || '');

  // Short description (fallback line)
  const defaultDesc = 'Premium materials, everyday comfort, and heritage Jordan DNA in a versatile cut.';
  $('pdDesc') && ($('pdDesc').textContent = p.desc || defaultDesc);

  // Sizes
  const sizesWrap = $('pdSizes');
  let selected = '';
  if (sizesWrap){
    sizesWrap.innerHTML = SIZE_LIST.map(s => `<button type="button" class="size-pill btn btn-sm">${s}</button>`).join('');
    sizesWrap.addEventListener('click', (e)=>{
      if(!e.target.classList.contains('size-pill')) return;
      sizesWrap.querySelectorAll('.size-pill').forEach(b=>b.classList.remove('active'));
      e.target.classList.add('active');
      selected = e.target.textContent.trim();
    });
  }

  // Quantity widget functionality
  const qtyInput = $('qtyInput');
  const qtyDec = $('qtyDec');
  const qtyInc = $('qtyInc');

  if (qtyInput && qtyDec && qtyInc) {
    qtyDec.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val > 1) qtyInput.value = val - 1;
    });
    qtyInc.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val < 10) qtyInput.value = val + 1;
    });
  }

  // Add to Cart (supports multiple items)
  $('pdAdd')?.addEventListener('click', ()=>{
    const msg = $('pdMsg');
    if(!selected){
      if(msg){ msg.textContent = 'Please select a size.'; msg.style.color = '#ff8b8b'; }
      return;
    }
    // Get quantity as a number, fallback to 1
    const qty = Math.max(1, Math.min(10, parseInt($('qtyInput')?.value) || 1));
    const item = { ...p, size: selected, qty };

    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      cart = [];
    }
    cart.push(item);
    localStorage.setItem('cart', JSON.stringify(cart));
    if(msg){ msg.textContent = 'Added to cart.'; msg.style.color = '#9ee6a6'; }
    // Optionally redirect:
    // window.location.href = '../cart.html';
  });
});