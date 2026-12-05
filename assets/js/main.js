(function () {
  'use strict';

  var shareButton = document.getElementById('share-poster');
  var shareLabel = shareButton ? shareButton.querySelector('.share-label') : null;
  var defaultLabel = shareLabel ? shareLabel.textContent : '';
  var resetTimer;

  function flash(text) {
    if (!shareLabel) {
      return;
    }
    shareLabel.textContent = text;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function () {
      shareLabel.textContent = defaultLabel;
    }, 2600);
  }

  function copyUrl() {
    var url = window.location.href;

    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(url).then(function () {
        flash('Enlace copiado');
      }, function () {
        flash('Copia el enlace del navegador');
      });
    }

    var field = document.createElement('textarea');
    field.value = url;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(field);
    flash(copied ? 'Enlace copiado' : 'Copia el enlace del navegador');
  }

  if (shareButton) {
    shareButton.addEventListener('click', function () {
      var data = {
        title: document.title,
        text: 'Navidad sin Vanidad — Parroquia María Madre',
        url: window.location.href
      };

      if (navigator.share) {
        navigator.share(data).catch(function (error) {
          if (error.name !== 'AbortError') {
            copyUrl();
          }
        });
        return;
      }

      copyUrl();
    });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var heroCarousel = document.getElementById('heroCarousel');
  if (heroCarousel && reduceMotion.matches) {
    heroCarousel.removeAttribute('data-bs-ride');
  }
  if (window.AOS && !reduceMotion.matches) {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 70
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        AOS.refresh();
      });
    }
  }

  var year = document.getElementById('year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }
}());
