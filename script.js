/**
 * Immoplus – script.js
 * Fonctionnalités : sticky header, menu mobile, filtres biens,
 * animations scroll (reveal), compteurs, formulaires (validation),
 * bouton retour en haut, scroll fluide.
 */

'use strict';

/* ============================================================
   1. STICKY HEADER
   ============================================================ */
const header = document.getElementById('header');

function handleHeaderScroll() {
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // run once on load


/* ============================================================
   2. MENU HAMBURGER (mobile)
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a link is clicked
navMenu.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close menu on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navMenu.classList.contains('open')) {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});


/* ============================================================
   3. ACTIVE NAV LINK ON SCROLL
   ============================================================ */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav__link[data-section]');

function updateActiveNavLink() {
  const scrollY = window.pageYOffset;

  sections.forEach(section => {
    const top    = section.offsetTop - 100;
    const bottom = top + section.offsetHeight;
    const id     = section.getAttribute('id');

    if (scrollY >= top && scrollY < bottom) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.section === id);
      });
    }
  });
}
window.addEventListener('scroll', updateActiveNavLink, { passive: true });


/* ============================================================
   4. SCROLL REVEAL ANIMATIONS
   ============================================================ */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger delay for siblings in the same parent
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
      const index    = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = `${index * 80}ms`;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => revealObserver.observe(el));


/* ============================================================
   5. HERO – Ken Burns effect trigger
   ============================================================ */
window.addEventListener('load', () => {
  document.querySelector('.hero')?.classList.add('loaded');
});


/* ============================================================
   6. ANIMATED COUNTERS (Stats section)
   ============================================================ */
const counterEls = document.querySelectorAll('.stats__number[data-target]');

function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1800; // ms
  const step     = target / (duration / 16);
  let   current  = 0;

  const update = () => {
    current += step;
    if (current >= target) {
      el.textContent = target + (target >= 100 ? '+' : '');
      return;
    }
    el.textContent = Math.floor(current);
    requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counterEls.forEach(el => statsObserver.observe(el));


/* ============================================================
   7. PROPERTY FILTERS
   ============================================================ */
const filterBtns = document.querySelectorAll('.filter__btn');
const cards      = document.querySelectorAll('.property-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active state
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    cards.forEach(card => {
      const city = card.dataset.city;
      const type = card.dataset.type;

      const match =
        filter === 'all'   ||
        filter === city    ||
        filter === type;

      if (match) {
        card.classList.remove('hidden');
        // Re-trigger reveal if needed
        card.classList.remove('visible');
        requestAnimationFrame(() => card.classList.add('visible'));
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Make sure all cards start visible after reveal
revealElements.forEach(el => {
  if (el.classList.contains('property-card')) {
    // Will be handled by IntersectionObserver
  }
});


/* ============================================================
   8. FORM VALIDATION – Helpers
   ============================================================ */

/**
 * Validate a single input field.
 * Returns true if valid, false otherwise.
 */
function validateField(input, errorId) {
  const errorEl = document.getElementById(errorId);
  const value   = input.value.trim();
  let   message = '';

  if (input.required && value === '') {
    message = 'Ce champ est requis.';
  } else if (input.type === 'email' && value !== '') {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(value)) message = 'Adresse email invalide.';
  } else if (input.type === 'date' && value !== '') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(value) < today) message = 'Veuillez choisir une date future.';
  }

  if (errorEl) errorEl.textContent = message;
  input.classList.toggle('error', message !== '');
  return message === '';
}

/**
 * Validate all required fields in a form.
 * Returns true if all are valid.
 */
function validateForm(form) {
  let valid = true;
  form.querySelectorAll('[required]').forEach(input => {
    const errorId = input.id.replace(/^(res-|c-)/, match => match) + '-err';
    if (!validateField(input, errorId)) valid = false;
  });
  return valid;
}


/* ============================================================
   9. RESERVATION FORM
   ============================================================ */
const reservationForm = document.getElementById('reservationForm');

if (reservationForm) {
  const fields = [
    { id: 'res-name',      errId: 'res-name-err' },
    { id: 'res-email',     errId: 'res-email-err' },
    { id: 'res-arrival',   errId: 'res-arrival-err' },
    { id: 'res-departure', errId: 'res-departure-err' },
  ];

  // Live validation on blur
  fields.forEach(({ id, errId }) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('blur', () => validateField(el, errId));
  });

  reservationForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    fields.forEach(({ id, errId }) => {
      const el = document.getElementById(id);
      if (el && !validateField(el, errId)) valid = false;
    });

    // Cross-validate dates
    const arrival   = document.getElementById('res-arrival');
    const departure = document.getElementById('res-departure');
    if (arrival && departure && arrival.value && departure.value) {
      if (new Date(departure.value) <= new Date(arrival.value)) {
        const errEl = document.getElementById('res-departure-err');
        if (errEl) errEl.textContent = 'La date de départ doit être après la date d\'arrivée.';
        departure.classList.add('error');
        valid = false;
      }
    }

    if (!valid) return;

    // Simulate submission (replace with real fetch/API call)
    const submitBtn = reservationForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Envoi en cours…';
    submitBtn.disabled = true;

    setTimeout(() => {
      document.getElementById('res-success').classList.add('visible');
      reservationForm.reset();
      submitBtn.textContent = 'Envoyer ma demande';
      submitBtn.disabled = false;

      // Scroll success into view
      document.getElementById('res-success').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1200);
  });
}


/* ============================================================
   10. CONTACT FORM
   ============================================================ */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const fields = [
    { id: 'c-name',    errId: 'c-name-err' },
    { id: 'c-email',   errId: 'c-email-err' },
    { id: 'c-message', errId: 'c-message-err' },
  ];

  fields.forEach(({ id, errId }) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('blur', () => validateField(el, errId));
  });

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    fields.forEach(({ id, errId }) => {
      const el = document.getElementById(id);
      if (el && !validateField(el, errId)) valid = false;
    });

    if (!valid) return;

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Envoi en cours…';
    submitBtn.disabled = true;

    setTimeout(() => {
      document.getElementById('c-success').classList.add('visible');
      contactForm.reset();
      submitBtn.textContent = 'Envoyer le message';
      submitBtn.disabled = false;
      document.getElementById('c-success').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1000);
  });
}


/* ============================================================
   11. BACK TO TOP BUTTON
   ============================================================ */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ============================================================
   12. SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const targetId = link.getAttribute('href').slice(1);
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    const offset = 72; // header height
    const top    = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ============================================================
   13. DETAIL CARD – (light preview on click, no separate page)
   ============================================================ */
const detailData = {
  1: { title: 'Appartement moderne au Plateau', location: 'Plateau, Dakar', price: '650 000 FCFA / mois', details: '3 chambres · Climatisation · Vue mer · Parking · Ascenseur · Sécurisé', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20l%27appartement%20au%20Plateau' },
  2: { title: 'Penthouse aux Almadies',         location: 'Almadies, Dakar',    price: '1 200 000 FCFA / mois', details: '4 chambres · Terrasse · Piscine · Gardiennage 24h · Parking · Vue mer', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20le%20penthouse%20aux%20Almadies' },
  3: { title: 'Appartement bord de mer à Saly', location: 'Saly Portudal',      price: '450 000 FCFA / mois', details: '2 chambres · Vue océan · Accès direct plage · Climatisé · Balcon', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20l%27appartement%20bord%20de%20mer%20Saly' },
  4: { title: 'Villa avec piscine privée',       location: 'Saly Portudal',      price: '2 500 000 FCFA / mois', details: '5 chambres · Piscine · Jardin · Cuisine équipée · Wifi · 2 parkings', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20la%20villa%20avec%20piscine%20Saly' },
  5: { title: 'Résidence Les Cocotiers',         location: 'Saly Portudal',      price: '85 000 FCFA / nuit', details: 'Studios & suites · Réception 24h · Restaurant · Spa · Piscine · Plage privée', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20la%20Résidence%20Les%20Cocotiers' },
  6: { title: 'Studio meublé Point E',           location: 'Point E, Dakar',     price: '280 000 FCFA / mois', details: '1 chambre · Entièrement meublé · Toutes charges incluses · Sécurisé · Wifi', whatsapp: 'Bonjour%20Immoplus%2C%20je%20suis%20intéressé%20par%20le%20studio%20Point%20E' },
};

// Create modal element
const modal = document.createElement('div');
modal.id = 'propertyModal';
modal.className = 'property-modal';
modal.setAttribute('role', 'dialog');
modal.setAttribute('aria-modal', 'true');
modal.innerHTML = `
  <div class="property-modal__backdrop"></div>
  <div class="property-modal__box">
    <button class="property-modal__close" aria-label="Fermer">&times;</button>
    <h2 class="property-modal__title"></h2>
    <p  class="property-modal__location"></p>
    <p  class="property-modal__details"></p>
    <div class="property-modal__price"></div>
    <div class="property-modal__actions">
      <a href="#reservation" class="btn btn--primary property-modal__reserve">Réserver</a>
      <a href="#" target="_blank" class="btn btn--whatsapp property-modal__wa">
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Contacter sur WhatsApp
      </a>
    </div>
  </div>
`;
document.body.appendChild(modal);

// Modal styles (injected dynamically to keep CSS file focused on layout)
const modalStyles = document.createElement('style');
modalStyles.textContent = `
  .property-modal {
    position: fixed; inset: 0; z-index: 2000;
    display: flex; align-items: center; justify-content: center;
    opacity: 0; pointer-events: none;
    transition: opacity .3s ease;
  }
  .property-modal.open { opacity: 1; pointer-events: auto; }
  .property-modal__backdrop {
    position: absolute; inset: 0;
    background: rgba(6,19,44,.75); backdrop-filter: blur(4px);
  }
  .property-modal__box {
    position: relative; z-index: 1;
    background: #fff; border-radius: 20px;
    padding: 2.5rem; width: 92%; max-width: 520px;
    box-shadow: 0 24px 80px rgba(0,0,0,.3);
    transform: translateY(20px) scale(.97);
    transition: transform .35s ease;
  }
  .property-modal.open .property-modal__box { transform: translateY(0) scale(1); }
  .property-modal__close {
    position: absolute; top: 1.2rem; right: 1.2rem;
    font-size: 1.5rem; color: #6b7280; width: 32px; height: 32px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 50%; transition: background .2s;
  }
  .property-modal__close:hover { background: #f3f4f6; color: #111; }
  .property-modal__title {
    font-family: 'Playfair Display', serif;
    font-size: 1.4rem; color: #0a1f44; margin-bottom: .4rem;
  }
  .property-modal__location { color: #6b7280; font-size: .88rem; margin-bottom: 1rem; }
  .property-modal__details { color: #374151; font-size: .92rem; line-height: 1.7; margin-bottom: 1.25rem; }
  .property-modal__price {
    font-size: 1.4rem; font-weight: 700; color: #c9a227;
    margin-bottom: 1.75rem;
  }
  .property-modal__actions { display: flex; gap: .75rem; flex-wrap: wrap; }
  .property-modal__actions .btn { flex: 1; justify-content: center; }
`;
document.head.appendChild(modalStyles);

function openModal(id) {
  const data = detailData[id];
  if (!data) return;
  modal.querySelector('.property-modal__title').textContent    = data.title;
  modal.querySelector('.property-modal__location').textContent = '📍 ' + data.location;
  modal.querySelector('.property-modal__details').textContent  = data.details;
  modal.querySelector('.property-modal__price').textContent    = data.price;
  modal.querySelector('.property-modal__wa').href = `https://wa.me/221700000000?text=${data.whatsapp}`;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.btn--white[data-id]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    openModal(btn.dataset.id);
  });
});

modal.querySelector('.property-modal__backdrop').addEventListener('click', closeModal);
modal.querySelector('.property-modal__close').addEventListener('click', closeModal);
modal.querySelector('.property-modal__reserve').addEventListener('click', closeModal);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});
