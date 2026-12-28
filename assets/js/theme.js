(function () {
  var STORAGE_KEY = 'theme';
  var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  function osTheme() {
    return mq && mq.matches ? 'dark' : 'light';
  }

  function effectiveTheme() {
    return document.documentElement.getAttribute('data-theme') || osTheme();
  }

  function syncButton(btn) {
    if (!btn) return;
    var label = effectiveTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function applyTheme(next) {
    var root = document.documentElement;
    if (next === osTheme()) {
      root.removeAttribute('data-theme');
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
    } else {
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
    }
  }

  function init() {
    var btn = document.getElementById('theme-toggle');
    syncButton(btn);

    if (btn) {
      btn.addEventListener('click', function () {
        var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        syncButton(btn);
      });
    }

    if (mq) {
      var onChange = function () {
        syncButton(btn);
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', onChange);
      } else if (mq.addListener) {
        mq.addListener(onChange);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
