const P=JSON.parse(document.getElementById('product-data').textContent);
const $=(s,r=document)=>r.querySelector(s),baht=n=>'฿'+n.toLocaleString('en-US');
// เมนูมือถือ
const mb=$('.menu'),nav=$('#nav'),setNav=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'ปิด':'เมนู'};
mb.onclick=()=>setNav(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))setNav(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setNav(false);mb.focus()}});
// ตะกร้า เก็บไว้ในเครื่องของผู้ใช้ ส่งไปเซิร์ฟเวอร์ตอนกดยืนยันสั่งซื้อ
let cart={};try{cart=JSON.parse(localStorage.getItem('maae-cart'))||{}}catch{}
const dlg=$('#bag'),find=k=>{const[s,i]=k.split('|'),p=P.find(x=>x.slug===s);return p&&p.sizes[i]?{p,z:p.sizes[i]}:null};
for(const k in cart)if(!find(k)||!(cart[k]>0))delete cart[k];
function draw(){
  const ks=Object.keys(cart);let sum=0,n=0;const ul=$('.bag-list');ul.replaceChildren();
  for(const k of ks){const{p,z}=find(k),q=cart[k];sum+=z.price*q;n+=q;
    const li=document.createElement('li');
    li.innerHTML=`${p.img?`<img class="thumb" src="${p.img}" width="76" height="92" alt="">`:'<span class="thumb"></span>'}<div><h3></h3><span></span></div><strong>${baht(z.price*q)}</strong><div class="qty"><button type="button" data-k="${k}" data-d="-1">−</button><output>${q}</output><button type="button" data-k="${k}" data-d="1">+</button></div><button type="button" class="x" data-k="${k}" data-d="0">ลบออก</button>`;
    $('h3',li).textContent=p.th;$('span',li).textContent=z.name;
    const b=li.querySelectorAll('.qty button');b[0].setAttribute('aria-label','ลดจำนวน '+p.th);b[1].setAttribute('aria-label','เพิ่มจำนวน '+p.th);ul.append(li)}
  ul.hidden=$('.bag-end').hidden=!ks.length;$('.bag-empty').hidden=!!ks.length;
  $('#sum').textContent=baht(sum);$('.bag b').textContent=n;$('.bag').setAttribute('aria-label',`ตะกร้า ${n} ชิ้น`);
  try{localStorage.setItem('maae-cart',JSON.stringify(cart))}catch{}
  document.dispatchEvent(new Event('cart'));
}
$('.bag').onclick=()=>dlg.showModal();
dlg.onclick=e=>{const b=e.target.closest('[data-k]');
  if(b){const k=b.dataset.k,d=+b.dataset.d;cart[k]=d?Math.min(99,cart[k]+d):0;if(!cart[k])delete cart[k];draw();
    const again=$(`[data-k="${k}"][data-d="${d}"]`,dlg)||$('.close',dlg);again.focus()}
  else if(e.target===dlg||e.target.closest('.close,.bag-empty a'))dlg.close()};
document.querySelectorAll('.buy').forEach(f=>{
  const out=$('.price',f),q=$('.qty output',f);
  f.onchange=()=>{out.textContent=baht(find(f.dataset.slug+'|'+new FormData(f).get('size')).z.price)};
  if(q)$('.qty',f).onclick=e=>{const b=e.target.closest('button');if(b)q.textContent=Math.max(1,Math.min(99,+q.textContent+ +b.dataset.q))};
  f.onsubmit=e=>{e.preventDefault();add(f.dataset.slug+'|'+(new FormData(f).get('size')||0),q?+q.textContent:1)}});
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(b.dataset.add+'|0',1));
function add(k,n){cart[k]=Math.min(99,(cart[k]||0)+n);draw();dlg.showModal()}
draw();
