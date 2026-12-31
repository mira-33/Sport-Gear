// ---------- Data ----------
// [name, category, sport, brand, price, old price, icon, sizes]
const shoeSizes = ['6', '7', '8', '9', '10'], wearSizes = ['S', 'M', 'L', 'XL'];
const raw = [
  ['Running Shoes','Footwear','Running','Stride',2999,3999,'👟',shoeSizes],
  ['Football Cleats','Footwear','Football','Kickoff',2499,0,'👟',shoeSizes],
  ['Basketball Shoes','Footwear','Basketball','Hoops',3999,4999,'👟',shoeSizes],
  ['Training Shoes','Footwear','Gym','Stride',2799,0,'👟',shoeSizes],
  ['Casual Sneakers','Footwear','Casual','Stride',1999,0,'👟',shoeSizes],
  ['Jerseys & Kits','Apparel','Football','Kickoff',899,1199,'👕',wearSizes],
  ['Training Top','Apparel','Gym','Flex',699,0,'👕',wearSizes],
  ['Shorts & Pants','Apparel','Running','Flex',799,0,'🩳',wearSizes],
  ['Jacket & Hoodie','Apparel','Running','Stride',1899,2399,'🧥',wearSizes],
  ['Compression Wear','Apparel','Gym','Flex',999,0,'🎽',wearSizes],
  ['Dumbbells & Kettlebells','Gym Equipment','Gym','IronCo',2199,0,'🏋️'],
  ['Resistance Bands','Gym Equipment','Gym','Flex',499,699,'➰'],
  ['Yoga Mat','Gym Equipment','Gym','Flex',799,0,'🧘'],
  ['Bench Press','Gym Equipment','Gym','IronCo',8999,10999,'🏋️'],
  ['Pull-up Bar','Gym Equipment','Gym','IronCo',1499,0,'💪'],
  ['Football','Team Sports','Football','Kickoff',999,1299,'⚽'],
  ['Basketball','Team Sports','Basketball','Hoops',1099,0,'🏀'],
  ['Cricket Bat & Ball','Team Sports','Cricket','Crease',2499,2999,'🏏'],
  ['Tennis Racket','Team Sports','Tennis','Ace',3299,0,'🎾'],
  ['Sports Bag','Accessories','Gym','Flex',1199,0,'🎒'],
  ['Protective Gear','Accessories','Cricket','Crease',1599,0,'🧤']
];
const products = raw.map(([name, cat, sport, brand, price, was, icon, sizes], i) =>
  ({ id: i + 1, name, cat, sport, brand, price, was, icon, sizes: sizes || [] }));

// ---------- State ----------
const load = () => { try { return JSON.parse(localStorage.getItem('sportgear')); } catch { return null; } };
const state = load() || { cart: [], wish: [], orders: [], addresses: [], reviews: {}, user: null };
const save = () => { try { localStorage.setItem('sportgear', JSON.stringify(state)); } catch {} };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => '₹' + n.toLocaleString('en-IN');
const find = id => products.find(p => p.id === +id);
const subtotal = () => state.cart.reduce((t, i) => t + find(i.id).price * i.qty, 0);
const shipping = () => subtotal() >= 2000 ? 0 : 99;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t.timer);
  t.timer = setTimeout(() => t.classList.remove('show'), 2000);
}

// ---------- Components ----------
const card = p => `<article class="card">
  <a class="pic" href="#product-${p.id}" aria-label="${p.name}">${p.icon}</a>
  <h3><a href="#product-${p.id}">${p.name}</a></h3>
  <span>${p.brand}, ${p.sport}</span>
  <span class="price">${money(p.price)} ${p.was ? `<del>${money(p.was)}</del>` : ''}</span>
  <a class="btn" href="#product-${p.id}">View product</a>
</article>`;
const grid = list => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<p>No products match. Try clearing a filter.</p>';
const options = (name, values, chosen, label = name) => `<select name="${name}" aria-label="${label}"><option value="">${label}</option>${values.map(v => `<option ${v === chosen ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
const unique = key => [...new Set(products.flatMap(p => p[key]))];
const summary = () => `<div class="box"><h3>Order summary</h3>
  ${state.cart.map(i => `<div class="line"><span>${find(i.id).name} ${i.size} × ${i.qty}</span><span>${money(find(i.id).price * i.qty)}</span></div>`).join('')}
  <p>Subtotal: ${money(subtotal())}<br>Shipping: ${money(shipping())}</p>
  <p class="price">Total: ${money(subtotal() + shipping())}</p></div>`;

// ---------- Pages ----------
let query = '';
const pages = {
  home: () => `<section class="hero"><h1>Play harder.<br>Train smarter.</h1>
    <p>Gear for football, cricket, running and the gym. Free shipping over ₹2,000.</p>
    <a class="btn" href="#shop">Shop all gear</a></section>
    <h2>Categories</h2><div class="row">${unique('cat').map(c => `<a class="btn alt" href="#shop-${c}">${c}</a>`).join('')}</div>
    <h2>Featured products</h2>${grid([1, 16, 18, 19].map(find))}
    <h2>Deals</h2>${grid(products.filter(p => p.was).slice(0, 4))}`,

  shop: cat => `<h1>${cat && unique('cat').includes(cat) ? cat : 'All products'}</h1>
    <form id="filters" class="filters">
      ${options('cat', unique('cat'), cat, 'Any category')}${options('brand', unique('brand'), '', 'Any brand')}${options('sport', unique('sport'), '', 'Any sport')}${options('sizes', unique('sizes'), '', 'Any size')}
      <input name="max" type="number" min="0" placeholder="Max price" aria-label="Maximum price">
    </form><div id="results"></div>`,

  product: id => {
    const p = find(id);
    if (!p) return '<h1>Product not found</h1><a href="#shop">Browse products</a>';
    const reviews = state.reviews[p.id] || [];
    const avg = reviews.length ? (reviews.reduce((t, r) => t + r.stars, 0) / reviews.length).toFixed(1) + ' / 5' : 'No ratings yet';
    return `<div class="two"><div class="pic big">${p.icon}</div><div>
      <h1>${p.name}</h1><p>★ ${avg}</p><p class="price">${money(p.price)} ${p.was ? `<del>${money(p.was)}</del>` : ''}</p>
      <p>${p.brand} ${p.name.toLowerCase()} for ${p.sport.toLowerCase()}. Built for regular training and match use.</p>
      <div class="row">${p.sizes.length ? options('size', p.sizes, '', 'Select size') : ''}
      <button class="btn" data-a="add" data-id="${p.id}">Add to cart</button>
      <button class="btn alt" data-a="wish" data-id="${p.id}">${state.wish.includes(p.id) ? 'Remove from wishlist' : 'Add to wishlist'}</button></div></div></div>
      <h2>Reviews</h2>${reviews.map(r => `<p class="box">${'★'.repeat(r.stars)} ${esc(r.text)}</p>`).join('')}
      <form id="review" class="form" data-id="${p.id}">${options('stars', ['5','4','3','2','1'], '', 'Star rating').replace('<select', '<select required')}
      <textarea name="text" required placeholder="Your review"></textarea><button class="btn">Post review</button></form>
      <h2>Related products</h2>${grid(products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4))}`;
  },

  cart: () => !state.cart.length ? '<h1>Your cart is empty</h1><a class="btn" href="#shop">Find some gear</a>' :
    `<h1>Shopping cart</h1>${state.cart.map((i, n) => `<div class="line">
      <span>${find(i.id).icon} <b>${find(i.id).name}</b> ${i.size}</span>
      <span><button class="btn alt" data-a="qty" data-n="${n}" data-d="-1" aria-label="Decrease">−</button> ${i.qty}
      <button class="btn alt" data-a="qty" data-n="${n}" data-d="1" aria-label="Increase">+</button></span>
      <span>${money(find(i.id).price * i.qty)}</span>
      <button class="btn alt" data-a="remove" data-n="${n}">Remove</button></div>`).join('')}
      <p class="price">Subtotal: ${money(subtotal())}</p><a class="btn" href="#checkout">Go to checkout</a>`,

  checkout: () => !state.cart.length ? pages.cart() : !state.user ? pages.login() :
    `<h1>Checkout</h1><div class="two"><form id="order" class="form">
      <input name="name" required placeholder="Full name">
      <textarea name="address" required placeholder="Shipping address">${esc(state.addresses[0] || '')}</textarea>
      <input name="pin" required pattern="[0-9]{6}" placeholder="6-digit PIN code">
      <select name="pay" aria-label="Payment method"><option>Cash on delivery</option><option>UPI (simulated)</option><option>Card (simulated)</option></select>
      <p>Demo only: never enter real payment details.</p>
      <button class="btn">Place order</button></form>${summary()}</div>`,

  account: () => {
    if (!state.user) return pages.login();
    const stages = ['Order placed', 'Shipped', 'Out for delivery', 'Delivered'];
    const orders = state.orders.map(o => {
      // Simulated tracking: moves one stage every minute
      const s = Math.min(3, Math.floor((Date.now() - o.id) / 60000));
      return `<div class="box"><b>Order #${o.id}</b><br>${o.items}<br>${money(o.total)}, ${o.pay}<br>Status: ${stages[s]}</div>`;
    }).join('') || '<p>No orders yet.</p>';
    return `<h1>My account</h1><p>${esc(state.user.name)}, ${esc(state.user.email)}</p>
      <button class="btn alt" data-a="logout">Log out</button>
      <h2>Order history and tracking</h2>${orders}
      <h2>Saved addresses</h2>${state.addresses.map(a => `<p class="box">${esc(a)}</p>`).join('') || '<p>Saved when you place an order.</p>'}
      <h2>Wishlist</h2>${state.wish.length ? grid(state.wish.map(find)) : '<p>Your wishlist is empty.</p>'}`;
  },

  login: () => `<h1>Login or register</h1><p>Simulated sign-in. Do not use a real password.</p>
    <form id="login" class="form"><input name="name" required placeholder="Name">
    <input name="email" type="email" required placeholder="Email">
    <input type="password" required minlength="6" placeholder="Password (6+ characters)">
    <button class="btn">Continue</button></form>`,

  about: () => `<h1>About us</h1><p>SportGear started with a simple idea: good equipment should be easy to find and fairly priced.</p>
    <h2>Our mission</h2><p>Help every player, from first-timers to team captains, get the right gear.</p>
    <h2>Our team</h2><div class="row"><div class="box">Product team</div><div class="box">Web team</div><div class="box">Customer support</div></div>`,

  contact: () => `<h1>Contact us</h1><div class="two"><div class="box"><p>Location: Chennai, Tamil Nadu<br>Phone: +91 00000 00000<br>Email: hello@sportgear.example</p></div>
    <form id="message" class="form"><input required placeholder="Name"><input type="email" required placeholder="Email">
    <textarea required placeholder="Message"></textarea><button class="btn">Send message</button></form></div>`
};

// ---------- Filtering and routing ----------
function filterProducts() {
  const f = Object.fromEntries(new FormData($('#filters')));
  const q = query.toLowerCase();
  $('#results').innerHTML = grid(products.filter(p =>
    `${p.name} ${p.cat} ${p.sport} ${p.brand}`.toLowerCase().includes(q) &&
    (!f.cat || p.cat === f.cat) && (!f.brand || p.brand === f.brand) &&
    (!f.sport || p.sport === f.sport) && (!f.sizes || p.sizes.includes(f.sizes)) &&
    (!f.max || p.price <= +f.max)));
}

function render() {
  const [page, ...rest] = decodeURIComponent(location.hash.slice(1) || 'home').split('-');
  $('#app').innerHTML = (pages[page] || pages.home)(rest.join('-'));
  if (page === 'shop') filterProducts();
  $('#count').textContent = state.cart.reduce((t, i) => t + i.qty, 0);
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
}
const go = hash => location.hash === hash ? render() : (location.hash = hash);

// ---------- Events ----------
window.addEventListener('hashchange', () => {
  if (!location.hash.startsWith('#shop')) query = '';
  render();
  window.scrollTo(0, 0);
});

document.addEventListener('click', e => {
  if (e.target.id === 'menu') {
    e.target.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, id, n, d } = b.dataset;
  if (a === 'add') {
    const p = find(id), size = $('select[name=size]')?.value || '';
    if (p.sizes.length && !size) return toast('Select a size first');
    const item = state.cart.find(i => i.id === p.id && i.size === size);
    item ? item.qty++ : state.cart.push({ id: p.id, size, qty: 1 });
    toast('Added to cart');
  }
  if (a === 'wish') state.wish = state.wish.includes(+id) ? state.wish.filter(x => x !== +id) : [...state.wish, +id];
  if (a === 'qty') state.cart[n].qty = Math.max(1, state.cart[n].qty + +d);
  if (a === 'remove') state.cart.splice(n, 1);
  if (a === 'logout') state.user = null;
  save();
  render();
});

document.addEventListener('input', e => { if (e.target.closest('#filters')) filterProducts(); });

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, data = Object.fromEntries(new FormData(form));
  if (form.id === 'search') { query = data.q.trim(); return go('#shop'); }
  if (form.id === 'filters') return;
  if (form.id === 'login') { state.user = { name: data.name, email: data.email }; toast('Signed in'); }
  if (form.id === 'review') (state.reviews[form.dataset.id] ||= []).push({ stars: +data.stars, text: data.text });
  if (form.id === 'message') { form.reset(); return toast('Message sent (demo)'); }
  if (form.id === 'order') {
    const address = data.address.replace(`, PIN ${data.pin}`, '') + `, PIN ${data.pin}`;
    if (!state.addresses.includes(address)) state.addresses.unshift(address);
    state.orders.unshift({ id: Date.now(), pay: data.pay, total: subtotal() + shipping(),
      items: state.cart.map(i => `${find(i.id).name} × ${i.qty}`).join(', ') });
    state.cart = [];
    save();
    toast('Order placed');
    return go('#account');
  }
  save();
  // After signing in, stay on checkout; otherwise open the account page
  if (form.id === 'login' && location.hash === '#login') return go('#account');
  render();
});

render();
