// Run in the head so the portfolio and demos use the saved theme before paint.
(() => {
  const key = 'hb-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const root = document.documentElement;
  let picker;
  let choice = 'system';

  // CSS handles system colors directly. Keep the canvas and browser bar in sync.
  function syncTheme() {
    const dark = choice === 'dark' || (choice === 'system' && system.matches);
    const theme = dark ? 'dark' : 'light';
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    if (themeColor) themeColor.content = dark ? '#141322' : '#fbf8ff';
    document.dispatchEvent(new Event('themechange'));
  }

  function apply(value) {
    choice = value === 'light' || value === 'dark' ? value : 'system';
    root.style.colorScheme = choice === 'system' ? 'light dark' : choice;
    syncTheme();
    if (!picker) return;

    picker.value = choice;
    picker.title = 'Color theme · ' + picker.selectedOptions[0].text;
    picker.parentElement.querySelector('use').setAttribute('href', '#theme-' + choice);
    // Picture media queries follow the device even when the visitor overrides it.
    for (const source of document.querySelectorAll('.launch source')) {
      source.media = choice === 'system' ? system.media : (choice === 'dark' ? 'all' : 'not all');
    }
  }

  try {
    choice = localStorage.getItem(key);
  } catch { /* Storage may be disabled. */ }
  apply(choice);
  system.addEventListener('change', syncTheme);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncTheme();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });

  document.addEventListener('DOMContentLoaded', () => {
    picker = document.querySelector('#theme');
    if (!picker) return;
    apply(choice);
    picker.parentElement.hidden = false;
    picker.addEventListener('change', () => {
      apply(picker.value);
      try {
        if (choice === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, choice);
      } catch { /* The choice still works on this page. */ }
    });
  });
})();
