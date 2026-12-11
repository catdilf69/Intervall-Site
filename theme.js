// Apply the saved appearance before the stylesheet paints, including on direct links.
(() => {
  const key = 'intervall.softClub';
  const root = document.documentElement;
  const icon = document.querySelector('link[rel="icon"]');
  const chrome = document.querySelector('meta[name="theme-color"]');

  function apply(enabled) {
    root.classList.toggle('soft', enabled);
    icon.href = enabled ? '/assets/undertow.svg' : '/assets/mark.png';
    chrome.content = enabled ? '#eef0f2' : '#0d0d0d';
    document.querySelector('.theme-switch')?.setAttribute('aria-checked', String(enabled));
  }

  function restore() {
    try {
      apply(localStorage.getItem(key) === 'true');
    } catch {
      // Visitors who block storage can still switch the current page.
    }
  }

  restore();
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.theme-switch');
    control.setAttribute('aria-checked', String(root.classList.contains('soft')));
    control.hidden = false;
    control.addEventListener('click', () => {
      const enabled = !root.classList.contains('soft');
      apply(enabled);
      try {
        localStorage.setItem(key, String(enabled));
      } catch {
        // Storage is optional.
      }
    });
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restore();
  });
})();
