/* BCx360 site behaviour — vanilla JS, no framework */
(function () {
  'use strict';

  // Highlight the current page in the nav
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar .nav-link').forEach(function (a) {
    if (a.getAttribute('href') === page) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  // Header shadow once the page is scrolled
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Reveal on scroll + animated counters
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(el) {
    var target = parseFloat(el.dataset.count), start = null, dur = 1200;
    if (reduce) { el.textContent = target; return; }
    function tick(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.dataset.count) count(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Contact form (contact.html) — sends to Formspree.
  // The endpoint is the form's action attribute in contact.html.
  var form = document.getElementById('contact-form');
  if (form) {
    var note = document.getElementById('contact-note');
    var send = form.querySelector('[type="submit"]');
    var endpoint = (form.getAttribute('action') || '').trim();
    var ready = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint);

    if (!ready) {
      send.disabled = true;
      note.textContent = 'This form isn\u2019t switched on yet, so messages can\u2019t be sent from here.';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ready || send.disabled) return;
      if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
      send.disabled = true;
      note.textContent = 'Sending\u2026';
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (reply) {
          if (!reply.ok) throw new Error(String(reply.status));
          form.reset();
          form.hidden = true;
          var ok = document.getElementById('contact-success');
          ok.hidden = false;
          ok.focus();
        })
        .catch(function () {
          note.textContent = 'Your message was not sent. Please try again in a few minutes.';
          send.disabled = false;
        });
    });
  }
})();
