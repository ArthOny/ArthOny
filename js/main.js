/* ===========================
   NAV — sticky shadow + mobile
=========================== */
const header    = document.getElementById('header');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

// Close mobile menu when a link is clicked
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ===========================
   ACTIVE NAV LINK on scroll
=========================== */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('active-link', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.35 });

sections.forEach(s => observer.observe(s));

/* ===========================
   SCROLL REVEAL
=========================== */
const revealEls = document.querySelectorAll(
  '.feature-card, .step, .badge-card, .testimonial-card, .price-card, ' +
  '.compliance-list li, .contact-item, .hero-content, .hero-visual, ' +
  '.section-header, .compliance-content, .compliance-badges, .contact-info, .contact-form'
);

revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // stagger siblings
      const siblings = Array.from(entry.target.parentElement.children)
        .filter(c => c.classList.contains('reveal'));
      const idx = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, idx * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ===========================
   PRICING TOGGLE
=========================== */
const billingToggle = document.getElementById('billingToggle');
const monthlyLabel  = document.getElementById('monthly-label');
const annualLabel   = document.getElementById('annual-label');

billingToggle.addEventListener('change', () => {
  const isAnnual = billingToggle.checked;
  monthlyLabel.classList.toggle('active', !isAnnual);
  annualLabel.classList.toggle('active', isAnnual);

  document.querySelectorAll('.amount[data-monthly]').forEach(el => {
    const val = isAnnual ? el.dataset.annual : el.dataset.monthly;
    animateCounter(el, parseInt(el.textContent) || 0, parseInt(val));
  });
});

function animateCounter(el, from, to) {
  const duration = 300;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * eased);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

/* ===========================
   CONTACT FORM
=========================== */
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const btn = contactForm.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;

  // Simulate async submit
  setTimeout(() => {
    contactForm.innerHTML = `
      <div class="form-success show">
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="30" fill="#dcfce7"/>
          <path d="M18 30l8 8 16-16" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h3>Message sent!</h3>
        <p>Thanks for reaching out. Our team will get back to you within one business day.</p>
      </div>
    `;
  }, 1200);
});

/* ===========================
   DASHBOARD CHART — animate bars on load
=========================== */
window.addEventListener('load', () => {
  document.querySelectorAll('.chart-bar').forEach((bar, i) => {
    const targetH = bar.style.getPropertyValue('--h');
    bar.style.setProperty('--h', '0%');
    setTimeout(() => {
      bar.style.transition = 'height .6s cubic-bezier(.34,1.56,.64,1)';
      bar.style.setProperty('--h', targetH);
    }, 400 + i * 60);
  });
});

/* ===========================
   SMOOTH ANCHOR SCROLL (fallback for Safari)
=========================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 76;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
