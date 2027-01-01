const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const keep = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
const menu = $('.menu'), nav = $('#nav');
const setNav = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? '关闭' : '菜单'; };
menu.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) setNav(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); menu.focus(); } });
function words(s) {
  try { return [...new Intl.Segmenter('th', { granularity: 'word' }).segment(s)].map(x => x.segment); }
  catch { return s.split(' ').map(x => x + ' '); }
}
function paint(name) {
  const text = name || '您的品牌', size = 23;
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
  const NEED = { name: '请填写联系人姓名', reach: '请填写电话、邮箱或 LINE ID，方便我们回复', type: '请选择产品类型。如不确定，可选择其他。' };
  const mark = (el, msg) => { $(`#${el.id}-e`).textContent = msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
    q.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) mark(e.target, ''); });
  q.onsubmit = e => {
    e.preventDefault(); let first;
    for (const k in NEED) { const el = q.elements[k], bad = !el.value.trim(); mark(el, bad ? NEED[k] : ''); if (bad) first ||= el; }
    if (first) return first.focus();
    const v = k => q.elements[k].value.trim(), rows = [['联系人', v('name')], ['联系方式', v('reach')], ['品牌', v('brand') || '暂无'], ['产品', q.type.selectedOptions[0].text], ['每批数量', v('qty')], ['配方', v('formula')], ...(v('more') ? [['补充说明', v('more')]] : [])];
    const text = '我想咨询护肤品代工\n\n' + rows.map(r => r.join(': ')).join('\n');
    $('#text').textContent = text; $('#mail').href = `mailto:maaeherbal@gmail.com?subject=${encodeURIComponent('询价：' + q.type.selectedOptions[0].text)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    $('#done-h').textContent = '内容已生成，请发送给我们'; $('#done-p').textContent = '请在邮件中打开，或复制到 LINE，然后发送给我们。';
    $('#copied').textContent = ''; $('#empty').hidden = true; $('#done').hidden = false; $('#done').focus(); $('#done').scrollIntoView({ block: 'nearest' });
  };
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#text').textContent); $('#copied').textContent = '已复制，可直接粘贴到 LINE 或 Facebook。'; } catch { getSelection().selectAllChildren($('#text')); $('#copied').textContent = '无法自动复制，已为您选中文字，请手动复制。'; } };
}
