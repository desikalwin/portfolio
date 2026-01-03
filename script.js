// External script for portfolio interactions
// Wrap in DOMContentLoaded to ensure elements exist
window.addEventListener('DOMContentLoaded', () => {
  // Set copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const sections = Array.from(document.querySelectorAll('section, header'));

  function clearHighlights() {
    document.querySelectorAll('mark').forEach(m => {
      const parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }

  function highlightText(node, query) {
    if (!query) return false;
    const regex = new RegExp('('+query.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')+')','ig');
    let found = false;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    while(walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(t => {
      if (regex.test(t.nodeValue)) {
        found = true;
        const span = document.createElement('span');
        span.innerHTML = t.nodeValue.replace(regex, '<mark>$1</mark>');
        t.parentNode.replaceChild(span, t);
      }
    });
    return found;
  }

  function runSearch() {
    if (!searchInput) return;
    const q = searchInput.value.trim();
    clearHighlights();
    if (!q) {
      sections.forEach(s => s.style.display = '');
      return;
    }
    let firstMatch = null;
    sections.forEach(s => {
      const text = s.textContent || '';
      if (text.toLowerCase().includes(q.toLowerCase())) {
        s.style.display = '';
        if (!firstMatch) firstMatch = s;
        highlightText(s, q);
      } else {
        s.style.display = 'none';
      }
    });
    if (firstMatch) firstMatch.scrollIntoView({behavior:'smooth', block:'start'});
  }

  if (searchBtn) searchBtn.addEventListener('click', runSearch);
  if (searchInput) searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });

  // Reveal on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('reveal');
    });
  }, {threshold: 0.15});
  document.querySelectorAll('section, header, .card, .photo-wrapper').forEach(el => observer.observe(el));
});
