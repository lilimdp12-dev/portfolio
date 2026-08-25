// Year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Header shadow on scroll
const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach((el, i) => {
  el.style.transitionDelay = `${Math.min(i * 40, 240)}ms`;
  io.observe(el);
});

// ---- Hero: rotating 3D wireframe icosahedron (hand-rolled, no deps) ----
(function heroScene() {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth = canvas.parentElement.clientWidth;
    h = canvas.clientHeight = canvas.parentElement.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Build icosahedron vertices/edges
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
  ];
  const norm = rawVerts.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });
  const edges = [
    [0,1],[0,5],[0,7],[0,10],[0,11],[1,5],[1,7],[1,8],[1,9],
    [2,3],[2,4],[2,6],[2,10],[2,11],[3,4],[3,6],[3,8],[3,9],
    [4,5],[4,9],[4,11],[5,9],[5,11],[6,7],[6,8],[6,10],
    [7,8],[7,10],[8,9],[9,3],[10,11],[9,8]
  ];

  let angleX = 0.3, angleY = 0.2;
  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function project([x, y, z], scale, cx, cy) {
    const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
    const cosY = Math.cos(angleY), sinY = Math.sin(angleY);
    let y1 = y * cosX - z * sinX;
    let z1 = y * sinX + z * cosX;
    let x1 = x * cosY + z1 * sinY;
    let z2 = -x * sinY + z1 * cosY;
    const perspective = 4 / (4 + z2);
    return [cx + x1 * scale * perspective, cy + y1 * scale * perspective, perspective];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.78;
    const cy = h * 0.42;
    const scale = Math.min(w, h) * 0.26;

    const projected = norm.map(v => project(v, scale, cx, cy));

    ctx.lineWidth = 1;
    edges.forEach(([a, b]) => {
      const [ax, ay, ap] = projected[a];
      const [bx, by, bp] = projected[b];
      const alpha = 0.15 + ((ap + bp) / 2 - 0.7) * 0.6;
      const grad = ctx.createLinearGradient(ax, ay, bx, by);
      grad.addColorStop(0, `rgba(124,92,255,${Math.max(0.08, alpha)})`);
      grad.addColorStop(1, `rgba(53,230,198,${Math.max(0.08, alpha)})`);
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    });

    projected.forEach(([x, y, p]) => {
      ctx.beginPath();
      ctx.arc(x, y, 1.6 * p, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(238,240,250,${0.5 * p})`;
      ctx.fill();
    });

    if (!prefersReducedMotion) {
      angleY += 0.0032 + mouseX * 0.0015;
      angleX += 0.0011 + mouseY * 0.0008;
      requestAnimationFrame(draw);
    }
  }

  draw();
  if (prefersReducedMotion) {
    // draw a single static frame, already done above
  }
})();
