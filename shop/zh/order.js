(() => {
  const FEE = 50, FREE = 1500;
  const lines = () => Object.keys(cart).map(k => { const { p, z } = find(k); return { name: p.th, also: p.en && p.en !== p.th ? ' ' + p.en : '', size: z.name, qty: cart[k], sum: z.price * cart[k] }; });
  function render() {
    const ls = lines(), ul = $('#lines'); ul.replaceChildren();
    $('#empty').hidden = !!ls.length; $('#order').hidden = !ls.length; if (!ls.length) return;
    for (const l of ls) { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'), c = document.createElement('small'); a.textContent = l.name; b.textContent = baht(l.sum); c.textContent = (l.size ? l.size + ' ' : '') + '数量 ' + l.qty; li.append(a, b, c); ul.append(li); }
    const sub = ls.reduce((s, l) => s + l.sum, 0), fee = sub >= FREE ? 0 : FEE, ship = fee ? baht(fee) : '免运费';
    $('#c-sub').textContent = baht(sub); $('#c-ship').textContent = ship; $('#c-total').textContent = baht(sub + fee);
    $('#c-free').hidden = !fee; $('#c-free').textContent = `泰国境内满 ${baht(FREE)} 免运费`;
    const text = ['您好，我想订购：', '', ...ls.map(l => `${l.name}${l.also}${l.size ? ' ' + l.size : ''} × ${l.qty} = ${baht(l.sum)}`), '', '商品小计' + ': ' + baht(sub), '泰国境内运费' + ': ' + ship, '合计' + ': ' + baht(sub + fee)].join('\n');
    $('#text').textContent = text; $('#copied').textContent = '';
    $('#mail').href = `mailto:maaeherbal@gmail.com?subject=${encodeURIComponent('Maae Herbal 订单')}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  }
  document.addEventListener('cart', render); render();
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#text').textContent); $('#copied').textContent = '已复制，可直接粘贴到 LINE。'; } catch { getSelection().selectAllChildren($('#text')); $('#copied').textContent = '无法自动复制，已为您选中文字，请手动复制。'; } };
})();
