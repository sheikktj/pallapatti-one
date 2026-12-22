(() => {
  function applyUserOnlyPatch() {
    if ((location.hash || '').toLowerCase().includes('admin')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      const t = (el.textContent || '').trim().toLowerCase();
      if (t === 'admin' || t === 'admin panel' || t === 'அட்மின்' || t === 'அட்மின் பக்கம்' || t.includes('admin login')) {
        el.style.setProperty('display', 'none', 'important');
      }
    });
    document.querySelectorAll('[id*="notice" i], [class*="notice" i], [id*="ticker" i], [class*="ticker" i], [id*="announcement" i], [class*="announcement" i]').forEach(el => {
      if (el.tagName !== 'BODY' && el.tagName !== 'HTML' && (el.innerText || '').length < 600) {
        el.classList.add('p1-notice-blink');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', applyUserOnlyPatch);
  window.addEventListener('load', applyUserOnlyPatch);
  new MutationObserver(applyUserOnlyPatch).observe(document.documentElement, { childList: true, subtree: true });
})();
