const $ = s => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Repeat the ribbon text so it loops without a gap */
$("#ribbon").textContent = $("#ribbon").textContent.repeat(6);

/* ---------- Videos: play silently only while visible ---------- */
const watch = new IntersectionObserver(list => list.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !still && !$("#box").open) v.play().catch(() => {});
  else v.pause();
}), { threshold: 0.4 });
document.querySelectorAll(".shot video").forEach(v => watch.observe(v));

/* ---------- Click a video to open it with sound ---------- */
const box = $("#box"), big = $("#boxVideo");
document.querySelectorAll(".shot").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".shot video").forEach(v => v.pause());
  big.src = btn.querySelector("video").getAttribute("src");
  $("#boxTitle").textContent = btn.dataset.title;
  box.showModal();
  big.play().catch(() => {});
}));
$("#close").addEventListener("click", () => box.close());
box.addEventListener("click", e => { if (e.target === box) box.close(); });
box.addEventListener("close", () => {
  big.pause(); big.removeAttribute("src");
  document.querySelectorAll(".shot video").forEach(v => { watch.unobserve(v); watch.observe(v); });
});

/* ---------- Cards grow in as you scroll to them ---------- */
const show = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); show.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => show.observe(el));
/* remove the class after the animation so hover effects work again */
document.addEventListener("animationend", e => { if (e.animationName === "grow") e.target.classList.remove("in"); });

/* ---------- View counters count up ---------- */
const count = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting || still) return;
  count.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, start = performance.now();
  (function step(now) {
    const k = Math.min(1, Math.max(0, (now - start) / 1200));
    el.textContent = Math.max(1, Math.round(end * k)) + el.dataset.suffix;
    if (k < 1) requestAnimationFrame(step);
  })(start);
}));
document.querySelectorAll("[data-count]").forEach(el => count.observe(el));

/* ---------- Poster tilt, flower parallax and growing showreel ---------- */
const poster = $("#poster"), flowers = document.querySelectorAll("[data-depth]");
addEventListener("pointermove", e => {
  if (still) return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  poster.style.transform = `rotate(2.5deg) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
  flowers.forEach(f => f.style.translate = `${x * f.dataset.depth}px ${y * f.dataset.depth}px`);
});
function onScroll() {
  if (still) return;
  const r = $("#arch").getBoundingClientRect();
  const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.8)));
  $("#arch").style.setProperty("--s", (0.78 + k * 0.22).toFixed(3));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Falling petals, plus a little burst where you tap ---------- */
const cv = $("#petals"), ctx = cv.getContext("2d");
const colours = ["#ff8fbd", "#e0348b", "#ffc1d9", "#f7b32b"];
const make = (x, y, vx, vy, life) => ({ x, y, vx, vy, life, r: 4 + Math.random() * 6, a: Math.random() * 6.3, c: colours[Math.random() * 4 | 0] });
let bits = [];
function size() { cv.width = innerWidth; cv.height = innerHeight; }
size(); addEventListener("resize", size);
const amount = innerWidth < 700 ? 14 : 30;
for (let i = 0; i < amount; i++) bits.push(make(Math.random() * innerWidth, Math.random() * innerHeight, 0, 0.4 + Math.random() * 0.8, Infinity));
addEventListener("pointerdown", e => {
  if (still) return;
  for (let i = 0; i < 12; i++) bits.push(make(e.clientX, e.clientY, Math.cos(i / 12 * 6.3) * 3, Math.sin(i / 12 * 6.3) * 3, 50));
});
function fall() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(p => p.life-- > 0);
  for (const p of bits) {
    p.a += 0.02; p.x += p.vx + Math.sin(p.a) * 0.6; p.y += p.vy;
    if (p.y > cv.height + 12) { p.y = -12; p.x = Math.random() * cv.width; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    ctx.globalAlpha = Math.min(0.75, p.life / 30); ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 6.3); ctx.fill(); ctx.restore();
  }
  requestAnimationFrame(fall);
}
if (!still) fall();
