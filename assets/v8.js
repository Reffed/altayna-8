/* Вариант 8 «Сказание кайчи»: две струны топшура на первом экране.
   Проведите по струне мышкой или нажмите на неё — она дрожит и звучит (синтез щипка, без аудиофайлов). */
(() => {
  const Q = new URLSearchParams(location.search);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('shot');

  // ---- звук: алгоритм Карплуса — Стронга (щипковая струна) ----
  let ac = null, muted = false; const bufs = {};
  try { muted = sessionStorage.getItem('alt8_mute') === '1'; } catch (e) {}
  const audio = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac?.state === 'suspended') ac.resume(); return ac; };
  function pluckBuf(freq) {
    if (bufs[freq]) return bufs[freq];
    const sr = ac.sampleRate, N = Math.round(sr / freq), len = Math.round(sr * 2.6);
    const b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let p = 0;
    for (let i = 0; i < len; i++) { const a = ring[p], c = ring[(p + 1) % N]; d[i] = a; ring[p] = (a + c) * 0.5 * 0.9965; p = (p + 1) % N; }
    return (bufs[freq] = b);
  }
  function sound(freq, vol) {
    if (muted || !audio() || ac.state !== 'running') return;
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = pluckBuf(freq); f.type = 'lowpass'; f.frequency.value = 2600; g.gain.value = 0.32 * vol;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const hero = document.querySelector('.hero8'), svg = hero?.querySelector('.topshuur'); if (!svg) return;
    const paths = [...svg.querySelectorAll('.str')];
    const btn = hero.querySelector('.snd');
    const setBtn = () => { btn.textContent = muted ? '🔇' : '🔊'; btn.classList.toggle('off', muted); btn.setAttribute('aria-pressed', String(!muted)); };
    setBtn();
    btn.onclick = () => { muted = !muted; try { sessionStorage.setItem('alt8_mute', muted ? '1' : '0'); } catch (e) {} setBtn(); if (!muted) { audio(); pluck(1, .5, 1); } };

    // две струны: настроены в кварту, как топшур (ля и ре)
    const S = [{ f: 110 }, { f: 146.83 }];
    let W = 0, H = 0;
    const geo = () => {
      W = hero.clientWidth; H = hero.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const narrow = W < 760;
      // по диагонали через правую часть экрана (на телефоне — пологие, над горами)
      const a = narrow ? [W * -0.02, H * 0.9] : [W * 0.5, H * 0.9], b = narrow ? [W * 1.02, H * 0.79] : [W * 1.02, H * 0.2];
      const gap = narrow ? 16 : 22;
      S.forEach((s, i) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, o = (i - .5) * gap;
        Object.assign(s, { ax: a[0] + nx * o, ay: a[1] + ny * o, bx: b[0] + nx * o, by: b[1] + ny * o, nx, ny, L, amp: 0, t0: 0, at: .5 });
      });
      S.forEach(draw);
    };
    const draw = (s, i = S.indexOf(s)) => {
      const px = s.ax + (s.bx - s.ax) * s.at, py = s.ay + (s.by - s.ay) * s.at;
      // контрольная точка квадратичной кривой: смещение вдвое больше видимого прогиба
      const cx = px + s.nx * s.amp * 2, cy = py + s.ny * s.amp * 2;
      paths[i].setAttribute('d', `M${s.ax} ${s.ay} Q${cx} ${cy} ${s.bx} ${s.by}`);
    };
    let running = false;
    const tick = now => {
      let any = false;
      S.forEach((s, i) => {
        if (!s.t0) return;
        const t = (now - s.t0) / 1000, env = Math.exp(-t * 3.2);
        s.amp = s.a0 * env * Math.sin(t * 2 * Math.PI * (9 + i * 3));
        if (env < 0.02) { s.amp = 0; s.t0 = 0; paths[i].classList.remove('hit'); } else any = true;
        draw(s, i);
      });
      running = any; if (any) requestAnimationFrame(tick);
    };
    function pluck(i, at, vol = 1) {
      const s = S[i]; s.at = Math.min(.9, Math.max(.1, at)); s.a0 = (still ? 0 : 16) * vol; s.t0 = performance.now();
      paths[i].classList.add('hit'); sound(s.f, vol);
      if (!running && !still) { running = true; requestAnimationFrame(tick); }
      if (still) setTimeout(() => paths[i].classList.remove('hit'), 300);
    }
    // расстояние со знаком от точки до струны и положение вдоль неё
    const rel = (s, x, y) => { const vx = x - s.ax, vy = y - s.ay; return [vx * s.nx + vy * s.ny, (vx * (s.bx - s.ax) + vy * (s.by - s.ay)) / (s.L * s.L)]; };
    const local = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let prev = null;
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const [x, y] = local(e);
      if (prev) S.forEach((s, i) => { const [d0] = rel(s, prev[0], prev[1]), [d1, t] = rel(s, x, y); if (t > 0 && t < 1 && Math.sign(d0) !== Math.sign(d1)) pluck(i, t, Math.min(1, .45 + Math.hypot(x - prev[0], y - prev[1]) / 60)); });
      prev = [x, y];
    });
    hero.addEventListener('pointerleave', () => { prev = null; });
    hero.addEventListener('pointerdown', e => {
      if (e.target.closest('a, button, .header')) return;
      audio();
      const [x, y] = local(e); let best = -1, bd = 34;
      S.forEach((s, i) => { const [d, t] = rel(s, x, y); if (t > 0 && t < 1 && Math.abs(d) < bd) { bd = Math.abs(d); best = i; } });
      if (best >= 0) pluck(best, rel(S[best], x, y)[1]);
    });
    geo(); addEventListener('resize', geo);
  });
})();
