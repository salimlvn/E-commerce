function renderAddress() {
  const addressBox = document.getElementById('shippingAddress');
  if (!addressBox) return;
  let address;
  try {
    address = JSON.parse(sessionStorage.getItem('cart_address')) || {};
  } catch { address = {}; }

  if (!address.line1 && !address.city && !address.state && !address.zip) {
    addressBox.innerHTML = `<div class="text-white-50">No shipping address provided.</div>`;
    return;
  }
  // Clean, readable line
  const parts = [
    address.line1,
    address.line2,
    [address.city, address.state, address.zip].filter(Boolean).join(', ')
  ].filter(Boolean);
  addressBox.innerHTML = `<div class="product-card p-3 mb-0 small" style="background:var(--panel);">
    ${parts.map(x => `<div>${x}</div>`).join("")}
  </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  // Render shipping address (always call first)
  renderAddress();

  // Cart rendering and logic
  const cartList = document.getElementById('cartList');
  if (!cartList) return;

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
  } catch {
    cart = [];
  }

  if (!cart.length) {
    cartList.innerHTML = `<div class="product-card p-4 text-center text-white-50">Your cart is empty.</div>`;
    document.getElementById('sumSubtotal').textContent = '$0';
    document.getElementById('sumTotal').textContent = '$0';
    document.getElementById('sumShipping').textContent = '$0';
    return;
  }

  cartList.innerHTML = cart.map((shoe, i) => `
    <div class="product-card d-flex flex-row align-items-center gap-3 p-3 mb-2" data-cart-index="${i}">
      <img src="${shoe.img}" alt="${shoe.alt || shoe.title}" style="width:110px;height:80px;object-fit:cover;border-radius:8px;background:#111;">
      <div class="flex-grow-1">
        <strong>${shoe.title}</strong>
        <div class="text-white-50">${shoe.subtitle || ""}</div>
        <div class="mb-1">${shoe.desc || ""}</div>
        <div class="small text-white-50">Size: <span class="text-white">${shoe.size}</span></div>
        <div class="small text-white-50">Quantity: <span class="text-white">${shoe.qty || 1}</span></div>
        <div class="fw-bold mt-1" style="font-size:1.13rem;">$${shoe.price} <span class="small text-white-50">each</span></div>
        <div class="d-flex align-items-center justify-content-between w-100 mt-2" style="gap:16px;">
          <span class="fw-bold" style="font-size:1.05rem;">Item Total: $${(shoe.price * (shoe.qty || 1))}</span>
          <button type="button" class="btn btn-sm btn-danger cart-remove-btn" style="font-size:.90rem; padding:.2rem .85rem;" data-remove="${i}">Remove</button>
        </div>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, s) => sum + (Number(s.price) * (s.qty || 1)), 0);
  document.getElementById('sumSubtotal').textContent = `$${subtotal}`;
  document.getElementById('sumTotal').textContent = `$${subtotal}`;
  document.getElementById('sumShipping').textContent = "$0";

  cartList.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const idx = parseInt(btn.getAttribute('data-remove'), 10);
      if (isNaN(idx)) return;
      cart.splice(idx, 1);
      localStorage.setItem('cart', JSON.stringify(cart));
      location.reload(); // or rerun your rendering function
    });
  });

  // All navigation must be relative for opened as file
  document.getElementById('checkoutBtn')?.addEventListener('click', function() {
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch { cart = []; }

    let address;
    try { address = JSON.parse(sessionStorage.getItem('cart_address')) || {}; } catch { address = {}; }
    const missingAddress = !address.line1 || !address.city || !address.state || !address.zip;

    const errorBox = document.getElementById('checkoutError');
    if (errorBox) errorBox.style.display = 'none';

    if (cart.length === 0) {
      if (errorBox) {
        errorBox.textContent = "Your cart is empty. Please add items before checking out.";
        errorBox.style.display = '';
        window.scrollTo(0, 0);
      } else {
        alert("Your cart is empty. Please add items before checking out.");
      }
      return;
    }
    if (missingAddress) {
      if (errorBox) {
        errorBox.textContent = "Please provide a complete shipping address before checking out.";
        errorBox.style.display = '';
        window.scrollTo(0, 0);
      } else {
        alert("Please provide a complete shipping address before checking out.");
        window.location.href = "address.html";
      }
      return;
    }
    // Proceed to checkout landing page if cart and address are valid
    window.location.href = "checkout/checkout.html";
  });
});