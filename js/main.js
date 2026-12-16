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

    // Video steps: light up the step that matches the video, and jump there on tap
    document.querySelectorAll('.video-steps[data-video]').forEach(function (list) {
      var video = document.getElementById(list.getAttribute('data-video'));
      var buttons = Array.prototype.slice.call(list.querySelectorAll('button[data-t]'));
      if (!video || !buttons.length) return;

      function highlight() {
        var t = video.currentTime;
        var current = null;
        buttons.forEach(function (b) { if (Number(b.getAttribute('data-t')) <= t + 0.05) current = b; });
        buttons.forEach(function (b) {
          var on = b === current;
          b.classList.toggle('is-current', on);
          if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
      }
      video.addEventListener('timeupdate', highlight);
      video.addEventListener('seeked', highlight);
      highlight();

      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          video.currentTime = Number(b.getAttribute('data-t'));
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () {});
        });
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
