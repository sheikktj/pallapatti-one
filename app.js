fetch('./buses.json')
  .then(r => r.json())
  .then(data => {
    const list = Array.isArray(data.buses) ? data.buses : [];
    const el = document.getElementById('app');
    el.innerHTML = `<p>Total buses: ${list.length}</p>` + list.slice(0, 30).map(b =>
      `<div><strong>${b.titleEn || b.titleTa || b.id || ''}</strong> — ${b.time || ''}</div>`
    ).join('');
  })
  .catch(() => {
    document.getElementById('app').textContent = 'Offline mode ready.';
  });
