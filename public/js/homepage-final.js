const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], R = document.documentElement, rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Particle network background */
const cv = $('#fx'), cx = cv.getContext('2d');
let W, H, P = [], m = { x: -999, y: -999 };
const col = '15,157,138';
function rs() { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); P = Array.from({ length: Math.min(90, W / 16 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45, r: Math.random() * 1.8 + .8 })); }
function tick() {
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
        if (!rm) {
            p.x += p.vx;
            p.y += p.vy;
        }
        if (p.x < 0 || p.x > W)
            p.vx *= -1;
        if (p.y < 0 || p.y > H)
            p.vy *= -1;
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
        if (d < 140) {
            p.x += dx / d * 1.8;
            p.y += dy / d * 1.8;
        }
        cx.fillStyle = `rgba(${col},.55)`;
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, 6.3);
        cx.fill();
        if (d < 170) {
            cx.strokeStyle = `rgba(255,45,85,${.45 * (1 - d / 170)})`;
            cx.beginPath();
            cx.moveTo(p.x, p.y);
            cx.lineTo(m.x, m.y);
            cx.stroke();
        }
    }
    for (let i = 0; i < P.length; i++)
        for (let j = i + 1; j < P.length; j++) {
            const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 120) {
                cx.strokeStyle = `rgba(${col},${.22 * (1 - d / 120)})`;
                cx.beginPath();
                cx.moveTo(a.x, a.y);
                cx.lineTo(b.x, b.y);
                cx.stroke();
            }
        }
    rm || requestAnimationFrame(tick);
}
addEventListener('resize', rs);
addEventListener('mousemove', e => { m.x = e.clientX; m.y = e.clientY; });
addEventListener('mouseout', () => m.x = -999);
rs();
tick();
/* Mobile menu, scroll progress, navbar shadow */
$('#bm').onclick = () => $('#lk').classList.toggle('o');
$$('#lk a').forEach(a => a.onclick = () => $('#lk').classList.remove('o'));
addEventListener('scroll', () => { $('#bar').style.width = scrollY / (R.scrollHeight - innerHeight) * 100 + '%'; $('header').classList.toggle('sc', scrollY > 8); }, { passive: true });
/* Reveal on scroll + counters */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) {
    e.target.classList.add('in');
    io.unobserve(e.target);
    if (e.target.hasAttribute('data-nt'))
        cnt(e.target);
} }), { threshold: .15 });
$$('.rv:not(.in)').forEach(e => io.observe(e));
function cnt(r) { r.querySelectorAll('[data-n]').forEach(b => { const n = +b.dataset.n, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1800); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString() + (k == 1 ? b.dataset.s : ''); k < 1 && requestAnimationFrame(f); })(t0); }); }
/* Card spotlight, hero tilt, magnetic buttons */
$$('.card').forEach(c => c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }));
const st = $('.stage');
st.onmousemove = e => { const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; st.firstElementChild.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`; };
st.onmouseleave = () => st.firstElementChild.style.transform = '';
$$('.mag').forEach(b => { b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28 - 3}px)`; }); b.addEventListener('mouseleave', () => b.style.transform = ''); });
/* Rotating headline */
const W2 = ['student achievements.', 'campus communities.', 'events & opportunities.', 'campus life at GCOEA.'];
let wi = 0;
const rt = $('#rot');
rm || setInterval(() => { wi = (wi + 1) % W2.length; rt.textContent = W2[wi]; rt.classList.remove('sw'); void rt.offsetWidth; rt.classList.add('sw'); }, 2800);
/* Hero image carousel: edit/add image URLs in this list */
const heroImages = [
    "https://res.cloudinary.com/tftyt9d0/image/upload/v1796358155/1stprizeskit.jpg",
    "https://res.cloudinary.com/tftyt9d0/image/upload/v1796545489/achieve5.jpg",
    "https://res.cloudinary.com/tftyt9d0/image/upload/v1796545487/achieve6.jpg",
    "https://res.cloudinary.com/tftyt9d0/image/upload/v1796545496/achieve1.jpg"
];
const hSlides = $('#heroCarouselSlides'), hDots = $('#heroDots');
if (hSlides && hDots) {
    const validHeroImages = heroImages.filter(u => u && !u.startsWith('ADD_IMAGE_URL_'));
    let hIndex = 0, hTimer;
    validHeroImages.forEach((url, i) => { const slide = document.createElement('div'); slide.className = 'hero-carousel-slide' + (i === 0 ? ' active' : ''); slide.style.backgroundImage = `url("${url}")`; hSlides.appendChild(slide); const dot = document.createElement('button'); dot.type = 'button'; dot.setAttribute('aria-label', `Show image ${i + 1}`); dot.className = i === 0 ? 'active' : ''; dot.onclick = () => showHero(i); hDots.appendChild(dot); });
    const showHero = i => { if (!validHeroImages.length)
        return; hIndex = (i + validHeroImages.length) % validHeroImages.length; hSlides.querySelectorAll('.hero-carousel-slide').forEach((el, n) => el.classList.toggle('active', n === hIndex)); hDots.querySelectorAll('button').forEach((el, n) => el.classList.toggle('active', n === hIndex)); };
    $('#heroPrev')?.addEventListener('click', () => showHero(hIndex - 1));
    $('#heroNext')?.addEventListener('click', () => showHero(hIndex + 1));
    if (validHeroImages.length > 1 && !rm) {
        hTimer = setInterval(() => showHero(hIndex + 1), 5000);
        $('#heroCarousel')?.addEventListener('mouseenter', () => clearInterval(hTimer));
        $('#heroCarousel')?.addEventListener('mouseleave', () => hTimer = setInterval(() => showHero(hIndex + 1), 5000));
    }
}
