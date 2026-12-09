(() => { const c = document.getElementById('cc-particles'); if (!c)
    return; const x = c.getContext('2d'); let w, h, dots = [], mouse = { x: -999, y: -999 }; const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; const kct = document.body.classList.contains('kct-body'); const dotColor = kct ? 'rgba(213,151,67,.62)' : 'rgba(20,157,138,.58)'; const lineColor = kct ? 'rgba(213,151,67,' : 'rgba(20,157,138,'; function resize() { w = innerWidth; h = innerHeight; const d = devicePixelRatio || 1; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); dots = Array.from({ length: Math.min(85, Math.floor(w / 15)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .36, vy: (Math.random() - .5) * .36, r: 1 + Math.random() * 1.3 })); } function draw() { x.clearRect(0, 0, w, h); dots.forEach((p, i) => { if (!reduced) {
    p.x += p.vx;
    p.y += p.vy;
} if (p.x < 0 || p.x > w)
    p.vx *= -1; if (p.y < 0 || p.y > h)
    p.vy *= -1; let md = Math.hypot(p.x - mouse.x, p.y - mouse.y); if (md < 130 && !reduced) {
    p.x += (p.x - mouse.x) / (md || 1) * .6;
    p.y += (p.y - mouse.y) / (md || 1) * .6;
} x.fillStyle = dotColor; x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); for (let j = i + 1; j < dots.length; j++) {
    let q = dots[j], dist = Math.hypot(p.x - q.x, p.y - q.y);
    if (dist < 115) {
        x.strokeStyle = `${lineColor}${.14 * (1 - dist / 115)})`;
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(q.x, q.y);
        x.stroke();
    }
} }); if (!reduced)
    requestAnimationFrame(draw); } addEventListener('resize', resize); addEventListener('mousemove', e => mouse = { x: e.clientX, y: e.clientY }); resize(); draw(); })();
