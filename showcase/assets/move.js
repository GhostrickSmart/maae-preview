// เมนู และการเคลื่อนไหวตามการเลื่อนจอ ทุกเบราว์เซอร์ใช้ตัวเดียวกัน ถ้าเครื่องตั้งให้ลดการเคลื่อนไหว จะอยู่นิ่ง
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement, mb = $('.menu'), nav = $('#nav');
  const set = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? mb.dataset.open : mb.dataset.shut; };
  mb.onclick = () => set(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.closest('a')) set(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); mb.focus(); } });

  const calm = matchMedia('(prefers-reduced-motion:reduce)'), stage = $('.stage'), clamp = x => Math.min(1, Math.max(0, x)), out = x => 1 - (1 - x) ** 3;
  const items = [...document.querySelectorAll('[data-m]')].map(e => ({ e }));
  let vh = 1, stageH = 1, y = scrollY, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, last = 0;
  const measure = () => {
    vh = innerHeight; if (stage) stageH = Math.max(1, stage.offsetHeight - vh);
    for (const i of items) { let t = 0, n = i.e; while (n) { t += n.offsetTop; n = n.offsetParent; } i.top = t; i.h = i.e.offsetHeight; i.p = i.i = -1; }
  };
  const paint = () => {
    const end = y + vh;
    for (const i of items) {
      if (i.top > end + vh * .3 || i.top + i.h < y - vh * .3) { if (i.i < 0) { i.i = i.top > y ? 0 : 1; i.e.style.setProperty('--i', i.i); } continue; }
      const p = clamp((end - i.top) / (vh + i.h)), n = out(clamp((end - i.top - vh * .04) / (vh * .34)));
      if (Math.abs(p - i.p) > .0005) i.e.style.setProperty('--p', (i.p = p).toFixed(4));
      if (Math.abs(n - i.i) > .0005) i.e.style.setProperty('--i', (i.i = n).toFixed(4));
    }
    if (stage && y < stageH + vh * 1.2) {
      const s = clamp(y / stageH), st = stage.style;
      st.setProperty('--h', s.toFixed(4)); st.setProperty('--o', out(clamp((s - .3) / .62)).toFixed(4)); st.setProperty('--t', (Math.sin(s * Math.PI) * -11).toFixed(2));
      st.setProperty('--mx', mx.toFixed(3)); st.setProperty('--my', my.toFixed(3));
    }
  };
  // ไล่ตามตำแหน่งจริงแบบนุ่มๆ แล้วหยุดทำงานเมื่อนิ่ง
  const tick = now => {
    const k = 1 - Math.exp(-Math.min(64, now - last || 16) / 85); last = now;
    y += (scrollY - y) * k; mx += (tx - mx) * k * .6; my += (ty - my) * k * .6;
    const more = Math.abs(scrollY - y) > .4 || Math.abs(tx - mx) + Math.abs(ty - my) > .004; if (!more) y = scrollY;
    paint(); raf = more ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const reset = () => { measure(); y = scrollY; paint(); }, on = { passive: true };
  const start = () => {
    root.classList.add('move'); reset();
    addEventListener('scroll', wake, on); addEventListener('load', reset); document.fonts?.ready.then(reset);
    new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
    if (stage && matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { if (scrollY < vh * 1.5) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; wake(); } }, on);
  };
  if (!calm.matches) start();
  calm.onchange = () => location.reload();
})();
