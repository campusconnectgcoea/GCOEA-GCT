/* GCoEAGymkhana — interaction & animation layer (no dependencies) */
(function () {
    var d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
    function init() {
        var body = d.body, dash = body.classList.contains('dashboard-body');
        /* scroll progress (public + detail pages) */
        if (!dash) {
            var bar = d.createElement('div');
            bar.className = 'fx-progress';
            body.appendChild(bar);
        }
        var nav = d.querySelector('.navbar');
        function onScroll() {
            var y = window.scrollY, h = d.documentElement.scrollHeight - innerHeight;
            if (bar)
                bar.style.width = (h > 0 ? y / h * 100 : 0) + '%';
            if (nav)
                nav.classList.toggle('fx-scrolled', y > 20);
        }
        addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        /* aurora backgrounds */
        var hero = d.querySelector('.hero-section');
        var aur = '<i></i><i></i><i></i>';
        if (hero) {
            var a = d.createElement('div');
            a.className = 'fx-aurora';
            a.innerHTML = aur;
            hero.insertBefore(a, hero.firstChild);
        }
        if (body.classList.contains('auth-body')) {
            var b = d.createElement('div');
            b.className = 'fx-aurora';
            b.innerHTML = aur;
            body.insertBefore(b, body.firstChild);
        }
        /* scroll reveal with stagger */
        if (!dash) {
            var groups = ['.problem-grid', '.features-grid', '.how-grid', '.flowchart-container', '.final-buttons'];
            var singles = '.section-tag,.section-title,.section-subtitle,.btn-pill,.final-cta-section h2,.final-cta-section p,.step-item,.flow-box';
            var items = [];
            groups.forEach(function (g) { $$(g).forEach(function (grp) { $$(':scope > *', grp).forEach(function (el, i) { el.style.setProperty('--d', i * 110 + 'ms'); items.push(el); }); }); });
            $$(singles).forEach(function (el) { if (items.indexOf(el) < 0 && !el.closest('.hero-section'))
                items.push(el); });
            if ('IntersectionObserver' in window && !reduce) {
                var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) {
                    e.target.classList.add('in');
                    io.unobserve(e.target);
                } }); }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
                items.forEach(function (el) { el.classList.add('fx-reveal'); io.observe(el); });
            }
        }
        /* ripple on buttons */
        d.addEventListener('click', function (e) {
            var btn = e.target.closest('.btn-primary,.btn-secondary,.btn-pill,.organisation-primary-action,button[type=submit],.icon-btn');
            if (!btn || reduce)
                return;
            var r = btn.getBoundingClientRect(), s = Math.max(r.width, r.height) / 2, sp = d.createElement('span');
            sp.className = 'fx-ripple';
            sp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
            if (getComputedStyle(btn).position === 'static')
                btn.style.position = 'relative';
            btn.appendChild(sp);
            setTimeout(function () { sp.remove(); }, 700);
        });
        /* cursor spotlight on cards */
        var spotSel = '.feature-card,.problem-card,.how-card,.testimonial-card,.event-card,.organisation-panel,.officer-card';
        d.addEventListener('mouseover', function (e) { var c = e.target.closest(spotSel); if (c)
            c.classList.add('fx-spot'); });
        d.addEventListener('mousemove', function (e) {
            var c = e.target.closest(spotSel);
            if (!c)
                return;
            var r = c.getBoundingClientRect();
            c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            c.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
        /* 3D tilt on hero mockup */
        var mock = d.querySelector('.dashboard-mockup');
        if (mock && !reduce && matchMedia('(hover:hover)').matches) {
            mock.addEventListener('mousemove', function (e) {
                var r = mock.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
                mock.style.transform = 'perspective(1100px) rotateY(' + x * 7 + 'deg) rotateX(' + -y * 6 + 'deg)';
            });
            mock.addEventListener('mouseleave', function () { mock.style.transform = ''; });
        }
        /* Explore Gymkhana: icon per node + stagger index (tree is rendered lazily) */
        var tree = d.getElementById('gymkhanaTree');
        if (tree) {
            new MutationObserver(function () {
                $$('.tree-node', tree).forEach(function (n, i) { n.style.setProperty('--n', i); });
            }).observe(tree, { childList: true, subtree: true });
        }
        /* Admin / Super Admin: banner with live stats */
        var theme = body.classList.contains('admin-theme') ? 'admin' : body.classList.contains('super-theme') ? 'super' : null;
        if (theme)
            buildBanner(theme);
    }
    function buildBanner(theme) {
        var sec = d.querySelector('.dashboard-section.active-section') || d.querySelector('.dashboard-section');
        var head = sec && sec.querySelector('.section-header-row');
        if (!head)
            return;
        var title = head.querySelector('h2'), sub = head.querySelector('p');
        var ban = d.createElement('div');
        ban.className = 'fx-banner';
        var icon = theme === 'admin' ? 'layers' : 'shield-check';
        ban.innerHTML = '<h2><i data-i="' + icon + '"></i><span>' + (title ? title.textContent : '') + '</span></h2><p>' + (sub ? sub.textContent : '') + '</p>' +
            '<div class="fx-stats">' +
            '<div class="fx-stat"><i data-i="inbox"></i><div><b data-k="total">0</b><small>Total items</small></div></div>' +
            '<div class="fx-stat"><i data-i="clock"></i><div><b data-k="pending">0</b><small>Pending approval</small></div></div>' +
            '<div class="fx-stat"><i data-i="check-circle"></i><div><b data-k="approved">0</b><small>Approved</small></div></div>' +
            '<div class="fx-stat"><i data-i="x-circle"></i><div><b data-k="rejected">0</b><small>Rejected</small></div></div></div>';
        head.parentNode.insertBefore(ban, head);
        var src = theme === 'admin' ? d.getElementById('adminTableBody') : d.getElementById('superAdminItemsContainer');
        var cur = { total: 0, pending: 0, approved: 0, rejected: 0 };
        function count(el, to) {
            var from = cur[el.dataset.k] || 0;
            cur[el.dataset.k] = to;
            if (from === to)
                return;
            if (reduce) {
                el.textContent = to;
                return;
            }
            var t0 = performance.now();
            (function step(t) { var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1)
                requestAnimationFrame(step); })(t0);
        }
        function update() {
            var rows = theme === 'admin' ? $$('tr', src) : $$(':scope > div', src);
            var n = { total: 0, pending: 0, approved: 0, rejected: 0 };
            rows.forEach(function (r) {
                if (!r.querySelector('td,h4'))
                    return;
                if (theme === 'admin' && r.children.length < 4)
                    return;
                var t = r.textContent;
                n.total++;
                if (/Approved/i.test(t) && !/Pending/i.test(t))
                    n.approved++;
                else if (/Rejected/i.test(t))
                    n.rejected++;
                else
                    n.pending++;
            });
            $$('.fx-stat b', ban).forEach(function (b) { count(b, n[b.dataset.k]); });
        }
        if (src) {
            new MutationObserver(update).observe(src, { childList: true, subtree: true });
            update();
        }
        head.classList.add('fx-keep');
        head.style.display = 'none';
    }
    if (d.readyState === 'loading')
        d.addEventListener('DOMContentLoaded', init);
    else
        init();
})();
