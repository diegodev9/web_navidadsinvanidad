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

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }, function () {
        done(false);
      });
      return;
    }

    var field = document.createElement('textarea');
    field.value = text;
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
    done(copied);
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
            copyText(window.location.href, function (copied) {
              flash(copied ? 'Enlace copiado' : 'Copia el enlace del navegador');
            });
          }
        });
        return;
      }

      copyText(window.location.href, function (copied) {
        flash(copied ? 'Enlace copiado' : 'Copia el enlace del navegador');
      });
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    var label = button.querySelector('.copy-label');
    var icon = button.querySelector('i');
    var originalText = label ? label.textContent : '';
    var originalIcon = icon ? icon.className : '';
    var timer;

    button.addEventListener('click', function () {
      copyText(button.getAttribute('data-copy'), function (copied) {
        if (!label) {
          return;
        }
        label.textContent = copied ? 'Alias copiado' : 'Copiá el alias';
        button.classList.toggle('is-copied', copied);
        if (icon) {
          icon.className = copied ? 'fa-solid fa-check' : originalIcon;
        }
        clearTimeout(timer);
        timer = setTimeout(function () {
          label.textContent = originalText;
          button.classList.remove('is-copied');
          if (icon) {
            icon.className = originalIcon;
          }
        }, 2400);
      });
    });
  });

  var navCollapse = document.getElementById('menuPrincipal');
  var navToggler = document.querySelector('.site-nav .navbar-toggler');

  if (navCollapse && navToggler) {
    var togglerIcon = navToggler.querySelector('i');

    function setNavState(open) {
      navToggler.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (togglerIcon) {
        togglerIcon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    }

    function closeNav() {
      if (navCollapse.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    }

    navCollapse.addEventListener('show.bs.collapse', function () {
      setNavState(true);
    });
    navCollapse.addEventListener('hide.bs.collapse', function () {
      setNavState(false);
    });
    navCollapse.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeNav();
      }
    });
  }

  var year = document.getElementById('year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }
}());
