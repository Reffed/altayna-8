/* Алтайна — демо-концепт №2. Корзина, кабинет и бонусы — в браузере (localStorage), без сервера и оплаты. */
const store = {
  get(k, d) { try { const v = localStorage.getItem('alt2_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('alt2_' + k, JSON.stringify(v)); } catch (e) {} },
};
const $ = s => document.querySelector(s);
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const byId = id => PRODUCTS.find(p => p.id === id);
const lineOf = id => LINES.find(l => l.id === id);
const qs = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const user = () => store.get('user', null);

// бонусы
const LEVELS = [{ name: 'Росток', from: 0, pct: 5 }, { name: 'Кедр', from: 15000, pct: 7 }, { name: 'Белуха', from: 40000, pct: 10 }];
const WELCOME = 300, MAX_SHARE = 0.3, FREE_SHIP = 2500, SHIP = 300;
const levelOf = s => [...LEVELS].reverse().find(l => s >= l.from);
const nextLevel = s => LEVELS.find(l => l.from > s);

const cart = {
  items() { return store.get('cart', []); },
  save(i) { store.set('cart', i); const c = $('#cartCount'); if (c) c.textContent = this.count(); },
  add(id, q = 1) { const i = this.items(); const x = i.find(a => a.id === id); x ? x.q += q : i.push({ id, q }); this.save(i); },
  setQ(id, q) { let i = this.items(); if (q <= 0) i = i.filter(a => a.id !== id); else i.find(a => a.id === id).q = q; this.save(i); },
  count() { return this.items().reduce((s, a) => s + a.q, 0); },
  sum() { return this.items().reduce((s, a) => s + (byId(a.id)?.price || 0) * a.q, 0); },
};
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
function addToCart(id, q = 1) { cart.add(id, q); const p = byId(id); toast('В корзине: ' + p.name + ' · ' + lineOf(p.line).short); }

// ---------- иллюстрации в стиле упаковки (горы + закат) ----------
function rand(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function ridge(seed, w, h, base, amp, n) {
  const r = rand(seed); let d = `M0 ${h} L0 ${base}`;
  for (let i = 0; i <= n; i++) d += ` L${((w / n) * i).toFixed(0)} ${(base - amp * (0.3 + r() * 0.7)).toFixed(0)}`;
  return d + ` L${w} ${h} Z`;
}
const COVERS = {
  lake:    { sky: ['#BFE3F2', '#FCE7D2'], sun: '#F4A15D', m: ['#A9CBE0', '#6FA4CB', '#3F78AE', '#2F5FA0'], water: '#7CC6D8' },
  village: { sky: ['#F9D7C9', '#FDF0E3'], sun: '#D34C59', m: ['#E8B3B0', '#D98A8E', '#B85466', '#7E3349'], field: '#C94A4A' },
  river:   { sky: ['#CDEFE9', '#F4F7E6'], sun: '#F0C35E', m: ['#A9DCCF', '#73BFAE', '#3F9A86', '#2C6E5E'], water: '#5ED0C8' },
  road:    { sky: ['#FBD9B5', '#FCEFE0'], sun: '#E9823A', m: ['#E6B996', '#C98D6A', '#9C6347', '#5E3E30'], road: true },
  peak:    { sky: ['#C9D9F2', '#EEF1FA'], sun: '#FFFFFF', m: ['#B7C3E6', '#9485BC', '#6B5E9E', '#40386E'], snow: true },
  field:   { sky: ['#E9F3C8', '#FBF6E2'], sun: '#F0B85E', m: ['#C9DB8C', '#A6BE45', '#90A722', '#5B7A24'], field: '#E7D9A8' },
};
function cover(kind, uid) {
  const P = COVERS[kind] || COVERS.lake, W = 800, H = 500, g = 'g' + kind + uid;
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Иллюстрация в стиле упаковки Алтайны"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#${g})"/><circle cx="430" cy="250" r="80" fill="${P.sun}" opacity=".9"/>`;
  if (P.snow) s += `<path d="M160 500 L360 140 L410 200 L470 110 L700 500Z" fill="#7C70AA"/><path d="M360 140 L332 192 L360 180 L384 206 L410 200 L440 160 L470 110 L498 160 L520 176 L470 168 L440 190 L410 200Z" fill="#fff"/>`;
  P.m.forEach((c, i) => { s += `<path d="${ridge(7 + i * 11 + kind.length * 3, W, H, 270 + i * 58, 120 - i * 16, 8 + i * 3)}" fill="${c}" ${P.snow && i < 2 ? 'opacity=".6"' : ''}/>`; });
  if (P.water) s += `<path d="M300 500 C 360 470, 330 445, 400 430 C 470 418, 440 400, 420 392 L 470 392 C 520 410, 520 440, 470 455 C 420 470, 470 490, 520 500Z" fill="${P.water}"/>`;
  if (P.road) s += `<path d="M420 395 C 380 430, 480 450, 430 500 L 520 500 C 540 450, 450 425, 432 395Z" fill="#E9D3BC"/>`;
  if (P.field) for (let i = 0; i < 26; i++) { const x = 40 + i * 30 + (i % 3) * 6, y = 455 + (i % 4) * 10; s += `<circle cx="${x}" cy="${y}" r="${kind === 'village' ? 7 : 4}" fill="${P.field}"/>`; }
  return s + '</svg>';
}

// ---------- шапка / подвал ----------
function layout() {
  const page = document.body.dataset.nav || document.body.dataset.page, home = page === 'home';
  const nav = [['catalog', 'Магазин', 'catalog.html'], ['lines', 'Линейки', 'index.html#lines'], ['journal', 'Журнал об Алтае', 'journal.html'], ['about', 'О бренде', 'index.html#story'], ['bonus', 'Бонусы', 'index.html#bonus']];
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="header ${home ? 'float' : 'solid'}"><div class="wrap"><div class="bar">
    <a class="logo" href="index.html">${home ? '<img src="img/logo-white.png" alt="Алтайна">' : '<img class="lg-w" src="img/logo-white.png" alt="Алтайна"><img class="lg-b" src="img/logo-blue.png" alt="Алтайна">'}</a>
    <nav class="nav" id="nav">${nav.map(([k, t, h]) => `<a href="${h}" class="${k === page ? 'active' : ''}">${t}</a>`).join('')}</nav>
    <div class="icons">
      <a class="pill" href="account.html" aria-label="Личный кабинет">👤 <span class="lbl">${user() ? esc(user().name.split(' ')[0]) : 'Войти'}</span></a>
      <a class="pill" href="cart.html" aria-label="Корзина">🧺 <span class="lbl">Корзина</span><span class="count" id="cartCount">0</span></a>
    </div>
    <button class="burger" aria-label="Меню" onclick="document.getElementById('nav').classList.toggle('open')">☰</button>
  </div></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="footer"><div class="wrap"><div class="cols">
    <div><img src="img/logo-white.png" alt="Алтайна" style="height:44px"><p style="margin-top:16px;max-width:36ch">Позвольте природе Алтая позаботиться о вас.</p></div>
    <div><h4>Магазин</h4>${LINES.map(l => `<a href="catalog.html?line=${l.id}">${l.short}</a>`).join('')}</div>
    <div><h4>Журнал</h4><a href="journal.html">Все статьи</a><a href="index.html#map">Карта Алтая</a><a href="article.html?id=tour">Как поехать самому</a></div>
    <div><h4>Контакты</h4><a href="mailto:info@алтайна.рф">info@алтайна.рф</a><a href="tel:+79831743434">+7 983 174-34-34</a><p style="font-size:.85rem;margin-top:8px">Алтайский край, Первомайский район, с. Фирсово</p></div>
  </div><div class="bottom">© 2026 Алтайна · демо-концепт сайта${typeof PHOTOS !== 'undefined' ? `<details class="credits"><summary>Фото Алтая — Wikimedia Commons</summary>${Object.values(PHOTOS).map(p => `<a href="${p.url}" target="_blank" rel="noopener">${p.ru} — ${esc(p.author)}, ${p.license}</a>`).join('')}</details>` : ''}</div></div></footer><div class="toast" id="toast"></div>`);
  cart.save(cart.items());
  const fixTop = () => { const h = document.querySelector('.header.float'); if (h) h.style.top = '0px'; };
  fixTop(); addEventListener('resize', fixTop);
}

function card(p) {
  const l = lineOf(p.line);
  return `<article class="card" style="--c:${l.color};--tint:${l.tint}">
    ${p.hit ? '<span class="tag">Хит</span>' : ''}
    <a class="pic" href="product.html?id=${p.id}"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="body"><span class="line-name">${l.short}</span>
      <a class="title" href="product.html?id=${p.id}">${esc(p.name)}</a><span class="vol">${p.vol}</span>
      <div class="row"><span class="price">${rub(p.price)}</span><button class="add" aria-label="В корзину" onclick="addToCart('${p.id}')">+</button></div>
    </div></article>`;
}
const COVER_PHOTO = { tour: 'teletskoe-shore', kalina: 'maralnik-river', katun: 'katun-storm', chuysky: 'night-range', belukha: 'belukha-akkem' };
function coverOf(p, uid) { const f = typeof PHOTOS !== 'undefined' && COVER_PHOTO[p.id]; return f ? `<img src="img/photo/${f}.webp" alt="${PHOTOS[f].ru}" loading="lazy">` : cover(p.cover, uid); }
function postCard(p, i = 0) {
  return `<a class="post" href="article.html?id=${p.id}"><div class="cover">${coverOf(p, 'c' + i)}</div>
    <span class="rub">${p.rubric}</span><h3>${esc(p.title)}</h3><span class="meta">${p.date} · ${p.read}</span></a>`;
}
function carouselBtns(trackSel, btnsSel) {
  const t = $(trackSel), b = $(btnsSel); if (!t || !b) return;
  b.innerHTML = '<button class="car-btn" aria-label="Назад">←</button><button class="car-btn" aria-label="Вперёд">→</button>';
  const [l, r] = b.children, step = () => t.clientWidth * 0.8;
  l.onclick = () => t.scrollBy({ left: -step(), behavior: 'smooth' });
  r.onclick = () => t.scrollBy({ left: step(), behavior: 'smooth' });
}
function reveals() {
  const els = document.querySelectorAll('.reveal');
  if (qs.has('shot')) { document.documentElement.classList.add('shot'); els.forEach(e => e.classList.add('in')); return; }
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  els.forEach(e => io.observe(e));
}

// ---------- страницы ----------
const pages = {
  home() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bg = $('.hero .bg'), bubbles = document.querySelectorAll('.bubble');
    // фон первого экрана неподвижен: сдвиг скриптом при быстрой прокрутке дрожит
    const rot = $('#rot');
    if (rot && !still) { const words = ['работающая', 'действенная', 'натуральная', 'алтайская']; let wi = 0;
      setInterval(() => { rot.classList.add('out'); setTimeout(() => { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove('out'); }, 350); }, 2400); }
    const tabs = $('#lineTabs'), view = $('#lineView');
    if (tabs) { let cur = 'norm';
      const draw = () => {
        const l = lineOf(cur);
        tabs.innerHTML = LINES.map(x => `<button class="tab ${x.id === cur ? 'on' : ''}" style="--c:${x.color}" data-l="${x.id}">${x.name}</button>`).join('');
        view.style.setProperty('--c', l.color);
        view.innerHTML = `<div class="line-photo fade-swap"><img src="${l.photo}" alt="Линейка ${esc(l.name)}"></div>
          <div class="line-info fade-swap"><h3>${l.name}</h3><p>${l.about}</p>
            <div class="ingr">${l.ingr.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>
            <div class="head-row" style="margin-bottom:12px"><b class="sub-h">Средства линейки</b><div class="car-btns" id="lineBtns"></div></div>
            <div class="track" id="lineTrack">${PRODUCTS.filter(p => p.line === cur).map(card).join('')}</div></div>`;
        carouselBtns('#lineTrack', '#lineBtns');
      };
      tabs.onclick = e => { if (e.target.dataset.l) { cur = e.target.dataset.l; draw(); } };
      draw(); }
    if ($('#hitTrack')) { $('#hitTrack').innerHTML = PRODUCTS.filter(p => p.hit).concat(PRODUCTS.filter(p => !p.hit && p.line === 'body').slice(0, 2)).map(card).join(''); carouselBtns('#hitTrack', '#hitBtns'); }
    const row = $('#berryRow'), bt = $('#berryText');
    if (row) {
      row.innerHTML = BERRIES.map((b, i) => `<button class="berry ${i === 1 ? 'on' : ''}" data-i="${i}"><img src="${b.img}" alt="${b.name}"><span>${b.name}</span></button>`).join('');
      const pick = i => { row.querySelectorAll('.berry').forEach((b, j) => b.classList.toggle('on', j === i)); bt.innerHTML = `<b>${BERRIES[i].name}.</b> ${BERRIES[i].text}`; };
      row.onclick = e => { const b = e.target.closest('.berry'); if (b) pick(+b.dataset.i); };
      pick(1);
    }
    drawMap();
    if ($('#postTrack')) { $('#postTrack').innerHTML = POSTS.map(postCard).join(''); carouselBtns('#postTrack', '#postBtns'); }
    if ($('#sub')) $('#sub').onsubmit = e => { e.preventDefault(); e.target.innerHTML = '<p class="thanks">Спасибо! Напишем, как только ягодная линейка появится в продаже 🍓</p>'; };
    if ($('#stars')) stars($('#stars'), still);
  },
  catalog() {
    let line = qs.get('line') || 'all', type = 'all';
    const f1 = $('#f1'), f2 = $('#f2'), g = $('#grid');
    const draw = () => {
      f1.innerHTML = [{ id: 'all', short: 'Все линейки' }, ...LINES].map(l => `<button class="chip ${l.id === line ? 'on' : ''}" data-l="${l.id}">${l.short}</button>`).join('');
      f2.innerHTML = [['all', 'Всё'], ...Object.entries(TYPES)].map(([k, t]) => `<button class="chip ${k === type ? 'on' : ''}" data-t="${k}">${t}</button>`).join('');
      const list = PRODUCTS.filter(p => (line === 'all' || p.line === line) && (type === 'all' || p.type === type));
      g.innerHTML = list.map(card).join('') || '<p>Ничего не нашлось — попробуйте другой фильтр.</p>';
      $('#lineAbout').innerHTML = line === 'all' ? 'Четыре линейки ухода с экстрактами алтайских ягод, трав и хвойных.' : lineOf(line).about;
    };
    f1.onclick = e => { if (e.target.dataset.l) { line = e.target.dataset.l; draw(); } };
    f2.onclick = e => { if (e.target.dataset.t) { type = e.target.dataset.t; draw(); } };
    draw();
  },
  product() {
    const p = byId(qs.get('id')) || PRODUCTS[1], l = lineOf(p.line), u = user(), pct = levelOf(u?.spent || 0).pct;
    document.title = p.name + ' · ' + l.short + ' — Алтайна';
    $('#crumb').textContent = p.name;
    let q = 1;
    $('#product').style.setProperty('--c', l.color); $('#product').style.setProperty('--tint', l.tint);
    $('#product').innerHTML = `
      <div class="gallery reveal"><img src="${p.img}" alt="${esc(p.name)}"></div>
      <div class="reveal d1">
        <div class="eyebrow" style="color:${l.color}">${l.name}</div>
        <h1>${esc(p.name)}</h1>
        <p style="font-size:1.1rem">${l.about} Объём ${p.vol}.</p>
        <div class="ingr">${l.ingr.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>
        <p class="price" style="font-size:2rem;margin:0">${rub(p.price)}</p>
        <p style="font-size:.9rem">+ ${Math.floor(p.price * pct / 100)} бонусов ${u ? 'на ваш счёт' : 'после регистрации'}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
          <div class="qty"><button id="mi">−</button><span id="q">1</span><button id="pl">+</button></div>
          <button class="btn" id="buy">Добавить в корзину</button>
        </div>
        <p style="font-size:.85rem;margin-top:18px">Также на Ozon и Яндекс Маркете — но здесь дешевле.</p>
      </div>`;
    $('#mi').onclick = () => { q = Math.max(1, q - 1); $('#q').textContent = q; };
    $('#pl').onclick = () => { q++; $('#q').textContent = q; };
    $('#buy').onclick = () => addToCart(p.id, q);
    $('#relTrack').innerHTML = PRODUCTS.filter(x => x.line === p.line && x.id !== p.id).concat(PRODUCTS.filter(x => x.line !== p.line && x.hit)).slice(0, 8).map(card).join('');
    carouselBtns('#relTrack', '#relBtns');
  },
  cart() {
    const box = $('#cartBox');
    const draw = () => {
      const items = cart.items(), u = user();
      if (!items.length) { box.innerHTML = `<div class="panel empty" style="grid-column:1/-1"><h2>Корзина пуста</h2><p>Загляните в каталог — там сила природы Алтая.</p><a class="btn" href="catalog.html">В каталог</a></div>`; return; }
      const sum = cart.sum(), ship = sum >= FREE_SHIP ? 0 : SHIP;
      const maxB = u ? Math.min(u.bonus, Math.floor(sum * MAX_SHARE)) : 0;
      const useB = u && $('#useB')?.checked ? maxB : 0;
      const total = sum - useB + ship, pct = levelOf(u?.spent || 0).pct, earn = Math.floor((sum - useB) * pct / 100);
      box.innerHTML = `<div class="panel">${items.map(a => { const p = byId(a.id), l = lineOf(p.line); return `
        <div class="li"><a href="product.html?id=${p.id}"><img src="${p.img}" alt=""></a>
          <div><a href="product.html?id=${p.id}" style="text-decoration:none;font-weight:600;color:var(--blue-deep)">${esc(p.name)}</a>
          <div style="font-size:.85rem;color:${l.color};font-weight:600">${l.short} · ${p.vol}</div><button class="link-btn" data-del="${p.id}">Удалить</button></div>
          <div style="text-align:right"><div class="qty"><button data-m="${p.id}">−</button><span>${a.q}</span><button data-p="${p.id}">+</button></div><div class="price" style="margin-top:6px">${rub(p.price * a.q)}</div></div>
        </div>`; }).join('')}</div>
      <form class="panel" id="co"><h3>Оформление</h3>
        <div class="sum"><span>Товары</span><span>${rub(sum)}</span></div>
        <div class="sum"><span>Доставка</span><span>${ship ? rub(ship) : 'бесплатно'}</span></div>
        ${u ? `<label class="check"><input type="checkbox" id="useB" ${useB ? 'checked' : ''} ${maxB ? '' : 'disabled'}> Списать ${maxB} бонусов (у вас ${u.bonus})</label>` : ''}
        ${useB ? `<div class="sum"><span>Бонусы</span><span>−${rub(useB)}</span></div>` : ''}
        <div class="sum total"><span>Итого</span><span>${rub(total)}</span></div>
        <div class="note">${u ? `Начислим <b>${earn}</b> бонусов (уровень «${levelOf(u.spent).name}», ${pct}%)` : `<a href="account.html">Войдите</a> — получите ${WELCOME} бонусов и кешбэк от 5%`}${sum < FREE_SHIP ? `<br>До бесплатной доставки: ${rub(FREE_SHIP - sum)}` : ''}</div>
        <label for="n">Имя</label><input id="n" required value="${esc(u?.name || '')}">
        <label for="ph">Телефон</label><input id="ph" type="tel" required placeholder="+7" value="${esc(u?.phone || '')}">
        <label for="dl">Доставка</label><select id="dl"><option>Пункт выдачи СДЭК</option><option>Пункт выдачи Яндекс Доставки</option><option>Почта России</option><option>Курьер</option></select>
        <label for="ad">Город и адрес</label><input id="ad" required>
        <button class="btn" style="width:100%;margin-top:18px">Оформить заказ</button>
        <p style="font-size:.8rem;margin-top:10px">Демо: заказ сохранится только в этом браузере, оплата не проводится.</p></form>`;
      $('#useB')?.addEventListener('change', draw);
      $('#co').onsubmit = e => {
        e.preventDefault();
        const o = { no: 'АЛ-' + String(Date.now()).slice(-6), date: new Date().toLocaleDateString('ru-RU'), total, used: useB, earned: u ? earn : 0, status: 'Принят' };
        if (u) { u.bonus = u.bonus - useB + earn; u.spent += sum - useB; u.orders.unshift(o); u.phone = $('#ph').value; store.set('user', u); }
        cart.save([]);
        box.innerHTML = `<div class="panel empty" style="grid-column:1/-1"><div style="font-size:3rem">🏔️</div><h2>Заказ ${o.no} оформлен</h2><p>Сумма ${rub(total)}.${u ? ` Начислено ${earn} бонусов.` : ''} Это демо — на настоящем сайте здесь будет оплата и письмо с подтверждением.</p><a class="btn" href="${u ? 'account.html' : 'catalog.html'}">${u ? 'Мои заказы' : 'В магазин'}</a></div>`;
      };
    };
    box.onclick = e => {
      const d = e.target.dataset, it = id => cart.items().find(a => a.id === id);
      if (d.del) { cart.setQ(d.del, 0); draw(); }
      if (d.m) { cart.setQ(d.m, it(d.m).q - 1); draw(); }
      if (d.p) { cart.setQ(d.p, it(d.p).q + 1); draw(); }
    };
    draw();
  },
  account() {
    const box = $('#acc'), u = user();
    if (!u) {
      box.innerHTML = `<div class="two-col" style="padding-bottom:0"><form class="panel" id="reg"><h2>Вход и регистрация</h2>
        <p>Получите ${WELCOME} бонусов за регистрацию и кешбэк до 10% с каждой покупки.</p>
        <label for="rn">Имя</label><input id="rn" required placeholder="Анна">
        <label for="re">Email или телефон</label><input id="re" required placeholder="anna@mail.ru">
        <button class="btn" style="margin-top:18px">Войти</button>
        <p style="font-size:.8rem;margin-top:10px">Демо: данные хранятся только в вашем браузере. На настоящем сайте — вход по коду из SMS.</p></form>
        <div class="bonus-card"><div class="eyebrow" style="color:#FFE2A6">Бонусная программа</div><div class="big">${WELCOME}</div><p>бонусов сразу после регистрации</p><p style="opacity:.85;font-size:.92rem">1 бонус = 1 ₽. Бонусами можно оплатить до 30% заказа.</p></div></div>`;
      $('#reg').onsubmit = e => { e.preventDefault(); store.set('user', { name: $('#rn').value.trim(), login: $('#re').value.trim(), phone: '', bonus: WELCOME, spent: 0, orders: [], since: new Date().toLocaleDateString('ru-RU') }); location.reload(); };
      return;
    }
    const lv = levelOf(u.spent), nx = nextLevel(u.spent), prog = nx ? Math.round((u.spent - lv.from) / (nx.from - lv.from) * 100) : 100;
    box.innerHTML = `<div class="two-col" style="padding-bottom:0"><div class="panel">
        <div class="filters" id="tabs"><button class="chip on" data-t="orders">Мои заказы</button><button class="chip" data-t="profile">Профиль</button><button class="chip" data-t="rules">Как работают бонусы</button></div><div id="tab"></div></div>
      <div class="bonus-card"><div class="eyebrow" style="color:#FFE2A6">Уровень «${lv.name}» · кешбэк ${lv.pct}%</div><div class="big">${u.bonus}</div><p>бонусов на счёте</p>
        <div class="progress"><i style="width:${prog}%"></i></div>
        <p style="font-size:.88rem;opacity:.9">${nx ? `До уровня «${nx.name}» (${nx.pct}%) — покупки ещё на ${rub(nx.from - u.spent)}` : 'У вас максимальный уровень'}</p>
        <a class="btn ghost small" href="catalog.html">Потратить бонусы</a></div></div>`;
    const T = {
      orders: () => u.orders.length ? `<table><tr><th>Заказ</th><th>Дата</th><th>Сумма</th><th>Бонусы</th><th>Статус</th></tr>${u.orders.map(o => `<tr><td>${o.no}</td><td>${o.date}</td><td>${rub(o.total)}</td><td>${o.used ? '−' + o.used + ' / ' : ''}+${o.earned}</td><td>${o.status}</td></tr>`).join('')}</table>` : `<p>Заказов пока нет.</p><a class="btn small" href="catalog.html">В каталог</a>`,
      profile: () => `<p><b>${esc(u.name)}</b><br>${esc(u.login)}<br>С нами с ${u.since}</p><button class="btn ghost small" id="out" style="border:1px solid var(--line)">Выйти</button>`,
      rules: () => `<p>• ${WELCOME} бонусов за регистрацию.<br>• Кешбэк: ${LEVELS.map(l => `«${l.name}» — ${l.pct}%${l.from ? ` от ${rub(l.from)} покупок` : ''}`).join(', ')}.<br>• 1 бонус = 1 ₽, до 30% заказа.<br>• Приведи подругу — по ${WELCOME} бонусов вам обеим.<br>• Бесплатная доставка от ${rub(FREE_SHIP)}.</p>`,
    };
    const show = t => { $('#tab').innerHTML = T[t](); $('#tabs').querySelectorAll('.chip').forEach(b => b.classList.toggle('on', b.dataset.t === t)); const o = $('#out'); if (o) o.onclick = () => { store.set('user', null); location.reload(); }; };
    $('#tabs').onclick = e => e.target.dataset.t && show(e.target.dataset.t);
    show('orders');
  },
  journal() {
    let r = qs.get('r') || 'Все';
    const rubs = ['Все', ...new Set(POSTS.map(p => p.rubric))];
    const draw = () => {
      $('#rubs').innerHTML = rubs.map(x => `<button class="chip ${x === r ? 'on' : ''}" data-r="${x}">${x}</button>`).join('');
      $('#posts').innerHTML = POSTS.filter(p => r === 'Все' || p.rubric === r).map(postCard).join('');
    };
    $('#rubs').onclick = e => { if (e.target.dataset.r) { r = e.target.dataset.r; draw(); } };
    draw(); drawMap();
  },
  article() {
    const p = POSTS.find(x => x.id === qs.get('id')) || POSTS[0];
    document.title = p.title + ' — Журнал Алтайны';
    const rel = { tour: 'ruki-pit', kalina: 'syv-dry', katun: 'krem-norm', chuysky: 'nogi-vos', belukha: 'eye-lift', grechikha: 'krem-norm' }[p.id] || p.rel || 'krem-norm';
    const pr = byId(rel), l = lineOf(pr.line);
    $('#article').innerHTML = `
      <div class="crumbs"><a href="journal.html">Журнал об Алтае</a> / ${p.rubric}</div>
      <div class="eyebrow" style="margin-top:28px">${p.rubric}</div>
      <h1 style="font-size:clamp(2.3rem,5vw,3.8rem)">${esc(p.title)}</h1>
      <p>${p.date} · ${p.read} чтения</p>
      <div class="cover">${coverOf(p, 'art')}</div>
      <p class="lead">${esc(p.lead)}</p>
      ${p.body.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('')}
      <div class="video"><div><div class="play">▶</div>Место для видео из поездки<br><span style="opacity:.8;font-size:.9rem">VK Видео, RUTUBE или YouTube</span></div></div>
      <div class="panel" style="display:grid;grid-template-columns:110px 1fr;gap:18px;align-items:center;--c:${l.color}">
        <a href="product.html?id=${pr.id}"><img src="${pr.img}" alt="" style="border-radius:16px;aspect-ratio:481/600;object-fit:cover"></a>
        <div><div class="eyebrow" style="margin-bottom:4px">Алтай в баночке</div><a href="product.html?id=${pr.id}" style="font-weight:600;text-decoration:none;color:var(--blue-deep)">${esc(pr.name)} · ${l.short}</a>
        <div style="margin-top:8px;display:flex;gap:12px;align-items:center"><span class="price">${rub(pr.price)}</span><button class="btn small" onclick="addToCart('${pr.id}')">В корзину</button></div></div></div>`;
    $('#more').innerHTML = POSTS.filter(x => x.id !== p.id).map(postCard).join('');
    carouselBtns('#more', '#moreBtns');
  },
};

function drawMap() {
  const box = $('#map'); if (!box) return;
  const P = (pts) => pts.map(p => p.join(' ')).join(' L');
  const katun = [[395, 737], [363, 676], [405, 625], [370, 560], [330, 456], [322, 360], [297, 278], [243, 257]];
  const biya = [[467, 389], [400, 330], [320, 290], [243, 257]];
  const ob = [[243, 257], [180, 200], [120, 150], [86, 114], [40, 60]];
  const tract = [[86, 114], [243, 257], [326, 359], [286, 519], [344, 572], [405, 625], [506, 649], [624, 704]];
  const towns = [['Барнаул', 86, 114], ['Бийск', 243, 257], ['Горно-Алтайск', 326, 359], ['Кош-Агач', 624, 704]];
  box.innerHTML = `<svg viewBox="0 0 720 800" role="img" aria-label="Схематическая карта Алтая">
    <defs><linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--map-1,#EEF5D6)"/><stop offset=".45" style="stop-color:var(--map-2,#DCEBD0)"/><stop offset="1" style="stop-color:var(--map-3,#D6E1F0)"/></linearGradient></defs>
    <path d="M30 40 L250 18 L430 110 L560 290 L700 560 L690 770 L520 792 L370 780 L290 650 L190 520 L110 380 L30 250 Z" fill="url(#land)" style="stroke:var(--map-edge,#C4D6B6)" stroke-width="2" stroke-linejoin="round"/>
    ${[[330, 600], [420, 700], [520, 560], [470, 720], [600, 640], [380, 520]].map(([x, y], i) => `<path d="M${x - 34} ${y + 22} L${x} ${y - 26} L${x + 34} ${y + 22}Z" style="fill:var(--map-peak,#B9C7E4)" opacity="${.55 + i * .05}"/><path d="M${x - 9} ${y - 13} L${x} ${y - 26} L${x + 9} ${y - 13}Z" fill="#fff"/>`).join('')}
    <path d="M${P(ob)}" fill="none" stroke="#7CC6D8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${P(katun)}" fill="none" stroke="#5ED0C8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${P(biya)}" fill="none" stroke="#7CC6D8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="480" cy="430" rx="10" ry="44" transform="rotate(-12 480 430)" fill="#5ED0C8"/>
    <path d="M${P(tract)}" fill="none" stroke="#F0A35E" stroke-width="3" stroke-dasharray="8 7" stroke-linecap="round"/>
    ${towns.map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--map-town,#4E5557)"/><text x="${x + 9}" y="${y + (n === 'Барнаул' ? 18 : -6)}" font-size="13" style="fill:var(--map-town,#4E5557)">${n}</text>`).join('')}
    ${PLACES.map(p => `<g class="pin ${p.kind}" data-id="${p.id}" tabindex="0"><circle class="halo" cx="${p.x}" cy="${p.y}" r="14"/><circle class="dot" cx="${p.x}" cy="${p.y}" r="9" fill="${p.kind === 'home' ? '#F0A35E' : '#90A722'}" stroke="#fff" stroke-width="3"/><text x="${p.x + 15}" y="${p.y + 5}">${p.name}</text></g>`).join('')}
    <text x="40" y="780" font-size="12" style="fill:var(--map-town,#8A9396)">Схема, масштаб условный</text>
  </svg>`;
  const card = $('#placeCard');
  const pick = id => {
    const p = PLACES.find(x => x.id === id), post = POSTS.find(x => x.id === p.post);
    box.querySelectorAll('.pin').forEach(g => g.classList.toggle('on', g.dataset.id === id));
    const PH = { srostki: 'maralnik-river', chemal: 'katun-storm', teletskoe: 'teletskoe-dawn', chuya: 'night-range', belukha: 'belukha-akkem' };
    const ph = typeof PHOTOS !== 'undefined' && PH[id];
    card.innerHTML = `${ph ? `<img class="place-photo" src="img/photo/${ph}.webp" alt="${PHOTOS[ph].ru}">` : ''}<div class="eyebrow">${p.kind === 'home' ? 'Здесь рождается Алтайна' : 'Место на карте'}</div><h3 style="font-size:2rem">${p.name}</h3><p>${p.text}</p>
      ${post ? `<a class="btn small blue" href="article.html?id=${post.id}">Читать: ${esc(post.title)}</a>` : '<a class="btn small" href="catalog.html">Смотреть средства</a>'}`;
  };
  box.addEventListener('click', e => { const g = e.target.closest('.pin'); if (g) pick(g.dataset.id); });
  box.addEventListener('keydown', e => { const g = e.target.closest('.pin'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.id); } });
  pick('firsovo');
}

function stars(cv, still) {
  const ctx = cv.getContext('2d'); let W, H, pts = [], shoot = null;
  const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio;
    pts = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.7, r: Math.random() * 1.4 + .3, p: Math.random() * 6.3, s: Math.random() * .02 + .005 })); };
  size(); addEventListener('resize', size);
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    for (const s of pts) { s.p += s.s; ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(s.p)); ctx.fillStyle = '#FFF6DA'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * devicePixelRatio, 0, 6.3); ctx.fill(); }
    if (!shoot && Math.random() < .006) shoot = { x: Math.random() * W * .7, y: Math.random() * H * .3, l: 0 };
    if (shoot) { shoot.l += 14 * devicePixelRatio; const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x + shoot.l, shoot.y + shoot.l * .4);
      g.addColorStop(0, 'rgba(255,246,218,0)'); g.addColorStop(1, 'rgba(255,246,218,.9)'); ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x + shoot.l, shoot.y + shoot.l * .4); ctx.stroke();
      if (shoot.l > W * .25) shoot = null; }
    if (!still && vis) requestAnimationFrame(frame); else running = false;
  };
  let vis = true, running = true;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !running && !still) { running = true; requestAnimationFrame(frame); } }).observe(cv);
  frame();
}

document.addEventListener('DOMContentLoaded', () => { layout(); pages[document.body.dataset.page]?.(); reveals(); });
