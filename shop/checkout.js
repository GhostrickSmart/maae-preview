// หน้าสั่งซื้อ: ราคาที่แสดงมาจากหน้าเว็บ แต่เซิร์ฟเวอร์คิดยอดจริงเองเสมอ
(() => {
  const form = $('#checkout'), alertBox = $('#form-e'), go = $('#go');
  let shop = null, busy = false, last = null;
  const lines = () => Object.keys(cart).map(k => { const { p, z } = find(k), [slug, i] = k.split('|'); return { slug, size: +i, qty: cart[k], th: p.th, name: z.name, sum: z.price * cart[k] }; });
  const sub = () => lines().reduce((s, l) => s + l.sum, 0), fee = () => shop?.freeShippingFrom != null && sub() >= shop.freeShippingFrom ? 0 : shop?.shippingFee ?? 0;
  const total = () => sub() + fee();
  function fail(text) { alertBox.textContent = text; alertBox.hidden = false; alertBox.focus(); }
  function render() {
    const ls = lines(), ul = $('#lines'); ul.replaceChildren();
    $('#empty').hidden = !!ls.length || busy; form.hidden = !ls.length && !busy;
    try { $('#last').hidden = !localStorage.getItem('maae-order'); } catch {}
    if (!ls.length) return;
    for (const l of ls) { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'), c = document.createElement('small'); a.textContent = l.th; b.textContent = baht(l.sum); c.textContent = `${l.name ? l.name + ' ' : ''}จำนวน ${l.qty}`; li.append(a, b, c); ul.append(li); }
    $('#c-sub').textContent = baht(sub());
    const ship = $('#c-ship'); ship.replaceChildren();
    if (shop && shop.shippingFee == null) { const w = document.createElement('span'); w.className = 'wait'; w.textContent = 'รอกำหนด ตอนนี้คิด ฿0'; ship.append(w); } else ship.textContent = shop ? (fee() ? baht(fee()) : 'ฟรี') : '-';
    $('#c-free').hidden = !(fee() && shop?.freeShippingFrom != null); if (shop?.freeShippingFrom != null) $('#c-free').textContent = `ส่งฟรีเมื่อซื้อครบ ${baht(shop.freeShippingFrom)}`;
    $('#c-total').textContent = baht(total());
  }
  document.addEventListener('cart', render); render();
  fetch('api/shop').then(r => { if (!r.ok) throw 0; return r.json(); }).then(s => {
    shop = s; for (const p of s.provinces) $('#province').add(new Option(p, p)); render();
  }).catch(() => { go.disabled = true; alertBox.textContent = 'ระบบสั่งซื้อยังไม่พร้อม กรุณาโหลดหน้านี้ใหม่ หรือสั่งซื้อทาง Shopee'; alertBox.hidden = false; });

  function showFields(f) {
    let first; for (const el of form.querySelectorAll('.field input,.field select')) { const msg = f[el.name] || ''; $(`#${el.name}-e`).textContent = msg; if (msg) { el.setAttribute('aria-invalid', 'true'); first ||= el; } else el.removeAttribute('aria-invalid'); }
    return first;
  }
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); $(`#${e.target.name}-e`).textContent = ''; } });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy || !shop) return;
    const { kind, ...customer } = Object.fromEntries(new FormData(form)), order = { items: lines().map(({ slug, size, qty }) => ({ slug, size, qty })), customer, expectedTotal: Math.round(total() * 100) };
    // ข้อมูลเดิมใช้รหัสเดิม กดซ้ำหรือเน็ตหลุดจึงไม่ได้ออเดอร์ซ้ำ
    const same = JSON.stringify(order); if (last?.same !== same) last = { same, key: [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('') };
    busy = true; go.disabled = true; go.textContent = 'กำลังสร้างออเดอร์'; alertBox.hidden = true; showFields({});
    try {
      const r = await fetch('api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...order, clientKey: last.key }) }), d = await r.json();
      if (!r.ok) { const el = showFields(d.fields || {}); fail(d.message); el?.focus(); return; }
      try { localStorage.setItem('maae-order', d.token); sessionStorage.setItem('maae-pay', kind); } catch {}
      for (const k in cart) delete cart[k]; draw();
      location.href = 'order#' + d.token; return;
    } catch { fail('ส่งออเดอร์ไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วกดยืนยันอีกครั้ง ระบบจะไม่สร้างออเดอร์ซ้ำ'); }
    finally { if (Object.keys(cart).length) { busy = false; go.disabled = false; go.textContent = 'ยืนยันสั่งซื้อ'; } }
  });
  // กดย้อนกลับมาหน้านี้หลังสั่งแล้ว
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
