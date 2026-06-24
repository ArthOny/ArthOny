/* Property Pulse UK — Landing Page JS */

/* ── NAV scroll behaviour ─────────────────────────────────── */
const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
});

mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
  });
});

/* ── Scroll reveal ────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  revealObserver.observe(el);
});

/* ── Deal mockup live score animation ─────────────────────── */
function animateDealScore() {
  const scoreEl = document.querySelector('.dm-score-num');
  if (!scoreEl) return;
  const scores = ['7.4', '8.1', '6.9', '9.2', '8.7'];
  const addrs  = ['G1 3NR · Glasgow City', 'EH3 8QX · Edinburgh', 'KA1 2PJ · Kilmarnock', 'FK1 1HQ · Falkirk', 'PA1 2NR · Renfrewshire, Scotland'];
  const prices = ['£122,000', '£195,000', '£89,500', '£134,000', '£148,000'];
  const yields = ['8.8%', '7.2%', '10.1%', '8.4%', '9.1%'];
  const cfs    = ['+£287/mo', '+£198/mo', '+£412/mo', '+£334/mo', '+£318/mo'];
  let idx = 4;

  setInterval(() => {
    idx = (idx + 1) % scores.length;
    const mockup = document.querySelector('.deal-mockup');
    if (!mockup) return;
    mockup.style.opacity = '0.3';
    mockup.style.transition = 'opacity .3s';
    setTimeout(() => {
      document.querySelector('.dm-score-num').innerHTML = `${scores[idx]}<span>/10</span>`;
      document.querySelector('.dm-addr').textContent = addrs[idx];
      document.querySelector('.dm-prop').textContent = randomProp();
      const stats = mockup.querySelectorAll('.dm-stat-val');
      if (stats[0]) stats[0].textContent = prices[idx];
      if (stats[2]) stats[2].textContent = yields[idx];
      mockup.style.opacity = '1';
    }, 300);
  }, 4000);
}

function randomProp() {
  const beds = [2,3,3,4,3];
  const types = ['Terrace', 'Semi-Detached', 'Flat', 'Terrace', 'End-Terrace'];
  const i = Math.floor(Math.random() * 5);
  return `${beds[i]}-Bed ${types[i]}`;
}

animateDealScore();

/* ── Smooth scroll for anchor links ──────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
