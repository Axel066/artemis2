/* ============================================================
   ARTEMIS $ARTMS — main.js v6
   Full cinematic JS — 1000+ lines
   All images from real photos via images.js
   ============================================================ */
'use strict';

/* ── UTILS ────────────────────────────────────────────────── */
const $   = id => document.getElementById(id);
const $$  = sel => document.querySelectorAll(sel);
const rand  = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const PI2   = Math.PI * 2;
const PI    = Math.PI;

/* ── 1. LOAD REAL PHOTOS ──────────────────────────────────── */
(function loadPhotos() {
  function setImg(id, src) {
    const el = $(id);
    if (!el || !src) return;
    el.src = src;
    el.onload = () => el.classList.add('loaded');
  }
  setTimeout(() => {
    try {
      // Hero: SLS rocket on launch pad
      setImg('rocketPic',      typeof IMG_ROCKET         !== 'undefined' ? IMG_ROCKET         : '');
      // Story: Artemis statue
      setImg('storyStatueImg', typeof IMG_ARTEMIS_STATUE !== 'undefined' ? IMG_ARTEMIS_STATUE : '');
      // Crew
      setImg('wisemanImg',     typeof IMG_WISEMAN        !== 'undefined' ? IMG_WISEMAN        : '');
      setImg('gloverImg',      typeof IMG_GLOVER         !== 'undefined' ? IMG_GLOVER         : '');
      setImg('kochImg',        typeof IMG_KOCH           !== 'undefined' ? IMG_KOCH           : '');
      setImg('hansenImg',      typeof IMG_HANSEN         !== 'undefined' ? IMG_HANSEN         : '');
    } catch(e) { console.warn('Image load error:', e); }
  }, 50);
})();

/* ── HERO COUNTDOWN — Artemis II Splashdown ─────────────── */
/* Target: April 10, 2026 · 18:00:00 UTC · Pacific Ocean    */
(function initHeroCountdown() {
  const SPLASHDOWN = new Date('2026-04-10T18:00:00Z').getTime();

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function tick() {
    const diff = SPLASHDOWN - Date.now();

    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMins');
    const sEl = document.getElementById('cdSecs');

    if (diff <= 0) {
      if (dEl) dEl.textContent = '00';
      if (hEl) hEl.textContent = '00';
      if (mEl) mEl.textContent = '00';
      if (sEl) sEl.textContent = '00';
      const lbl = document.querySelector('.hcd-label');
      if (lbl) lbl.textContent = '✓ SPLASHDOWN COMPLETE';
      clearInterval(timer);
      return;
    }

    const days  = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins  = Math.floor((diff % 3600000)  / 60000);
    const secs  = Math.floor((diff % 60000)    / 1000);

    if (dEl) dEl.textContent = pad(days);
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(mins);
    if (sEl) sEl.textContent = pad(secs);
  }

  tick(); // fire immediately so no blank flash on load
  const timer = setInterval(tick, 1000);
})();



// Cursor removed — using system default cursor

/* ── 3. STAR CANVAS ENGINE ────────────────────────────────── */
function StarField(canvasEl, opts = {}) {
  if (!canvasEl) return;
  const ctx     = canvasEl.getContext('2d');
  const count   = opts.count   || 220;
  const shooters = opts.shooters !== false;
  let W, H, stars = [], shots = [];

  const STAR_COLORS = [
    '255,255,255', '220,200,255', '150,200,255',
    '255,230,120', '200,240,255', '255,200,200'
  ];

  function resize() {
    W = canvasEl.width  = canvasEl.offsetWidth;
    H = canvasEl.height = canvasEl.offsetHeight;
  }

  function mkStar() {
    const tier = Math.random();
    return {
      x:   rand(0, W),
      y:   rand(0, H),
      r:   tier < 0.7 ? rand(0.2, 0.8) : tier < 0.9 ? rand(0.8, 1.4) : rand(1.4, 2.2),
      a:   rand(0.08, 0.95),
      da:  rand(0.001, 0.006) * (Math.random() < 0.5 ? 1 : -1),
      c:   STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    };
  }

  function mkShot() {
    const ang = rand(15, 42) * PI / 180;
    const spd = rand(8, 16);
    return {
      x:    rand(W * 0.05, W * 0.85),
      y:    rand(0, H * 0.45),
      vx:   Math.cos(ang) * spd,
      vy:   Math.sin(ang) * spd,
      len:  rand(70, 220),
      life: 1,
    };
  }

  function build() { stars = Array.from({ length: count }, mkStar); }

  function frame() {
    ctx.clearRect(0, 0, W, H);

    // Stars
    for (const s of stars) {
      s.a += s.da;
      if (s.a > 0.96 || s.a < 0.05) s.da *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, PI2);
      ctx.fillStyle = `rgba(${s.c},${s.a.toFixed(2)})`;
      ctx.fill();
    }

    // Shooting stars
    if (shooters) {
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        const tx = s.x - s.vx * (s.len / 14);
        const ty = s.y - s.vy * (s.len / 14);
        const g  = ctx.createLinearGradient(tx, ty, s.x, s.y);
        g.addColorStop(0, 'rgba(255,248,200,0)');
        g.addColorStop(1, `rgba(255,248,200,${s.life * 0.75})`);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = g;
        ctx.lineWidth   = 1.8;
        ctx.stroke();
        s.x    += s.vx; s.y += s.vy;
        s.life -= 0.015;
        if (s.life <= 0 || s.x > W * 1.1 || s.y > H * 1.1) shots.splice(i, 1);
      }
      if (Math.random() < 0.004) shots.push(mkShot());
    }

    requestAnimationFrame(frame);
  }

  resize(); build(); frame();
  window.addEventListener('resize', () => { resize(); build(); });
}


/* ── STORY MISSION BAR ───────────────────────────────────── */
(function initStoryBar() {
  const fill = document.getElementById('storyMissionFill');
  const pctEl = document.getElementById('storyMissionPct');
  function update() {
    const pct = getMissionPct();
    if (fill) fill.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '% of mission complete · Day ' + getMissionDay() + ' of 10';
  }
  // Wait for getMissionPct to be defined
  setTimeout(() => { update(); setInterval(update, 30000); }, 100);
})();

StarField($('heroCanvas'), { count: 300, shooters: true });
StarField($('footerCanvas'), { count: 80, shooters: false });

/* ── 4. ORBIT RING CANVAS (Hero badge) ────────────────────── */
(function initOrbitRing() {
  const canvas = $('orbitCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let angle = 0;

  function draw(ts) {
    angle = ts * 0.0004;
    ctx.clearRect(0, 0, 190, 190);
    const cx = 95, cy = 95, r = 82;

    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, PI2);
    ctx.strokeStyle = 'rgba(212,168,67,0.12)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    // Inner glow ring
    ctx.beginPath();
    ctx.arc(cx, cy, r - 12, 0, PI2);
    ctx.strokeStyle = 'rgba(212,168,67,0.06)';
    ctx.lineWidth   = 1;
    ctx.stroke();

    // Arc progress (mission completion)
    const pct    = getMissionPct() / 100;
    const arcEnd = -PI / 2 + PI2 * pct;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -PI / 2, arcEnd);
    ctx.strokeStyle = '#d4a843';
    ctx.lineWidth   = 2;
    ctx.lineCap     = 'round';
    ctx.stroke();
    ctx.lineCap = 'butt';

    // Orbiting dot
    const orbitX = cx + Math.cos(angle) * r;
    const orbitY = cy + Math.sin(angle) * r;
    ctx.beginPath();
    ctx.arc(orbitX, orbitY, 4.5, 0, PI2);
    ctx.fillStyle = '#d4a843';
    ctx.fill();

    // Glow behind orbiting dot
    const glowGrad = ctx.createRadialGradient(orbitX, orbitY, 0, orbitX, orbitY, 14);
    glowGrad.addColorStop(0, 'rgba(212,168,67,0.4)');
    glowGrad.addColorStop(1, 'rgba(212,168,67,0)');
    ctx.beginPath();
    ctx.arc(orbitX, orbitY, 14, 0, PI2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Tick marks
    for (let i = 0; i < 36; i++) {
      const a   = (i / 36) * PI2;
      const isM = i % 9 === 0;
      const r1  = r + (isM ? 6 : 3);
      const r2  = r + (isM ? 10 : 5);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.strokeStyle = isM ? 'rgba(212,168,67,0.4)' : 'rgba(212,168,67,0.15)';
      ctx.lineWidth   = isM ? 1.5 : 0.8;
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ── 5. SPACE MAP — Cinematic mission canvas ──────────────── */
(function initSpaceMap() {
  const canvas = $('spaceMap');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const LAUNCH = new Date('2026-04-01T22:35:00Z').getTime();
  const SPLASH = new Date('2026-04-10T18:00:00Z').getTime();

  function mPct() {
    const n = Date.now();
    if (n < LAUNCH) return 0;
    if (n >= SPLASH) return 1;
    return (n - LAUNCH) / (SPLASH - LAUNCH);
  }

  // Draw animated planet with craters, glow, atmosphere, terminator
  function drawPlanet(x, y, r, palette, craters, label, sublabel, ts) {
    // Atmosphere haze
    const atm = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 1.6);
    atm.addColorStop(0, palette.atm || 'rgba(100,150,255,0.08)');
    atm.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, PI2);
    ctx.fillStyle = atm; ctx.fill();

    // Dark base
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI2);
    ctx.fillStyle = '#000'; ctx.fill();

    // Surface gradient
    const sg = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.04, x, y, r);
    sg.addColorStop(0,   palette.hi);
    sg.addColorStop(0.5, palette.mid);
    sg.addColorStop(1,   palette.lo);
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI2);
    ctx.fillStyle = sg; ctx.fill();

    // Craters
    if (craters) {
      craters.forEach(([ox, oy, cr]) => {
        const ccx = x + ox * r, ccy = y + oy * r, cR = cr * r;
        const dist = Math.sqrt((ccx - x) ** 2 + (ccy - y) ** 2);
        if (dist + cR > r * 0.95) return;
        ctx.beginPath(); ctx.arc(ccx, ccy, cR, 0, PI2);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
        ctx.beginPath(); ctx.arc(ccx - cR * 0.3, ccy - cR * 0.3, cR * 0.55, 0, PI2);
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
      });
    }

    // Terminator (day/night line)
    const termOff = r * 0.22;
    const term = ctx.createLinearGradient(x + termOff, y, x + r * 0.7, y);
    term.addColorStop(0, 'rgba(0,0,0,0)');
    term.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.clip();
    ctx.fillStyle = term; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();

    // Rim light
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1; ctx.stroke();

    // Labels
    if (label) {
      ctx.textAlign = 'center';
      ctx.font = `bold 13px 'Space Mono', monospace`;
      ctx.fillStyle = '#d4a843';
      ctx.fillText(label, x, y + r + 24);
    }
    if (sublabel) {
      ctx.font = `10px 'Space Mono', monospace`;
      ctx.fillStyle = 'rgba(212,168,67,0.45)';
      ctx.fillText(sublabel, x, y + r + 40);
    }
  }

  // Animated rocket with flame, wings, window
  function drawRocket(x, y, scale, angle, ts) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Flame particles
    const flameLen = 16 + Math.sin(ts * 0.025) * 6;
    for (let i = 0; i < 12; i++) {
      const fp  = i / 12;
      const fLen = flameLen * (1 - fp * 0.4);
      const fw  = (1 - fp) * 4;
      const fa  = (1 - fp) * 0.6;
      ctx.beginPath();
      ctx.ellipse(-fLen * fp - 2, (Math.random() - 0.5) * fw, fw * 0.5, fw * 0.3, 0, 0, PI2);
      ctx.fillStyle = fp < 0.3
        ? `rgba(255,220,80,${fa})`
        : fp < 0.6
          ? `rgba(255,140,40,${fa})`
          : `rgba(200,60,20,${fa * 0.5})`;
      ctx.fill();
    }

    // Main flame
    const fg = ctx.createLinearGradient(-flameLen, 0, 2, 0);
    fg.addColorStop(0, 'rgba(180,50,10,0)');
    fg.addColorStop(0.4, 'rgba(255,130,30,0.8)');
    fg.addColorStop(1, 'rgba(255,220,80,1)');
    ctx.beginPath();
    ctx.moveTo(-flameLen, 0);
    ctx.quadraticCurveTo(-flameLen * 0.5, -5 + Math.sin(ts * 0.04) * 2, 0, -2);
    ctx.quadraticCurveTo(-flameLen * 0.5, 5 + Math.sin(ts * 0.04) * 2, -flameLen, 0);
    ctx.fillStyle = fg; ctx.fill();

    // Body
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.quadraticCurveTo(14, -8, 0, -7);
    ctx.lineTo(-12, -7); ctx.lineTo(-12, 7); ctx.lineTo(0, 7);
    ctx.quadraticCurveTo(14, 8, 18, 0);
    ctx.fillStyle = '#f5f0e8'; ctx.fill();
    ctx.strokeStyle = 'rgba(212,168,67,0.3)'; ctx.lineWidth = 0.5; ctx.stroke();

    // Nose cone highlight
    const nc = ctx.createLinearGradient(8, -6, 18, 0);
    nc.addColorStop(0, 'rgba(255,255,255,0.2)');
    nc.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.moveTo(18, 0); ctx.quadraticCurveTo(14, -8, 8, -5); ctx.lineTo(8, -2);
    ctx.quadraticCurveTo(14, -3, 18, 0);
    ctx.fillStyle = nc; ctx.fill();

    // Porthole window
    ctx.beginPath(); ctx.arc(4, 0, 4.5, 0, PI2);
    ctx.fillStyle = '#4fc3f7'; ctx.fill();
    ctx.beginPath(); ctx.arc(4, 0, 4.5, 0, PI2);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.8; ctx.stroke();
    // Window glint
    ctx.beginPath(); ctx.arc(2.5, -1.5, 1.5, 0, PI2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();

    // Wings / fins
    [[-1, -1], [1, 1]].forEach(([sy, wy]) => {
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-16, wy * 14);
      ctx.lineTo(-10, sy * 7);
      ctx.closePath();
      ctx.fillStyle = '#d4a843'; ctx.fill();
      ctx.strokeStyle = 'rgba(212,168,67,0.4)'; ctx.lineWidth = 0.5; ctx.stroke();
    });

    // Engine bell
    ctx.beginPath();
    ctx.moveTo(-10, -4); ctx.lineTo(-14, -6);
    ctx.lineTo(-14, 6); ctx.lineTo(-10, 4);
    ctx.fillStyle = '#c8b8a0'; ctx.fill();

    ctx.restore();
  }

  function draw(ts) {
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W; canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    // Background
    const bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
    bg.addColorStop(0, '#0d0a24'); bg.addColorStop(1, '#03010a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Nebula cloud
    const nebX = W * 0.5, nebY = H * 0.35;
    const neb = ctx.createRadialGradient(nebX, nebY, 0, nebX, nebY, W * 0.35);
    neb.addColorStop(0, 'rgba(80,30,120,0.06)');
    neb.addColorStop(0.5, 'rgba(30,10,80,0.04)');
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(nebX, nebY, W * 0.35, 0, PI2);
    ctx.fillStyle = neb; ctx.fill();

    // Grid
    ctx.strokeStyle = 'rgba(212,168,67,0.025)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 80) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 80) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    // Background star dots
    for (let i = 0; i < 80; i++) {
      const sx = (i * 137.5 % W);
      const sy = (i * 79.3 % H);
      const sa = 0.1 + (Math.sin(ts * 0.001 + i) + 1) * 0.15;
      ctx.beginPath(); ctx.arc(sx, sy, 0.8, 0, PI2);
      ctx.fillStyle = `rgba(255,255,255,${sa})`; ctx.fill();
    }

    const pct      = mPct();
    const isReturn = pct > 0.62;
    const eX = W * 0.10, eY = H / 2, eR = clamp(H * 0.165, 46, 86);
    const mX = W * 0.84, mY = H / 2, mR = clamp(H * 0.088, 25, 48);
    const cpX = W * 0.5, cpY = H * 0.12;
    const cpX2 = W * 0.5, cpY2 = H * 0.88;

    // Trajectory paths
    ctx.setLineDash([5, 10]);

    ctx.beginPath(); ctx.moveTo(eX + eR, eY);
    ctx.quadraticCurveTo(cpX, cpY, mX - mR, mY);
    ctx.strokeStyle = 'rgba(212,168,67,0.1)'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.beginPath(); ctx.moveTo(mX - mR, mY);
    ctx.quadraticCurveTo(cpX2, cpY2, eX + eR, eY);
    ctx.strokeStyle = 'rgba(212,168,67,0.06)'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.setLineDash([]);

    // Glowing progress path
    const progressPct = clamp(pct / 0.62, 0, 1);
    if (progressPct > 0) {
      ctx.beginPath(); ctx.moveTo(eX + eR, eY);
      const STEPS = 80;
      for (let i = 0; i <= STEPS; i++) {
        const tp = progressPct * (i / STEPS), t1 = 1 - tp;
        ctx.lineTo(
          t1 * t1 * (eX + eR) + 2 * t1 * tp * cpX + tp * tp * (mX - mR),
          t1 * t1 * eY        + 2 * t1 * tp * cpY + tp * tp * mY
        );
      }
      ctx.strokeStyle = 'rgba(212,168,67,0.5)';
      ctx.lineWidth = 2.5; ctx.stroke();

      // Path glow
      ctx.beginPath(); ctx.moveTo(eX + eR, eY);
      for (let i = 0; i <= STEPS; i++) {
        const tp = progressPct * (i / STEPS), t1 = 1 - tp;
        ctx.lineTo(
          t1 * t1 * (eX + eR) + 2 * t1 * tp * cpX + tp * tp * (mX - mR),
          t1 * t1 * eY        + 2 * t1 * tp * cpY + tp * tp * mY
        );
      }
      ctx.strokeStyle = 'rgba(212,168,67,0.12)';
      ctx.lineWidth = 8; ctx.stroke();
    }

    // Rocket position
    let rx, ry, rangle;
    if (!isReturn) {
      const tp = clamp(pct / 0.62, 0, 1), t1 = 1 - tp;
      rx = t1*t1*(eX+eR) + 2*t1*tp*cpX + tp*tp*(mX-mR);
      ry = t1*t1*eY      + 2*t1*tp*cpY + tp*tp*mY;
      const dx = 2*(1-tp)*(cpX-(eX+eR)) + 2*tp*((mX-mR)-cpX);
      const dy = 2*(1-tp)*(cpY-eY)      + 2*tp*(mY-cpY);
      rangle = Math.atan2(dy, dx);
    } else {
      const tp = clamp((pct - 0.62) / 0.38, 0, 1), t1 = 1 - tp;
      rx = t1*t1*(mX-mR) + 2*t1*tp*cpX2 + tp*tp*(eX+eR);
      ry = t1*t1*mY      + 2*t1*tp*cpY2 + tp*tp*eY;
      const dx = 2*(1-tp)*(cpX2-(mX-mR)) + 2*tp*((eX+eR)-cpX2);
      const dy = 2*(1-tp)*(cpY2-mY)      + 2*tp*(eY-cpY2);
      rangle = Math.atan2(dy, dx);
    }

    // Rocket trail
    const TRAIL = 50;
    for (let i = TRAIL; i >= 0; i--) {
      const alpha = (1 - i / TRAIL) * 0.3;
      const sz    = (1 - i / TRAIL) * 3;
      ctx.beginPath();
      ctx.arc(
        rx - Math.cos(rangle) * i * 2,
        ry - Math.sin(rangle) * i * 2,
        sz, 0, PI2
      );
      ctx.fillStyle = `rgba(255,160,50,${alpha})`; ctx.fill();
    }

    // EARTH
    drawPlanet(eX, eY, eR, {
      hi: '#8ecfff', mid: '#3d8fd4', lo: '#1a4a82',
      atm: 'rgba(100,180,255,0.12)'
    }, null, null, null, ts);

    // Earth continents (rotating slowly)
    ctx.save(); ctx.translate(eX, eY); ctx.rotate(ts * 0.000035);
    ctx.beginPath(); ctx.arc(0, 0, eR, 0, PI2); ctx.clip();
    // N America
    ctx.beginPath(); ctx.ellipse(-eR*.18, -eR*.08, eR*.22, eR*.3, 0.4, 0, PI2);
    ctx.fillStyle = 'rgba(60,140,50,0.45)'; ctx.fill();
    // S America
    ctx.beginPath(); ctx.ellipse(-eR*.08, eR*.2, eR*.12, eR*.22, -0.3, 0, PI2);
    ctx.fillStyle = 'rgba(60,140,50,0.4)'; ctx.fill();
    // Europe/Africa
    ctx.beginPath(); ctx.ellipse(eR*.14, eR*.05, eR*.1, eR*.25, 0.1, 0, PI2);
    ctx.fillStyle = 'rgba(60,140,50,0.38)'; ctx.fill();
    // Asia
    ctx.beginPath(); ctx.ellipse(eR*.3, -eR*.15, eR*.2, eR*.18, 0.2, 0, PI2);
    ctx.fillStyle = 'rgba(60,140,50,0.38)'; ctx.fill();
    // Cloud wisps
    ctx.beginPath(); ctx.ellipse(-eR*.1, -eR*.3, eR*.25, eR*.06, -0.2, 0, PI2);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(eR*.05, eR*.35, eR*.3, eR*.05, 0.4, 0, PI2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    // Terminator
    const et = ctx.createLinearGradient(eR*.15, 0, eR*.72, 0);
    et.addColorStop(0, 'rgba(0,0,0,0)'); et.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = et; ctx.fillRect(-eR, -eR, eR*2, eR*2);
    ctx.restore();

    // Earth label
    ctx.textAlign = 'center';
    ctx.font = `bold 13px 'Space Mono', monospace`;
    ctx.fillStyle = '#d4a843';
    ctx.fillText('EARTH', eX, eY + eR + 24);
    ctx.font = `10px 'Space Mono', monospace`;
    ctx.fillStyle = 'rgba(212,168,67,0.45)';
    ctx.fillText('Kennedy Space Center', eX, eY + eR + 40);

    // MOON
    drawPlanet(mX, mY, mR, {
      hi: '#efe0c0', mid: '#c8b080', lo: '#8a7040',
      atm: 'rgba(255,220,150,0.05)'
    }, [
      [-0.2, -0.2, 0.18], [0.1, 0.25, 0.12],
      [-0.1, 0.3, 0.09],  [0.3, -0.1, 0.1],
      [0.05, -0.3, 0.07], [-0.3, 0.1, 0.06],
    ], 'MOON', 'Flyby Apr 6', ts);

    // Distance label
    ctx.textAlign = 'center';
    ctx.font = `10px 'Space Mono', monospace`;
    ctx.fillStyle = 'rgba(212,168,67,0.32)';
    ctx.fillText('≈ 238,855 miles', W * 0.5, cpY + 18);

    // Rocket
    const rocketScale = clamp(H * 0.022, 0.9, 2.0);
    drawRocket(rx, ry, rocketScale, rangle, ts);

    // Mission % label above rocket
    ctx.textAlign = 'center';
    ctx.font = `bold 11px 'Space Mono', monospace`;
    ctx.fillStyle = '#d4a843';
    ctx.fillText(`${Math.round(mPct() * 100)}% complete`, rx, ry - 30);

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ── 6. TOKEN RING CANVAS ─────────────────────────────────── */
(function initTokenRing() {
  const canvas = $('tokenRing');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let prog = 0, started = false, animId;

  function draw() {
    prog = Math.min(prog + 0.008, 1);
    ctx.clearRect(0, 0, 260, 260);
    const cx = 130, cy = 130, mid = 95, lw = 30;

    // Background ring
    ctx.beginPath(); ctx.arc(cx, cy, mid, 0, PI2);
    ctx.strokeStyle = 'rgba(212,168,67,0.07)'; ctx.lineWidth = lw; ctx.stroke();

    // Progress segments — chunked with gaps
    const SEGMENTS = [
      { pct: 1.0, color: '#d4a843', label: 'Community' }
    ];
    let cumAngle = -PI / 2;
    const GAP = 0.02;
    for (const seg of SEGMENTS) {
      const sweep = PI2 * seg.pct * prog - GAP * 2;
      if (sweep <= 0) continue;
      ctx.beginPath();
      ctx.arc(cx, cy, mid, cumAngle + GAP, cumAngle + sweep + GAP);
      ctx.strokeStyle = seg.color; ctx.lineWidth = lw;
      ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
      cumAngle += PI2 * seg.pct;
    }

    // End glow dot
    if (prog > 0.02) {
      const ea = -PI / 2 + PI2 * prog;
      const edX = cx + Math.cos(ea) * mid;
      const edY = cy + Math.sin(ea) * mid;
      const eg = ctx.createRadialGradient(edX, edY, 0, edX, edY, 18);
      eg.addColorStop(0, 'rgba(242,200,96,0.6)');
      eg.addColorStop(1, 'rgba(242,200,96,0)');
      ctx.beginPath(); ctx.arc(edX, edY, 18, 0, PI2);
      ctx.fillStyle = eg; ctx.fill();
      ctx.beginPath(); ctx.arc(edX, edY, 6, 0, PI2);
      ctx.fillStyle = '#f2c860'; ctx.fill();
    }

    if (prog < 1) animId = requestAnimationFrame(draw);
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !started) {
      started = true; animId = requestAnimationFrame(draw); obs.disconnect();
    }
  }, { threshold: 0.2 });
  if (canvas.parentElement) obs.observe(canvas.parentElement);
})();

/* ── 7. MISSION DATA ──────────────────────────────────────── */
const MISSION = {
  LAUNCH: new Date('2026-04-01T22:35:00Z').getTime(),
  SPLASH: new Date('2026-04-10T18:00:00Z').getTime(),
  PHASES: [
    { start: 0,                                                          label: 'Pre-Launch',          status: 'Awaiting liftoff' },
    { start: new Date('2026-04-01T22:35:00Z').getTime(),                 label: 'Earth Orbit',         status: 'Systems check in low orbit' },
    { start: new Date('2026-04-02T22:00:00Z').getTime(),                 label: 'Translunar Injection', status: 'En route to the Moon' },
    { start: new Date('2026-04-05T18:00:00Z').getTime(),                 label: 'Lunar Approach',      status: 'Approaching lunar vicinity' },
    { start: new Date('2026-04-06T10:00:00Z').getTime(),                 label: 'Lunar Flyby',         status: 'Orbiting far side of the Moon' },
    { start: new Date('2026-04-07T06:00:00Z').getTime(),                 label: 'Return Transit',      status: 'Heading back to Earth' },
    { start: new Date('2026-04-09T12:00:00Z').getTime(),                 label: 'Re-entry & Splashdown', status: 'Pacific Ocean splashdown' },
  ],
  LOG: [
    { t: 'Apr 2, 18:10 EDT', msg: 'Midcourse correction burn complete — trajectory nominal for lunar flyby on April 6.' },
    { t: 'Apr 2, 06:35 EDT', msg: 'Translunar injection burn complete. Orion "Integrity" heading to Moon at ~25,000 mph.' },
    { t: 'Apr 2, 00:40 EDT', msg: 'Crew completes proximity operations demonstration — first mission objective achieved.' },
    { t: 'Apr 1, 23:20 EDT', msg: 'Commander Wiseman: "We have a beautiful moonrise." Solar array wings fully deployed.' },
    { t: 'Apr 1, 22:35 EDT', msg: 'SLS rocket lifts off from Launch Pad 39B, Kennedy Space Center. First crewed lunar mission since 1972.' },
    { t: 'Apr 1, 20:00 EDT', msg: 'Fuel loading complete. Final systems checks initiated. 80% favorable weather confirmed.' },
    { t: 'Apr 1, 15:00 EDT', msg: 'Crew suit-up begins at Neil Armstrong Operations & Checkout Building. Clear skies at the Cape.' },
  ],
};

function getMissionPct() {
  const n = Date.now();
  if (n < MISSION.LAUNCH) return 0;
  if (n >= MISSION.SPLASH) return 100;
  return Math.round((n - MISSION.LAUNCH) / (MISSION.SPLASH - MISSION.LAUNCH) * 100);
}

function getCurrentPhase() {
  const n = Date.now();
  let p = MISSION.PHASES[0];
  for (const ph of MISSION.PHASES) { if (n >= ph.start) p = ph; }
  return p;
}

function getMissionDay() {
  const n = Date.now();
  if (n < MISSION.LAUNCH) return 0;
  return Math.min(Math.floor((n - MISSION.LAUNCH) / 86400000) + 1, 10);
}

(function initMissionData() {
  // Build log
  const logBody = $('logBody');
  if (logBody) {
    logBody.innerHTML = MISSION.LOG.map(e =>
      `<div class="log-entry"><span class="log-t">${e.t}</span><span class="log-msg">${e.msg}</span></div>`
    ).join('');
  }

  function update() {
    const phase = getCurrentPhase();
    const day   = getMissionDay();
    const pct   = getMissionPct();

    // Nav hero texts
    const heroText = $('heroLiveText');
    if (heroText) heroText.textContent = day >= 1
      ? `Artemis II · Day ${day} · ${phase.label}`
      : 'Artemis II · Launch Day · Kennedy Space Center';

    // Mini stats
    const msDay = $('msDay'); if (msDay) msDay.textContent = day || '—';
    const msPct = $('msPct'); if (msPct) msPct.textContent = pct + '%';

    // Orbit badge
    const orbPct = $('orbPct'); if (orbPct) orbPct.textContent = pct + '%';

    // Mission stats
    const mstatDay   = $('mstatDay');   if (mstatDay)   mstatDay.textContent   = day || '—';
    const mstatPhase = $('mstatPhase'); if (mstatPhase) mstatPhase.textContent = phase.label.split(' ')[0];
    const mstatStatus = $('mstatStatus'); if (mstatStatus) mstatStatus.textContent = phase.status;

    // Log timestamp
    const logTs = $('logTs');
    if (logTs) logTs.textContent = 'Now: ' + new Date().toUTCString().slice(0, 22);
  }

  update();
  setInterval(update, 30000);
  setInterval(() => {
    const el = $('logTs');
    if (el) el.textContent = 'Now: ' + new Date().toUTCString().slice(0, 22);
  }, 1000);
})();

/* ── 8. NAV ───────────────────────────────────────────────── */
(function initNav() {
  const burger = $('navBurger');
  const links  = $('navLinks');
  const nav    = $('nav');

  burger?.addEventListener('click', () => {
    burger.classList.toggle('open');
    links?.classList.toggle('open');
  });

  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger?.classList.remove('open');
      links?.classList.remove('open');
    });
  });

  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  // Active link tracking
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
    });
    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
    });
  }, { passive: true });
})();

/* ── 9. SCROLL ANIMATIONS (bulletproof) ──────────────────── */
(function initScrollAnim() {
  const style = document.createElement('style');
  style.textContent = `
    [data-anim] { transition: opacity 0.8s ease, transform 0.8s ease; }
    [data-anim="fade-up"]    { opacity:0; transform:translateY(46px); }
    [data-anim="fade-left"]  { opacity:0; transform:translateX(-46px); }
    [data-anim="fade-right"] { opacity:0; transform:translateX(46px); }
    [data-anim="fade-in"]    { opacity:0; transform:none; }
    [data-anim="zoom-in"]    { opacity:0; transform:scale(0.85); }
    [data-anim].anim-in      { opacity:1 !important; transform:none !important; }
  `;
  document.head.appendChild(style);

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const delay = parseInt(e.target.dataset.delay || '0');
      setTimeout(() => e.target.classList.add('anim-in'), delay);
      obs.unobserve(e.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });

  $$('[data-anim]').forEach(el => obs.observe(el));

  // Absolute safety fallback
  setTimeout(() => {
    $$('[data-anim]:not(.anim-in)').forEach(el => el.classList.add('anim-in'));
  }, 2500);
})();

/* ── 10. HERO PARALLAX ────────────────────────────────────── */
(function initParallax() {
  const content = document.querySelector('.hero-content');
  const statue  = document.querySelector('.hero-statue-wrap');
  const orbit   = $('heroOrbit');
  let ticking   = false;

  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (content) content.style.transform = `translateY(${y * 0.12}px)`;
      if (statue)  statue.style.transform  = `translateY(${y * 0.06}px)`;
      if (orbit)   orbit.style.transform   = `translateY(${y * 0.08}px)`;
      ticking = false;
    });
  }, { passive: true });
})();

/* ── 11. COPY CA ──────────────────────────────────────────── */
(function initCopyCA() {
  const btn  = $('caBtn');
  const addr = $('caAddr');
  if (!btn || !addr) return;

  btn.addEventListener('click', () => {
    const text = addr.textContent.trim();
    if (text.toLowerCase().includes('paste')) {
      btn.textContent = 'No CA yet!';
      setTimeout(() => {
        btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="3" width="9" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M4 3V2a1 1 0 011-1h7a1 1 0 011 1v9a1 1 0 01-1 1h-1" stroke="currentColor" stroke-width="1.2"/></svg>COPY CA`;
      }, 1500);
      return;
    }

    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
    });

    btn.textContent = '✓ COPIED!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="3" width="9" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M4 3V2a1 1 0 011-1h7a1 1 0 011 1v9a1 1 0 01-1 1h-1" stroke="currentColor" stroke-width="1.2"/></svg>COPY CA`;
      btn.classList.remove('copied');
    }, 2500);
  });
})();

/* ── 12. NUMBER COUNTERS ──────────────────────────────────── */
(function initCounters() {
  function formatNum(n) {
    if (n >= 1e9)  return (n / 1e9).toFixed(0) + 'B';
    if (n >= 1e6)  return (n / 1e6).toFixed(0) + 'M';
    if (n >= 1e3)  return n.toLocaleString();
    return String(n);
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const target = parseInt(e.target.dataset.count);
      if (isNaN(target)) return;
      const dur   = 1800;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / dur, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        e.target.textContent = formatNum(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      obs.unobserve(e.target);
    });
  }, { threshold: 0.5 });

  $$('[data-count]').forEach(el => obs.observe(el));
})();

/* ── 13. CREW CARD HOVER EFFECTS ──────────────────────────── */
(function initCrewEffects() {
  $$('.crew-card').forEach(card => {
    const img = card.querySelector('.cc-img');
    if (!img) return;

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `
        perspective(800px)
        translateY(-8px)
        rotateX(${-y * 6}deg)
        rotateY(${x * 6}deg)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease, border-color 0.35s ease, box-shadow 0.35s ease';
      card.style.transform  = '';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease, border-color 0.35s ease, box-shadow 0.35s ease';
    });
  });
})();

/* ── 14. SECTION ENTRANCE EFFECTS ─────────────────────────── */
(function initSectionEffects() {
  // Add subtle scale pulse to section tags when they enter view
  const tags = $$('.sec-tag, .section-tag');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.style.animation = 'none';
      e.target.getBoundingClientRect(); // force reflow
      e.target.style.animation = '';
      obs.unobserve(e.target);
    });
  }, { threshold: 0.8 });
  tags.forEach(t => obs.observe(t));
})();

/* ── 15. SMOOTH SCROLL OFFSET ─────────────────────────────── */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // nav height
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

console.log('%c☽ ARTEMIS $ARTMS ☽', 'font-size:24px;color:#d4a843;font-family:serif;font-weight:bold');
console.log('%cGoddess of the Moon · Solana · 2026', 'font-size:12px;color:#6a6258');
console.log('%chttps://pump.fun', 'font-size:11px;color:#4fc3f7');