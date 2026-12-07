/* Алтайна — визуальные фишки (общие для вариантов 5–7).
   Звезда летит в корзину · «загадай желание» по клику на небо · золотая пыль за курсором ·
   туман над горами · светлячки · созвездие между ягодами. */
(() => {
  const Q = new URLSearchParams(location.search);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('shot');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (Q.has('shot')) document.documentElement.classList.add('no-par'); // скриншоты — без параллакса
  let lastPt = null;
  addEventListener('pointerdown', e => { lastPt = { x: e.clientX, y: e.clientY }; }, true);

  function say(msg, ms = 4200) {
    const t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
  }
  window.altSay = say;

  // 1. Звезда летит в корзину
  const origAdd = window.addToCart;
  window.addToCart = function (id, q) { origAdd(id, q); if (!still) flyStar(); };
  function flyStar() {
    const pill = document.querySelector('a.pill[href="cart.html"]'); if (!pill || !lastPt) return;
    const r = pill.getBoundingClientRect();
    const tx = r.bottom > 0 ? r.left + r.width / 2 : innerWidth - 60, ty = r.bottom > 0 ? r.top + r.height / 2 : 14;
    const sx = lastPt.x, sy = lastPt.y, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 140;
    const at = t => [(1 - t) ** 2 * sx + 2 * (1 - t) * t * mx + t * t * tx, (1 - t) ** 2 * sy + 2 * (1 - t) * t * my + t * t * ty];
    const s = document.createElement('div'); s.className = 'fly-star'; document.body.appendChild(s);
    const kf = []; for (let i = 0; i <= 24; i++) { const t = i / 24, [x, y] = at(t); kf.push({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${1.5 - t * .9}) rotate(${t * 300}deg)` }); }
    const dur = 850, t0 = performance.now();
    s.animate(kf, { duration: dur, easing: 'cubic-bezier(.45,0,.55,1)' }).onfinish = () => {
      s.remove(); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
    };
    const trail = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / dur), [x, y] = at(k);
      dust(x, y, 'trail'); if (k >= 1) clearInterval(trail);
    }, 30);
  }

  // золотая пылинка
  function dust(x, y, kind = '') {
    const d = document.createElement('i'); d.className = 'dust ' + kind; d.style.left = x + 'px'; d.style.top = y + 'px';
    document.body.appendChild(d);
    const dx = (Math.random() - .5) * 46, dy = 24 + Math.random() * 46;
    d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.15)`, opacity: 0 }],
      { duration: 800 + Math.random() * 600, easing: 'ease-out' }).onfinish = () => d.remove();
  }

  function initHero() {
    const hero = document.querySelector('.hero'); if (!hero) return;
    // 2. Туман над горами
    hero.querySelector('.front')?.insertAdjacentHTML('beforebegin', '<div class="mist" aria-hidden="true"><i></i><i></i></div>');
    if (still) return;
    // 3. Загадай желание
    const wishOn = !document.body.hasAttribute('data-nowish'); // в сказочных 8–9 вместо желания свои фишки
    if (wishOn) hero.querySelector('.actions')?.insertAdjacentHTML('afterend', '<p class="wish-hint">✦ Нажмите на небо — загадайте желание</p>');
    if (wishOn) hero.addEventListener('click', e => {
      if (e.target.closest('a, button, .header')) return;
      wish(e.clientX, e.clientY);
      if (!localStorage.getItem('alt_wish')) {
        localStorage.setItem('alt_wish', '1');
        setTimeout(() => say('✨ Желание загадано! Ваш промокод ЗВЕЗДОПАД — −5% на первый заказ', 5200), 650);
      }
    });
    // 4. Золотая пыль за курсором
    if (fine) { let last = 0; hero.addEventListener('pointermove', e => { const n = performance.now(); if (n - last < 40) return; last = n; dust(e.clientX, e.clientY); }); }
  }
  function wish(x, y) {
    const w = document.createElement('div'); w.className = 'wish'; w.style.left = x + 'px'; w.style.top = y + 'px';
    const ang = 18 + Math.random() * 20; document.body.appendChild(w);
    w.animate([{ transform: `rotate(${ang}deg) translateX(-40px) scaleX(.1)`, opacity: 0 }, { opacity: 1, offset: .25 },
      { transform: `rotate(${ang}deg) translateX(300px) scaleX(1)`, opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => w.remove();
    for (let i = 0; i < 8; i++) setTimeout(() => dust(x + (Math.random() - .5) * 30, y + (Math.random() - .5) * 30), i * 40);
  }

  // 5. Светлячки и 6. созвездие у ягод
  function initBerries() {
    const sec = document.querySelector('.berries'); if (!sec) return;
    const ff = document.createElement('div'); ff.className = 'fireflies'; ff.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 18; i++) {
      const f = document.createElement('i');
      f.style.cssText = `left:${Math.random() * 100}%;top:${10 + Math.random() * 80}%;animation-duration:${7 + Math.random() * 8}s,${2 + Math.random() * 3}s;animation-delay:${-Math.random() * 10}s,${-Math.random() * 3}s`;
      ff.appendChild(f);
    }
    sec.prepend(ff);
    const wrap = sec.querySelector('.wrap'), row = sec.querySelector('#berryRow'); if (!wrap || !row) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.classList.add('constel'); svg.setAttribute('aria-hidden', 'true');
    wrap.prepend(svg);
    const draw = () => {
      const W = wrap.getBoundingClientRect(), imgs = [...row.querySelectorAll('.berry img')];
      if (!imgs.length) return;
      const c = imgs.map(im => { const r = im.getBoundingClientRect(); return [r.left - W.left + r.width / 2, r.top - W.top + r.height / 2]; });
      svg.setAttribute('viewBox', `0 0 ${W.width} ${W.height}`); svg.setAttribute('width', W.width); svg.setAttribute('height', W.height);
      let d = `M${c[0][0]} ${c[0][1]}`, dots = '';
      for (let i = 1; i < c.length; i++) {
        const [x0, y0] = c[i - 1], [x1, y1] = c[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (i % 2 ? -70 : 60);
        d += ` Q${mx} ${my} ${x1} ${y1}`;
        dots += `<circle cx="${mx}" cy="${(y0 + y1) / 2 + (i % 2 ? -35 : 30)}" r="2.2"/><circle cx="${(x0 + mx) / 2}" cy="${my - (i % 2 ? -20 : 18)}" r="1.4"/>`;
      }
      svg.innerHTML = `<path d="${d}" pathLength="1"/>${dots}`;
    };
    const go = () => { draw(); requestAnimationFrame(() => svg.classList.add('drawn')); };
    if (still) { draw(); svg.classList.add('drawn'); }
    else new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { setTimeout(go, 400); io.disconnect(); } }), { threshold: .3 }).observe(sec);
    addEventListener('resize', draw);
    addEventListener('load', draw);
  }

  // плавный параллакс панорамы (раньше был background-attachment: fixed — он дрожит в Chrome)
  function initPanorama() {
    const pan = document.querySelector('.panorama'), pbg = pan?.querySelector('.pbg'); if (!pbg) return;
    if (still || !fine || CSS.supports('animation-timeline: view()')) return; // там параллакс делает CSS (fx.css)
    let queued = false;
    const move = () => { queued = false; const r = pan.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // −1…1
      pbg.style.transform = `translate3d(0, ${(k * -12).toFixed(2)}%, 0)`; };
    move(); addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
    addEventListener('resize', move);
  }

  document.addEventListener('DOMContentLoaded', () => { initHero(); initBerries(); });
})();
