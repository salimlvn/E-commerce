async function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  try {
    const dataUrl = new URL('data/products.json', window.location.href);
    const productsPageUrl = new URL('pages/', window.location.href);
    const resolveImage = (imgPath) => new URL(imgPath, productsPageUrl).href;

    const res = await fetch(dataUrl, { cache: 'no-store' });
    const data = await res.json();
    // Only show where hidden is NOT true
    const cards = data.products
      .filter(p => !p.hidden)
      .map(p => {
        const imgSrc = resolveImage(p.img);
        return `
          <div class="col">
            <div class="product-card h-100" data-id="${p.id}"
                data-title="${p.title}" data-price="${p.price}"
                data-img="${imgSrc}" data-subtitle="${p.subtitle || ''}"
                data-alt="${p.alt || ''}" data-desc="${p.desc || ''}">
              <img class="w-100 product-img" src="${imgSrc}" alt="${p.alt}">
              <div class="p-3">
                <h6 class="card-title">${p.title}</h6>
                <div class="d-flex justify-content-between align-items-center">
                  <span class="muted">${p.subtitle || ''}</span>
                  <span class="price">$${p.price}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    grid.innerHTML = cards;

    // Click handling as before...
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (!card) return;
      e.preventDefault();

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
      window.location.href = `pages/checkout/details.html?${qs}`;
    }, { once: true });

    grid.querySelectorAll('.product-card').forEach(c => c.style.cursor = 'pointer');
  } catch (e) {
    console.error('Failed to load products.json', e);
  }
}

(async function init() {
  await renderProducts();
})();
