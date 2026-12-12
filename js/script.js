/* =============================================================
   ICDCN 2027 — script.js
   Clean, consolidated JavaScript
   ============================================================= */

(function () {
    'use strict';

    // ===== MOBILE NAV TOGGLE =====
    const mobileMenuBtn = document.querySelector('.mobile-menu');
    const navLinks      = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // ===== MOBILE DROPDOWN TOGGLE =====
    document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
        toggle.addEventListener('click', function (e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                this.closest('.dropdown').classList.toggle('open');
            }
        });
    });

    // Close mobile nav when a final link (non-toggle) is clicked
    document.querySelectorAll('.nav-links a:not(.dropdown-toggle)').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                navLinks.classList.remove('active');
            }
        });
    });

    // ===== HEADER SCROLL STATE =====
    const header = document.querySelector('header');

    function updateHeader() {
        if (!header) return;
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
            header.classList.remove('transparent');
        } else {
            header.classList.remove('scrolled');
            header.classList.add('transparent');
        }
    }

    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader(); // run once on load

    // ===== SMOOTH SCROLLING for anchor links =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ===== HERO FADE-IN =====
    // CSS animation handles this via opacity + @keyframes fadeInUp.
    // The JS fallback below ensures visibility even if the animation
    // hasn't triggered (e.g. prefers-reduced-motion).
    window.addEventListener('load', () => {
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            heroContent.style.animationPlayState = 'running';
        }
    });

    // ===== SCROLL TO TOP =====
    const scrollBtn = document.querySelector('.scroll-top-btn');

    if (scrollBtn) {
        window.addEventListener('scroll', () => {
            scrollBtn.classList.toggle('visible', window.scrollY > 400);
        }, { passive: true });

        scrollBtn.addEventListener('click', () => {
            const startY   = window.scrollY;
            const duration = 800; // ← change this to control speed (ms)
            let startTime  = null;

            function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

            function step(timestamp) {
                if (!startTime) startTime = timestamp;
                const elapsed  = timestamp - startTime;
                const progress = Math.min(elapsed / duration, 1);
                window.scrollTo(0, startY * (1 - easeOutCubic(progress)));
                if (progress < 1) requestAnimationFrame(step);
            }

            requestAnimationFrame(step);
        });
    }


    // ===== SWIPER GALLERY =====
    if (typeof Swiper !== 'undefined') {
        new Swiper('.gallerySwiper', {
            loop: true,
            spaceBetween: 20,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                320:  { slidesPerView: 1 },
                640:  { slidesPerView: 2 },
                1024: { slidesPerView: 4 },
            },
        });
    }
    // ===== IMPORTANT DATES TABS =====
    document.querySelectorAll('.dates-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.dates-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.dates-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('dates-' + tab).classList.add('active');
    });
    // ===== DATES TAB SCROLL HINT =====
    const tabWrapper = document.querySelector('.dates-tab-wrapper');
    const tabTrack   = document.querySelector('.dates-tab-track');

    if (tabTrack && tabWrapper) {
        tabTrack.addEventListener('scroll', () => {
            const atEnd = tabTrack.scrollLeft + tabTrack.clientWidth >= tabTrack.scrollWidth - 4;
            tabWrapper.classList.toggle('scrolled-end', atEnd);
        }, { passive: true });
    }
});
    // ===== DATES TAB SCROLL + ARROW BUTTONS =====
    const tabWrapper   = document.querySelector('.dates-tab-wrapper');
    const tabTrack     = document.querySelector('.dates-tab-track');
    const arrowLeft    = document.querySelector('.dates-tab-arrow-left');
    const arrowRight   = document.querySelector('.dates-tab-arrow-right');
    const scrollHint   = document.querySelector('.dates-tab-scroll-hint');
    const scrollAmount = 120;

    function updateArrows() {
        if (!tabTrack) return;
        const atStart = tabTrack.scrollLeft <= 2;
        const atEnd   = tabTrack.scrollLeft + tabTrack.clientWidth >= tabTrack.scrollWidth - 4;

        if (arrowLeft)  arrowLeft.classList.toggle('hidden', atStart);
        if (arrowRight) arrowRight.classList.toggle('hidden', atEnd);
        if (scrollHint) scrollHint.style.display = atEnd ? 'none' : 'flex';
        if (tabWrapper) tabWrapper.classList.toggle('scrolled-end', atEnd);
    }

    if (arrowLeft) {
        arrowLeft.addEventListener('click', () => {
            tabTrack.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });
    }

    if (arrowRight) {
        arrowRight.addEventListener('click', () => {
            tabTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });
    }

    if (tabTrack) {
        tabTrack.addEventListener('scroll', updateArrows, { passive: true });
        updateArrows(); // run once on load to set initial state
    }
    // ===== AUTO-STRIKE PASSED DATES =====
(function () {
    const MONTHS = ['january','february','march','april','may','june','july',
                    'august','september','october','november','december'];

    // A deadline ends at the end of its (last) day in AoE (UTC-12),
    // which is 12:00 UTC on the following day.
    function deadline(text) {
        const m = text.match(/([A-Za-z]+)\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?,\s*(\d{4})/);
        if (!m) return null;
        const mon = MONTHS.indexOf(m[1].toLowerCase());
        if (mon < 0) return null;
        const day = parseInt(m[3] || m[2], 10);   // last day of a range like "January 4-7"
        return Date.UTC(parseInt(m[4], 10), mon, day + 1, 12, 0, 0);
    }

    document.querySelectorAll('.dates-panel .timeline-item').forEach(item => {
        const dates = item.querySelectorAll('.date');
        const current = dates[dates.length - 1];   // the new date, if the deadline was extended
        const t = current && deadline(current.textContent);
        if (t && Date.now() > t) item.classList.add('past');
    });
    // ===== INSTALL BANNER (shown once per visitor) =====
(function () {
    const banner = document.getElementById('installBanner');
    if (!banner) return;                                   // only exists on index.html

    const KEY = 'icdcn_install_done';
    const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    const set = () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} };

    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (standalone || get()) return;                       // installed, or already answered

    const yes = document.getElementById('installYes'),
          no  = document.getElementById('installNo'),
          x   = document.getElementById('installX'),
          msg = document.getElementById('installMsg');
    let deferred = null, timer = null;

    const show = () => { if (!get()) banner.hidden = false; };
    const done = () => { set(); banner.hidden = true; clearTimeout(timer); };

    // Chrome, Edge, Android: the browser tells us the site is installable
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; timer = setTimeout(show, 4000); });
    // iPhone / iPad: no such event, so we show the manual steps
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) timer = setTimeout(show, 4000);

    yes.addEventListener('click', async () => {
        if (deferred) {
            deferred.prompt();
            await deferred.userChoice;                     // either answer counts as "asked once"
            deferred = null;
            done();
        } else {                                           // iOS
            msg.innerHTML = 'Tap <b>Share</b> <i class="fas fa-arrow-up-from-bracket"></i>, then <b>Add to Home Screen</b>.';
            yes.hidden = true;
            no.textContent = 'Got it';
        }
    });
    no.addEventListener('click', done);
    x.addEventListener('click', done);
    addEventListener('appinstalled', done);
})();
})();
// ===== KEYNOTE PHOTO LOAD DETECTION =====
document.querySelectorAll('.keynote-card-photo img').forEach(img => {
    if (img.complete && img.naturalWidth > 0) {
        img.classList.add('loaded');
    } else {
        img.addEventListener('load', () => img.classList.add('loaded'));
    }
});
})();
