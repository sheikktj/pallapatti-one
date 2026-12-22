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

    const selector = '[id*="notice" i], [class*="notice" i], [id*="announcement" i], [class*="announcement" i]';
    const allMatches = Array.from(document.querySelectorAll(selector));

    const outerCards = allMatches.filter(el => {
      if (/^(BODY|HTML|BUTTON|SPAN|P|A|I|SVG|H[1-6])$/.test(el.tagName)) return false;
      const idCls = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
      if (idCls.includes('modal') || idCls.includes('dialog') || idCls.includes('sheet')) return false;
      let p = el.parentElement;
      while (p) {
        if (allMatches.includes(p)) return false;
        p = p.parentElement;
      }
      return true;
    });

    allMatches.forEach(el => {
      if (!outerCards.includes(el)) el.classList.remove('p1-notice-blink');
    });

    outerCards.forEach(card => {
      if (!card.classList.contains('p1-notice-blink')) {
        card.classList.add('p1-notice-blink');
      }
      card.querySelectorAll('button, a, [role="button"]').forEach(btn => {
        const t = (btn.textContent || '').trim().toLowerCase();
        if (t === '+ add' || t === 'add' || t.includes('+ add')) {
          btn.style.setProperty('display', 'none', 'important');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', applyUserOnlyPatch);
  window.addEventListener('load', applyUserOnlyPatch);
  new MutationObserver(applyUserOnlyPatch).observe(document.documentElement, { childList: true, subtree: true });
})();
