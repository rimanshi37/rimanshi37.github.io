
// Cosmic portfolio interactions — vanilla JavaScript, no libraries required.

const canvas = document.getElementById('starfield');
const ctx = canvas ? canvas.getContext('2d') : null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let stars = [];
let frameId = 0;

// ==========================================
// 1. ANIMATED STARFIELD BACKGROUND
// ==========================================

function resizeStars() {
  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;

  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(190, Math.floor(window.innerWidth / 6));

  stars = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.15 + 0.2,
    alpha: Math.random() * 0.55 + 0.15,
    drift: Math.random() * 0.16 + 0.025,
    twinkle: Math.random() * 0.018 + 0.003
  }));
}

function drawStars() {
  if (!ctx) return;

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const star of stars) {
    if (!reducedMotion) {
      star.y -= star.drift;

      star.alpha += (Math.random() - 0.5) * star.twinkle;
      star.alpha = Math.max(0.12, Math.min(0.78, star.alpha));

      if (star.y < -2) {
        star.y = window.innerHeight + 2;
        star.x = Math.random() * window.innerWidth;
      }
    }

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(190,218,255,${star.alpha})`;
    ctx.fill();
  }

  if (!reducedMotion) {
    frameId = requestAnimationFrame(drawStars);
  }
}

resizeStars();
drawStars();

window.addEventListener('resize', () => {
  cancelAnimationFrame(frameId);
  resizeStars();
  drawStars();
});


// ==========================================
// 2. SCROLL PROGRESS AND NAVIGATION
// ==========================================

const progress = document.getElementById('readingProgress');
const topbar = document.getElementById('topbar');

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - window.innerHeight;

  const percent = max > 0
    ? (window.scrollY / max) * 100
    : 0;

  if (progress) {
    progress.style.width = `${percent}%`;
  }

  if (topbar) {
    topbar.classList.toggle('scrolled', window.scrollY > 24);
  }
}

window.addEventListener('scroll', updateScrollUI, {
  passive: true
});

updateScrollUI();


// ==========================================
// 3. CURSOR GLOW EFFECT
// ==========================================

const cursorGlow = document.getElementById('cursorGlow');

if (
  cursorGlow &&
  window.matchMedia('(hover:hover) and (pointer:fine)').matches &&
  !reducedMotion
) {
  window.addEventListener('pointermove', event => {
    document.documentElement.style.setProperty(
      '--pointer-x',
      `${event.clientX}px`
    );

    document.documentElement.style.setProperty(
      '--pointer-y',
      `${event.clientY}px`
    );
  }, { passive: true });
}


// ==========================================
// 4. MOBILE NAVIGATION MENU
// ==========================================

const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

if (menuToggle && nav) {

  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');

    menuToggle.setAttribute(
      'aria-expanded',
      String(open)
    );

    menuToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation' : 'Open navigation'
    );
  });

  nav.querySelectorAll('a').forEach(link => {

    link.addEventListener('click', () => {

      nav.classList.remove('open');

      menuToggle.setAttribute('aria-expanded', 'false');

      menuToggle.setAttribute(
        'aria-label',
        'Open navigation'
      );

    });

  });
}


// ==========================================
// 5. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {

  const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add('visible');

        observer.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -30px 0px'
  });

  revealItems.forEach(item => {
    observer.observe(item);
  });

} else {

  revealItems.forEach(item => {
    item.classList.add('visible');
  });

}


// ==========================================
// 6. 3D PROJECT CARD TILT EFFECT
// ==========================================

if (
  !reducedMotion &&
  window.matchMedia('(hover:hover) and (pointer:fine)').matches
) {

  document.querySelectorAll('.project-card').forEach(card => {

    card.addEventListener('pointermove', event => {

      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.transform =
        `perspective(900px) rotateY(${x * 3.2}deg) rotateX(${-y * 3.2}deg) translateY(-4px)`;

    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });

  });

}


// ==========================================
// 7. ANIMATED STATISTICS COUNTERS
// ==========================================

const stats = document.querySelectorAll('.stat strong');

function animateStat(element) {

  const raw = element.textContent.trim();

  const match = raw.match(/^([\d,]+)(.*)$/);

  if (!match) return;

  const target = Number(match[1].replace(/,/g, ''));

  const suffix = match[2];

  if (!Number.isFinite(target) || target === 0) return;

  const duration = 1100;

  const start = performance.now();

  function tick(now) {

    const t = Math.min((now - start) / duration, 1);

    const eased = 1 - Math.pow(1 - t, 3);

    const value = Math.round(target * eased);

    element.innerHTML =
      value.toLocaleString('en-IN') + `<span>${suffix}</span>`;

    if (t < 1) {
      requestAnimationFrame(tick);
    }

  }

  requestAnimationFrame(tick);

}

if (
  'IntersectionObserver' in window &&
  !reducedMotion
) {

  const statObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        animateStat(entry.target);

        statObserver.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.75
  });

  stats.forEach(stat => {
    statObserver.observe(stat);
  });

}


// ==========================================
// 8. AUTOMATIC COPYRIGHT YEAR
// ==========================================

const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}


// =========================================================
// EXTRA INTERACTIONS — active section, subtle parallax,
// staggered reveals and accessible navigation behaviour.
// =========================================================

(() => {

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const finePointer = window.matchMedia(
    '(hover:hover) and (pointer:fine)'
  ).matches;


  // ==========================================
  // 9. ACTIVE NAVIGATION SECTION
  // ==========================================

  const navLinks = [
    ...document.querySelectorAll('#nav a[href^="#"]')
  ];

  const observedSections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (
    'IntersectionObserver' in window &&
    observedSections.length
  ) {

    const sectionObserver = new IntersectionObserver(entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        navLinks.forEach(link => {

          const active =
            link.getAttribute('href') === `#${entry.target.id}`;

          link.classList.toggle('active', active);

          if (active) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }

        });

      });

    }, {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0
    });

    observedSections.forEach(section => {
      sectionObserver.observe(section);
    });

  }


  // ==========================================
  // 10. STAGGERED REVEAL ANIMATIONS
  // ==========================================

  if (!reduceMotion) {

    const staggerItems = document.querySelectorAll(
      '.project-grid .project-card, .skill-group, .timeline-item'
    );

    staggerItems.forEach((item, index) => {

      item.style.setProperty(
        '--reveal-delay',
        `${Math.min(index % 4, 3) * 90}ms`
      );

    });

    if ('IntersectionObserver' in window) {

      const staggerObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add('visible');

            staggerObserver.unobserve(entry.target);

          }

        });

      }, {
        threshold: 0.08,
        rootMargin: '0px 0px -25px 0px'
      });

      staggerItems.forEach(item => {
        staggerObserver.observe(item);
      });

    }

  }


  // ==========================================
  // 11. HERO VISUAL PARALLAX EFFECT
  // ==========================================

  const visual = document.querySelector('.visual-frame');

  if (visual && finePointer && !reduceMotion) {

    let raf = 0;

    visual.addEventListener('pointermove', event => {

      const rect = visual.getBoundingClientRect();

      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;

      cancelAnimationFrame(raf);

      raf = requestAnimationFrame(() => {

        visual.style.transform =
          `perspective(900px) rotateY(${px * 7 - 2}deg) rotateX(${-py * 6 + 1}deg) translateY(-3px)`;

      });

    });

    visual.addEventListener('pointerleave', () => {

      cancelAnimationFrame(raf);

      visual.style.transform = '';

    });

  }


  // ==========================================
  // 12. MAGNETIC BUTTON EFFECT
  // ==========================================

  if (finePointer && !reduceMotion) {

    document.querySelectorAll('.button-primary').forEach(button => {

      button.addEventListener('pointermove', event => {

        const rect = button.getBoundingClientRect();

        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);

        button.style.transform =
          `translate(${dx * 0.045}px,${dy * 0.08}px)`;

      });

      button.addEventListener('pointerleave', () => {

        button.style.transform = '';

      });

    });

  }


  // ==========================================
  // 13. CLOSE MOBILE MENU USING ESCAPE
  // ==========================================

  document.addEventListener('keydown', event => {

    if (event.key !== 'Escape') return;

    const menu = document.getElementById('nav');
    const toggle = document.getElementById('menuToggle');

    if (
      menu &&
      toggle &&
      menu.classList.contains('open')
    ) {

      menu.classList.remove('open');

      toggle.setAttribute('aria-expanded', 'false');

      toggle.setAttribute(
        'aria-label',
        'Open navigation'
      );

      toggle.focus();

    }

  });

})();
