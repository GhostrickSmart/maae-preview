const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const keep = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
const menu = $('.menu'), nav = $('#nav');
const setNav = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) setNav(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); menu.focus(); } });
function words(s) {
  try { return [...new Intl.Segmenter('th', { granularity: 'word' }).segment(s)].map(x => x.segment); }
  catch { return s.split(' ').map(x => x + ' '); }
}
function paint(name) {
  const text = name || 'Your Brand', size = 23;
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
  const NEED = { name: 'Enter your name', reach: 'Enter a phone number, email or LINE ID so we can reply', type: 'Choose a product type. If you are not sure, choose "Other".' };
  const mark = (el, msg) => { $(`#${el.id}-e`).textContent = msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
    q.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) mark(e.target, ''); });
  q.onsubmit = e => {
    e.preventDefault(); let first;
    for (const k in NEED) { const el = q.elements[k], bad = !el.value.trim(); mark(el, bad ? NEED[k] : ''); if (bad) first ||= el; }
    if (first) return first.focus();
    const v = k => q.elements[k].value.trim(), rows = [['Name', v('name')], ['Contact', v('reach')], ['Brand', v('brand') || 'Not yet'], ['Product', q.type.selectedOptions[0].text], ['Quantity per batch', v('qty')], ['Formula', v('formula')], ...(v('more') ? [['Details', v('more')]] : [])];
    const text = 'I would like a skincare manufacturing quote\n\n' + rows.map(r => r.join(': ')).join('\n');
    $('#text').textContent = text; $('#mail').href = `mailto:maaeherbal@gmail.com?subject=${encodeURIComponent('Quote request: ' + q.type.selectedOptions[0].text)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    $('#done-h').textContent = 'Your message is ready to send'; $('#done-p').textContent = 'Open it in your email app, or copy it into LINE, and send it to us.';
    $('#copied').textContent = ''; $('#empty').hidden = true; $('#done').hidden = false; $('#done').focus(); $('#done').scrollIntoView({ block: 'nearest' });
  };
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#text').textContent); $('#copied').textContent = 'Copied. You can paste it into LINE or Facebook.'; } catch { getSelection().selectAllChildren($('#text')); $('#copied').textContent = 'Automatic copying didn’t work. The text is selected, so you can copy it yourself.'; } };
}
