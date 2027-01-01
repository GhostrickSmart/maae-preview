const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const keep = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
const menu = $('.menu'), nav = $('#nav');
const setNav = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'ปิด' : 'เมนู'; };
menu.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) setNav(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); menu.focus(); } });

// ใส่ชื่อแบรนด์ลงบนฉลาก ชื่อยาวแบ่งสองบรรทัดตรงช่วงคำ แล้วย่อให้พอดีป้าย
function words(s) {
  try { return [...new Intl.Segmenter('th', { granularity: 'word' }).segment(s)].map(x => x.segment); }
  catch { return s.split(' ').map(x => x + ' '); }
}
function paint(name) {
  const text = name || 'ชื่อแบรนด์', size = 23;
  for (const t of $$('.lb')) {
    const max = +t.dataset.w, wide = s => { t.textContent = s; return t.getComputedTextLength(); };
    t.style.fontSize = size + 'px';
    let low = wide(text), lines = [text];
    if (low > max * 1.2) {
      const ws = words(text);
      for (let i = 1; i < ws.length; i++) {
        const two = [ws.slice(0, i).join('').trim(), ws.slice(i).join('').trim()];
        if (!two[0] || !two[1]) continue;
        const w = Math.max(wide(two[0]), wide(two[1]));
        if (w < low) { low = w; lines = two; }
      }
    }
    const px = Math.min(lines[1] ? 19 : size, low ? size * max / low : size);
    t.textContent = '';
    lines.forEach((s, i) => {
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      l.textContent = s; l.setAttribute('x', t.getAttribute('x')); l.setAttribute('dy', i ? px * 1.25 : lines[1] ? px * -0.95 : 0); t.append(l);
    });
    t.style.fontSize = px + 'px';
  }
}
const maker = $('#maker');
if (maker) {
  const name = $('#bn'), type = () => new FormData(maker).get('t');
  const show = () => { for (const d of $$('[data-pack]')) d.hidden = d.dataset.pack !== type(); paint(name.value.trim()); };
  name.value = keep.get('brand'); const t0 = keep.get('type'); if (t0) for (const r of maker.t) r.checked = r.value === t0; if (!type()) maker.t[0].checked = true;
  maker.oninput = () => { keep.set('brand', name.value.trim()); keep.set('type', type()); show(); };
  maker.onsubmit = e => { e.preventDefault(); keep.set('brand', name.value.trim()); keep.set('type', type()); location.href = 'contact/'; };
  show(); document.fonts?.ready.then(show);
} else if ($('.lb')) { const p = () => paint(keep.get('brand')); p(); document.fonts?.ready.then(p); }
for (const a of $$('[data-type]')) a.addEventListener('click', () => keep.set('type', a.dataset.type));

const q = $('#quote');
if (q) {
  q.brand.value = keep.get('brand'); q.type.value = keep.get('type'); if (q.type.selectedIndex < 0) q.type.value = '';
  const NEED = { name: 'กรอกชื่อผู้ติดต่อ', reach: 'กรอกเบอร์โทรหรือ LINE ID เพื่อให้ติดต่อกลับได้', type: 'เลือกประเภทสินค้า ถ้ายังไม่แน่ใจเลือก "อื่นๆ" ได้' };
  const mark = (el, msg) => { $(`#${el.id}-e`).textContent = msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
  // กดส่งซ้ำด้วยข้อมูลเดิมได้คำขอเดิม แก้ข้อมูลเมื่อไหร่นับเป็นคำขอใหม่
  let key = crypto.randomUUID(), busy = false; const send = $('#send');
  q.addEventListener('input', e => { key = crypto.randomUUID(); if (e.target.getAttribute('aria-invalid')) mark(e.target, ''); });
  q.onsubmit = async e => {
    e.preventDefault(); if (busy) return; let first;
    for (const k in NEED) { const el = q.elements[k], bad = !el.value.trim(); mark(el, bad ? NEED[k] : ''); if (bad) first ||= el; }
    if (first) return first.focus();
    const v = k => q.elements[k].value.trim(), rows = [['ชื่อผู้ติดต่อ', v('name')], ['ติดต่อกลับ', v('reach')], ['แบรนด์', v('brand') || 'ยังไม่มี'], ['สินค้า', q.type.selectedOptions[0].text], ['จำนวนต่อรอบ', v('qty')], ['สูตร', v('formula')], ...(v('more') ? [['รายละเอียด', v('more')]] : [])];
    const text = 'สนใจให้ผลิตสกินแคร์\n\n' + rows.map(r => r.join(': ')).join('\n');
    $('#text').textContent = text; $('#mail').href = `mailto:maaeherbal@gmail.com?subject=${encodeURIComponent('ขอใบเสนอราคา ' + q.type.selectedOptions[0].text)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    busy = true; send.textContent = 'กำลังส่ง'; send.setAttribute('aria-disabled', 'true');
    let r, d = {}; const body = { clientKey: key }; for (const k of ['name', 'reach', 'brand', 'type', 'qty', 'formula', 'more']) body[k] = v(k);
    try { r = await fetch('../api/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }); d = await r.json(); } catch {}
    busy = false; send.textContent = 'ส่งคำขอ'; send.removeAttribute('aria-disabled');
    if (d.fields) { for (const k in d.fields) if ($(`#${k}-e`)) { mark(q.elements[k], d.fields[k]); first ||= q.elements[k]; } if (first) return first.focus(); }
    const ok = r?.status === 201 && d.no;
    $('#done-h').textContent = ok ? 'ได้รับคำขอแล้ว' : 'หน้านี้ทำไว้ให้ทีมดู';
    $('#done-p').textContent = ok ? `เลขที่คำขอ ${d.no} ทีมจะติดต่อกลับทางที่คุณให้ไว้` : (r?.status === 429 ? 'ส่งหลายครั้งเกินไป รอสักครู่แล้วลองใหม่' : 'คำขอนี้ยังไม่ได้ส่งไปไหน ตอนเปิดจริงจะเข้าหลังบ้านและได้เลขที่คำขอ');
    $('#done-b').hidden = !!ok;
    $('#copied').textContent = ''; $('#empty').hidden = true; $('#done').hidden = false; $('#done').focus(); $('#done').scrollIntoView({ block: 'nearest' });
  };
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#text').textContent); $('#copied').textContent = 'คัดลอกแล้ว นำไปวางใน LINE หรือ Facebook ได้เลย'; } catch { getSelection().selectAllChildren($('#text')); $('#copied').textContent = 'คัดลอกอัตโนมัติไม่ได้ เลือกข้อความไว้ให้แล้ว กดคัดลอกเองได้เลย'; } };
}
