const root = document.documentElement;

/* Mobile navigation */
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.getElementById("nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu"
  );
}

menuButton.addEventListener("click", () => {
  setMenu(!navLinks.classList.contains("open"));
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => setMenu(false));
});

/* Scroll progress */
const progressBar = document.getElementById("scroll-progress");

function updateScrollProgress() {
  const scrollable = root.scrollHeight - window.innerHeight;
  const progress = scrollable > 0
    ? (window.scrollY / scrollable) * 100
    : 0;

  progressBar.style.height = `${progress}%`;
}

window.addEventListener("scroll", updateScrollProgress, {
  passive: true
});

updateScrollProgress();

/* Active navigation link */
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.querySelectorAll("a").forEach(link => {
        const isActive =
          link.getAttribute("href") === `#${entry.target.id}`;

        link.classList.toggle("active", isActive);
      });
    });
  }, {
    rootMargin: "-30% 0px -60% 0px"
  });

  document.querySelectorAll("section[id]").forEach(section => {
    observer.observe(section);
  });
}

/* Current year */
document.getElementById("year").textContent =
  new Date().getFullYear();

/* Contact form: opens the visitor's email app */
document.getElementById("contact-form").addEventListener("submit", event => {
  event.preventDefault();

  const data = new FormData(event.currentTarget);

  const subject = encodeURIComponent(data.get("subject"));

  const body = encodeURIComponent(
    `Name: ${data.get("name")}\n` +
    `Email: ${data.get("email")}\n\n` +
    `${data.get("message")}`
  );

  window.location.href =
    `mailto:shahalam15255@gmail.com?subject=${subject}&body=${body}`;
});

/* =====================================================
   ANIMATION LAYER
   ===================================================== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Hero letters ---------- */
const heroTitle = $(".hero-display");
if (heroTitle) {
  const text = heroTitle.textContent.trim();
  heroTitle.textContent = "";
  [...text].forEach((c, i) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.style.setProperty("--i", i);
    s.textContent = c;
    s.setAttribute("aria-hidden", "true");
    heroTitle.appendChild(s);
  });
}

/* ---------- Preloader ---------- */
document.body.classList.add("is-loading");
const preloader = $("#preloader");
let siteStarted = false;
function startSite() {
  if (siteStarted) return;
  siteStarted = true;
  // 1) welcome screen lifts away like a curtain
  preloader.classList.add("done");
  document.body.classList.remove("is-loading");
  // 2) only after the curtain has cleared does the hero build itself, step by step
  setTimeout(() => document.body.classList.add("ready"), reduceMotion ? 0 : 950);
}
window.addEventListener("load", () => setTimeout(startSite, reduceMotion ? 0 : 2700));
setTimeout(startSite, 5000); // safety net

/* ---------- Scroll reveal setup ---------- */
function markReveal(sel, opts = {}) {
  $$(sel).forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", `${(opts.stagger ? i * opts.stagger : 0) + (opts.delay || 0)}ms`);
  });
}
markReveal(".eyebrow");
// the hero intro is sequenced by the entrance timeline, not by scroll-reveal
$$(".hero-intro .eyebrow").forEach(e => { e.classList.remove("reveal"); e.style.removeProperty("--d"); });
markReveal(".side-note", { delay: 200 });
markReveal(".prose > *", { stagger: 90 });
markReveal(".research-copy > p, .research-copy h3, .research-copy h4, .lime-link", { stagger: 0 });
markReveal(".research-media", { delay: 150 });
markReveal(".projects-heading > p");
markReveal(".project-body > *", { stagger: 90 });
markReveal(".skill-row", { stagger: 110 });
markReveal(".cert", { stagger: 100 });
markReveal(".edu-panel", { stagger: 160 });
markReveal(".social-dock", { delay: 150 });
markReveal(".contact-note, .contact-list, .form", { stagger: 120 });

// stagger chips / contributions
$$(".chips, .contributions").forEach(list => {
  $$("li", list).forEach((li, i) => li.style.setProperty("--ci", i));
});

// big headings → masked line rise
$$(".section-heading h2, .projects-heading h2, .research-copy h2, .contact-grid h2").forEach(h => {
  const parts = h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML = parts
    .map((p, i) => `<span class="mask-line"><span style="--d:${i * 120}ms">${p}</span></span>`)
    .join("");
  h.dataset.mask = "1";
});

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

$$(".reveal, .section-kicker, .project, .timeline li, .chips, .contributions, [data-mask], .footer").forEach(el => io.observe(el));

// mask-lines inside a heading reveal when the heading enters
$$("[data-mask]").forEach(h => {
  const mo = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { $$(".mask-line", h).forEach(m => m.classList.add("in")); mo.disconnect(); }
  }, { threshold: 0.2 });
  mo.observe(h);
});

/* ---------- Scroll-driven: hero exit + word scene ---------- */
const heroStage = $(".hero-stage");
const heroEl = $(".hero");
const scene = $("#scene");
const words = $$(".scene-word");
let currentWord = -1;

function onScrollFx() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  if (heroStage && heroEl && !reduceMotion) {
    const p = Math.min(Math.max(y / (heroEl.offsetHeight * 0.9), 0), 1);
    heroStage.style.transform = `translateY(${-p * 90}px) scale(${1 - p * 0.06})`;
    heroStage.style.opacity = String(1 - p * 0.85);
  }

  if (scene) {
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - vh;
    const prog = Math.min(Math.max(-rect.top / total, 0), 1);
    const inView = rect.top < vh && rect.bottom > 0;
    let idx = inView ? Math.min(words.length - 1, Math.floor(prog * words.length * 0.999)) : -1;
    if (rect.top > vh * 0.35 && rect.top < vh) idx = 0; // show first word as the scene scrolls in
    if (idx !== currentWord) {
      currentWord = idx;
      words.forEach((w, i) => {
        w.classList.toggle("on", i === idx);
        w.classList.toggle("past", idx !== -1 && i < idx);
      });
    }
    const rate = (prog - 0.5) * 2;
    $$(".orb, .float-card", scene).forEach((el, i) => {
      el.style.marginTop = `${rate * (30 + i * 14)}px`;
    });
  }
}
window.addEventListener("scroll", onScrollFx, { passive: true });
onScrollFx();

/* ---------- Counters ---------- */
const counters = $$(".count");
const countIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const to = +el.dataset.to;
    const suffix = el.dataset.suffix || "";
    const t0 = performance.now();
    const loop = (now) => {
      const k = Math.min((now - t0) / 1600, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    countIO.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach(c => countIO.observe(c));

/* ---------- Falling particles (projects section) ---------- */
(function particles() {
  const canvas = $("#particles");
  const area = $("#projects");
  if (!canvas || !area || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  let W, H, dpr, parts = [], running = false, visible = false;
  const colors = ["#d8ff00", "#b7d700", "#f5f5f3", "#8a8f55"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * dpr;
    H = canvas.height = innerHeight * dpr;
  }
  resize();
  addEventListener("resize", resize);

  function spawn(initial) {
    const size = (6 + Math.random() * 12) * dpr;
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -size * 2,
      s: size,
      vy: (0.6 + Math.random() * 1.4) * dpr,
      vx: (Math.random() - 0.5) * 0.6 * dpr,
      r: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.05,
      sw: Math.random() * Math.PI * 2,
      c: colors[(Math.random() * colors.length) | 0]
    };
  }
  const count = innerWidth < 700 ? 14 : 28;
  for (let i = 0; i < count; i++) parts.push(spawn(true));

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      p.sw += 0.02;
      p.x += p.vx + Math.sin(p.sw) * 0.8 * dpr;
      p.y += p.vy;
      p.r += p.vr;
      if (p.y > H + p.s * 2) parts[i] = spawn(false);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = p.c;
      // leaf shape
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.quadraticCurveTo(p.s * 0.8, -p.s * 0.2, 0, p.s);
      ctx.quadraticCurveTo(-p.s * 0.8, -p.s * 0.2, 0, -p.s);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(draw);
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    canvas.classList.toggle("on", visible);
    if (visible && !running) { running = true; requestAnimationFrame(draw); }
    if (!visible) running = false;
  }, { threshold: 0.05 }).observe(area);
})();

/* ---------- Environmental game preview ---------- */
(function game() {
  const c = $("#game-canvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  const scoreEl = $("#game-score");
  const W = c.width, H = c.height;
  let t = 0, score = 0, running = false;
  const items = [];
  const clouds = [{ x: 60, y: 40, s: 1 }, { x: 300, y: 70, s: .7 }, { x: 430, y: 30, s: .9 }];
  const trees = [30, 120, 210, 330, 420];

  function spawn() {
    items.push({ x: 30 + Math.random() * (W - 60), y: -10, v: 1.2 + Math.random() * 1.2, kind: Math.random() < .7 ? "trash" : "leaf" });
  }

  function frame() {
    if (!running) return;
    t++;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0b1d2b"); g.addColorStop(1, "#16352f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // sun
    ctx.fillStyle = "rgba(216,255,0,.9)";
    ctx.beginPath(); ctx.arc(400, 60 + Math.sin(t / 60) * 4, 18, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(216,255,0,.12)";
    ctx.beginPath(); ctx.arc(400, 60, 34 + Math.sin(t / 30) * 3, 0, 7); ctx.fill();
    // clouds
    ctx.fillStyle = "rgba(255,255,255,.14)";
    clouds.forEach(cl => {
      cl.x += .25 * cl.s; if (cl.x > W + 50) cl.x = -60;
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, 14 * cl.s, 0, 7); ctx.arc(cl.x + 16 * cl.s, cl.y + 3, 11 * cl.s, 0, 7); ctx.arc(cl.x - 15 * cl.s, cl.y + 4, 10 * cl.s, 0, 7);
      ctx.fill();
    });
    // ground
    ctx.fillStyle = "#0c2018"; ctx.fillRect(0, H - 60, W, 60);
    ctx.fillStyle = "#143a2b"; ctx.fillRect(0, H - 60, W, 5);
    // trees swaying
    trees.forEach((x, i) => {
      const sway = Math.sin(t / 40 + i) * 3;
      ctx.fillStyle = "#4a3320"; ctx.fillRect(x - 3, H - 100, 6, 40);
      ctx.fillStyle = i % 2 ? "#1f6b3f" : "#2a8a4f";
      ctx.beginPath(); ctx.moveTo(x + sway, H - 150); ctx.lineTo(x - 26, H - 90); ctx.lineTo(x + 26, H - 90); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + sway * .7, H - 125); ctx.lineTo(x - 32, H - 70); ctx.lineTo(x + 32, H - 70); ctx.fill();
    });
    // player (bin) follows nearest item
    const target = items.find(i => i.y > 20) || { x: W / 2 };
    c._px = (c._px ?? W / 2) + (target.x - (c._px ?? W / 2)) * .08;
    const px = c._px, py = H - 40;
    ctx.fillStyle = "#d8ff00";
    ctx.fillRect(px - 20, py - 8, 40, 26);
    ctx.fillStyle = "#050505"; ctx.fillRect(px - 14, py - 2, 28, 3);
    ctx.fillStyle = "#050505"; ctx.fillRect(px - 2, py + 5, 4, 8);

    // items
    if (t % 55 === 0) spawn();
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.v;
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(t / 20 + i);
      if (it.kind === "trash") { ctx.fillStyle = "#c9c9ce"; ctx.fillRect(-6, -6, 12, 12); ctx.fillStyle = "#626269"; ctx.fillRect(-6, -6, 12, 3); }
      else { ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 9, 0, 0, 7); ctx.fill(); }
      ctx.restore();
      if (it.y > py - 10 && Math.abs(it.x - px) < 26) {
        items.splice(i, 1);
        score += it.kind === "trash" ? 10 : 5;
        scoreEl.textContent = String(score % 1000).padStart(3, "0");
        // sparkle
        for (let k = 0; k < 6; k++) { ctx.fillStyle = "#d8ff00"; ctx.fillRect(px + (Math.random() - .5) * 40, py - 10 - Math.random() * 20, 3, 3); }
      } else if (it.y > H) items.splice(i, 1);
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting && !reduceMotion;
    if (running) requestAnimationFrame(frame);
    if (reduceMotion && e.isIntersecting) { running = true; frame(); running = false; }
  }, { threshold: .1 }).observe(c);
})();

/* ---------- Research CNN preview: cycle predictions ---------- */
(function cnn() {
  const root = $(".cnn");
  if (!root) return;
  const rows = $$(".out-row", root);
  const label = $(".cnn-result", root);
  const names = ["Healthy leaf", "Leaf blast", "Brown spot", "Bacterial blight"];
  let n = 0, timer = null;

  function tick() {
    const win = n % names.length;
    const conf = 86 + Math.floor(Math.random() * 12);
    const rest = 100 - conf;
    rows.forEach((r, i) => {
      const w = i === win ? conf : Math.max(3, Math.round(rest * (0.2 + Math.random() * 0.5)));
      r.style.setProperty("--w", `${Math.min(w, 100)}%`);
      r.classList.toggle("top", i === win);
    });
    label.textContent = `${names[win]} · ${conf}%`;
    n++;
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !timer) { tick(); timer = setInterval(tick, 3000); }
    if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }, { threshold: .2 }).observe(root);
})();