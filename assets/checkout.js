// Generate a random estimated date 7-14 days from today
function getEstimatedDelivery() {
  const now = new Date();
  const daysToAdd = 7 + Math.floor(Math.random() * 8); // 7–14 days
  now.setDate(now.getDate() + daysToAdd);
  // Format as "Nov 28, 2025"
  return now.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

// Renders the shipping address from sessionStorage, with estimated date
function renderCheckoutAddress() {
  const container = document.getElementById('checkoutAddress');
  if (!container) return;
  let address;
  try { address = JSON.parse(sessionStorage.getItem('cart_address')) || {}; } catch { address = {}; }
  const estContainerId = 'deliveryEstimate';
  let estimateHtml = '';
  const estimate = getEstimatedDelivery();
  estimateHtml = `<div id="${estContainerId}" class="mb-3 text-accent small fw-semibold">
      Estimated delivery: ${estimate}
    </div>`;

  if (!address.line1 && !address.city && !address.state && !address.zip) {
    container.innerHTML = `${estimateHtml}<div class="text-danger">No shipping address provided.</div>`;
    return;
  }
  const parts = [
    address.line1,
    address.line2,
    [address.city, address.state, address.zip].filter(Boolean).join(', ')
  ].filter(Boolean).map(x => `<div>${x}</div>`).join("");
  container.innerHTML = `${estimateHtml}<div>${parts}</div>`;
}

// Renders the chosen products from localStorage
function renderCheckoutProducts() {
  const box = document.getElementById('checkoutProducts');
  if (!box) return;
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch { cart = []; }
  if (!cart.length) {
    box.innerHTML = `<div class="text-danger">No products in cart.</div>`;
    return;
  }

  let overallTotal = 0;
  const productsHtml = cart.map(item => {
    const itemTotal = item.price * (item.qty || 1);
    overallTotal += itemTotal;
    // img path is already expected to be correct (../images/...)
    return `
      <div class="d-flex gap-3 align-items-center mb-3">
        <img src="${item.img}" alt="${item.alt || item.title}" style="width:60px;height:44px;object-fit:cover;border-radius:7px;background:#181818;">
        <div>
          <div class="fw-semibold">${item.title}</div>
          <div class="small text-white-50">${item.subtitle || ""}</div>
          <div class="small text-white-50">Size: <span class="text-white">${item.size}</span> &middot; Quantity: <span class="text-white">${item.qty || 1}</span></div>
          <div class="small fw-bold mt-1">$${item.price} each</div>
          <div class="small text-accent">Item Total: $${itemTotal}</div>
        </div>
      </div>
    `;
  }).join('');

  box.innerHTML = `
    ${productsHtml}
    <div class="d-flex justify-content-start border-top mt-2 pt-3">
      <div class="fw-bold" style="font-size:1.10rem;">
        Overall Total: $${overallTotal}
      </div>
    </div>
  `;
}

// Show/hide card fields based on payment choice
function setupPaymentToggle() {
  const payCard = document.getElementById('payCard');
  const payCOD = document.getElementById('payCOD');
  const cardFields = document.getElementById('cardFields');

  function updateCardFields() {
    if (payCard && payCard.checked) {
      cardFields.style.display = '';
    } else {
      cardFields.style.display = 'none';
    }
  }

  updateCardFields();

  if (payCard) payCard.addEventListener('change', updateCardFields);
  if (payCOD) payCOD.addEventListener('change', updateCardFields);
}

// Enhanced validation logic for the checkout form
function setupCheckoutValidation() {
  const form = document.getElementById('checkoutForm');
  const msg = document.getElementById('checkoutMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;
    // Standard fields
    ['email','firstName','lastName','phone'].forEach(id => {
      const f = document.getElementById(id);
      if (!f.value.trim()) {
        f.classList.add('is-invalid');
        valid = false;
      } else {
        f.classList.remove('is-invalid');
      }
    });

    // Phone validation: 11 digits only (numbers only)
    const phone = document.getElementById('phone');
    const phoneValue = phone.value.replace(/\D/g, '');
    if (phoneValue.length !== 11) {
      phone.classList.add('is-invalid');
      msg.textContent = "Phone number must be exactly 11 digits (numbers only).";
      msg.style.display = '';
      return;
    } else {
      phone.classList.remove('is-invalid');
    }

    // Payment
    let payType = '';
    if (form.payment) {
      payType = form.payment.value;
    }
    if (!payType) {
      valid = false;
      msg.textContent = "Please select a payment method.";
      msg.style.display = '';
      return;
    }

    // Card payment validation if credit/debit selected
    if (payType === "card") {
      const cardName = document.getElementById('cardName');
      const cardNumber = document.getElementById('cardNumber');
      const cardExpiry = document.getElementById('cardExpiry');
      const cardCVC = document.getElementById('cardCVC');
      let cardValid = true;

      [cardName, cardNumber, cardExpiry, cardCVC].forEach(f => f.classList.remove('is-invalid'));

      if (!cardName.value.trim()) {
        cardName.classList.add('is-invalid');
        cardValid = false;
      }
      if (!/^\d{13,19}$/.test(cardNumber.value.replace(/\s+/g,''))) {
        cardNumber.classList.add('is-invalid');
        cardValid = false;
      }
      if (!/^\d{2}\/\d{4}$/.test(cardExpiry.value.trim())) {
        cardExpiry.classList.add('is-invalid');
        cardValid = false;
      }
      if (!/^\d{3,4}$/.test(cardCVC.value.trim())) {
        cardCVC.classList.add('is-invalid');
        cardValid = false;
      }
      if (!cardValid) {
        valid = false;
        msg.textContent = "Please fill out all card details correctly.";
        msg.style.display = '';
        return;
      }
    }

    // All validations passed
    msg.style.display = 'none';
    // Relative path from /pages/checkout/ to success page
    window.location.href = "success.html";
  });
}

// On page load, run everything
document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutAddress();
  renderCheckoutProducts();
  setupPaymentToggle();
  setupCheckoutValidation();
});