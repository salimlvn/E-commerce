// Lightweight interactive behavior for address page
const storeKey = 'cart_address';

function getEl(id){ return document.getElementById(id); }

function readAddress(){
  return {
    line1: getEl('addrLine1')?.value.trim() || '',
    line2: getEl('addrLine2')?.value.trim() || '',
    city:  getEl('addrCity')?.value.trim()  || '',
    state: getEl('addrState')?.value.trim() || '',
    zip:   getEl('addrZip')?.value.trim()   || ''
  };
}

function writeAddress(a){
  if(a.line1) getEl('addrLine1').value = a.line1;
  if(a.line2) getEl('addrLine2').value = a.line2;
  if(a.city)  getEl('addrCity').value  = a.city;
  if(a.state) getEl('addrState').value = a.state;
  if(a.zip)   getEl('addrZip').value   = a.zip;
}

function showMessage(text, ok=true){
  const msg = getEl('addrMsg');
  msg.textContent = text;
  msg.style.color = ok ? '#9ee6a6' : '#ff8b8b';
}

function updatePreview(a){
  const preview = getEl('preview');
  const text = getEl('previewText');
  const parts = [a.line1, a.line2, `${a.city}${a.city && (a.state || a.zip) ? ',' : ''} ${a.state} ${a.zip}`.trim()];
  text.textContent = parts.filter(Boolean).join(' • ');
  preview.classList.toggle('d-none', !(a.line1 || a.city || a.state || a.zip));
}

function isValid(a){
  let ok = true;

  // Simple client-side checks
  ['addrLine1','addrCity','addrState','addrZip'].forEach(id=>{
    const input = getEl(id);
    const required = id !== 'addrLine2';
    if(required && !input.value.trim()){
      input.classList.add('is-invalid');
      ok = false;
    }else{
      input.classList.remove('is-invalid');
    }
  });

  // Basic ZIP check (4–6 digits)
  const zipOk = /^\d{4,6}$/.test(a.zip);
  if(!zipOk){
    getEl('addrZip').classList.add('is-invalid');
    ok = false;
  }
  return ok;
}

document.addEventListener('DOMContentLoaded', ()=>{
  // Prefill from storage
  const saved = sessionStorage.getItem(storeKey);
  if(saved){
    try{ writeAddress(JSON.parse(saved)); }catch{}
  }
  updatePreview(readAddress());

  // Save
  getEl('addressForm')?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const a = readAddress();
    if(!isValid(a)){
      showMessage('Please fix highlighted fields.', false);
      return;
    }
    sessionStorage.setItem(storeKey, JSON.stringify(a));
    updatePreview(a);
    showMessage('Address saved.');
    // Optionally redirect to cart page after save for a more natural flow:
    // window.location.href = "cart.html";
  });

  // Clear
  getEl('clearAddress')?.addEventListener('click', ()=>{
    ['addrLine1','addrLine2','addrCity','addrState','addrZip'].forEach(id=>{
      const el = getEl(id);
      el.value = '';
      el.classList.remove('is-invalid');
    });
    sessionStorage.removeItem(storeKey);
    updatePreview(readAddress());
    showMessage('Cleared.');
  });

  // Live preview as user types
  ['addrLine1','addrLine2','addrCity','addrState','addrZip'].forEach(id=>{
    getEl(id)?.addEventListener('input', ()=> updatePreview(readAddress()));
  });
});