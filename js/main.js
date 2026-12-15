(function () {
  'use strict';

  // Relative path so it works under /play-by-design/ on GitHub Pages
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.warn('Service worker registration failed:', err);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {

    // Install button (Chrome/Edge only; iOS uses Add to Home Screen)
    var installBtn = document.getElementById('installBtn');
    var deferredPrompt = null;
    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredPrompt = event;
      installBtn.hidden = false;
    });
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    });
    window.addEventListener('appinstalled', function () { installBtn.hidden = true; });

    // Online/offline status
    var pill = document.getElementById('netStatus');
    function updateStatus() {
      var online = navigator.onLine;
      pill.textContent = online ? 'Online' : 'Offline: using saved content';
      pill.classList.toggle('offline', !online);
    }
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();

    // Close mobile menu after picking a link
    var navCollapse = document.getElementById('navLinks');
    document.querySelectorAll('#navLinks .nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (navCollapse.classList.contains('show') && window.bootstrap) {
          bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
        }
      });
    });

    // Fade in cards on scroll
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && 'IntersectionObserver' in window) {
      var targets = document.querySelectorAll('.section-header, .step-body, .pbd-section .row > [class*="col"] > .pbd-card');
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      targets.forEach(function (t) {
        t.classList.add('reveal');
        observer.observe(t);
      });
    }
  });
})();
