// js/app.js — Public blog logic

const App = (() => {
  let currentFilter = 'all';
  let isLoading = false;

  // ── RENDER ARTICLE CARDS ──
  function renderCards(articles) {
    const grid = document.getElementById('articlesGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!articles.length) {
      grid.appendChild(
        Utils.el('div', { className: 'empty-state' },
          Utils.el('h3', { textContent: 'No articles yet' }),
          Utils.el('p', { textContent: 'Check back soon for new content.' })
        )
      );
      return;
    }

    articles.forEach((article, i) => {
      const card = Utils.el('div', { className: 'article-card' });

      const num = Utils.el('div', { className: 'card-number', textContent: String(i + 1).padStart(2, '0') });

      const tagWrap = Utils.el('div', { className: 'card-tag-wrap' },
        Utils.el('span', { className: 'article-tag', textContent: article.category })
      );

      const title = Utils.el('h3', { className: 'card-title', textContent: article.title });
      const excerpt = Utils.el('p', { className: 'card-excerpt', textContent: article.excerpt });

      const footer = Utils.el('div', { className: 'card-footer' },
        Utils.el('span', { textContent: `${article.read_time} · ${article.date}` }),
        Utils.el('span', { className: 'card-read', textContent: 'Read →' })
      );

      card.append(num, tagWrap, title, excerpt, footer);
      card.addEventListener('click', () => openReadModal(article.id));
      grid.appendChild(card);
    });
  }

  // ── LOAD ARTICLES ──
  async function loadArticles(category = 'all') {
    if (isLoading) return;
    isLoading = true;

    const grid = document.getElementById('articlesGrid');
    if (grid) {
      grid.innerHTML = '';
      grid.appendChild(
        Utils.el('div', { className: 'empty-state' },
          Utils.el('p', { textContent: 'Loading articles...' })
        )
      );
    }

    try {
      const { articles } = await API.getArticles(category);
      renderCards(articles);
    } catch (err) {
      Utils.showToast('Failed to load articles. Is the server running?', 'error');
      if (grid) grid.innerHTML = '';
      grid?.appendChild(
        Utils.el('div', { className: 'empty-state' },
          Utils.el('h3', { textContent: 'Could not load articles' }),
          Utils.el('p', { textContent: 'Make sure the backend server is running.' })
        )
      );
    } finally {
      isLoading = false;
    }
  }

  // ── READ MODAL ──
  async function openReadModal(id) {
    const content = document.getElementById('readModalContent');
    if (!content) return;

    content.innerHTML = '';
    content.appendChild(Utils.el('p', { textContent: 'Loading...' }));
    Utils.openModal('readModal');

    try {
      const article = await API.getArticle(id);

      content.innerHTML = '';
      content.append(
        Utils.el('span', { className: 'read-modal-tag', textContent: article.category }),
        Utils.el('h2', { className: 'read-modal-title', textContent: article.title }),
        Utils.el('div', { className: 'read-modal-meta', textContent: `${article.read_time} · ${article.date}` }),
        Utils.el('div', { className: 'read-modal-body', textContent: article.body })
      );
    } catch (err) {
      content.innerHTML = '';
      content.appendChild(Utils.el('p', { textContent: 'Failed to load article.' }));
    }
  }

  // ── TOPIC FILTERS ──
  function setupFilters() {
    const bar = document.getElementById('topicsBar');
    if (!bar) return;

    bar.addEventListener('click', e => {
      const btn = e.target.closest('.topic-btn');
      if (!btn) return;
      bar.querySelectorAll('.topic-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      loadArticles(currentFilter);
    });
  }

  // ── NEWSLETTER ──
  function setupNewsletter() {
    const btn = document.getElementById('nlBtn');
    const input = document.getElementById('nlEmail');
    if (!btn || !input) return;

    btn.addEventListener('click', () => {
      if (!input.value.includes('@')) {
        Utils.showToast('Please enter a valid email', 'error');
        return;
      }
      input.value = '';
      input.placeholder = '✓ Subscribed!';
      input.style.borderColor = 'var(--gold)';
      Utils.showToast('✓ Subscribed!');
    });
  }

  // ── CONTACT FORM ──
  function setupContact() {
    const btn = document.getElementById('contactBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const name = document.getElementById('cName')?.value.trim();
      const email = document.getElementById('cEmail')?.value.trim();
      const msg = document.getElementById('cMsg')?.value.trim();

      if (!name || !email || !msg) {
        Utils.showToast('Please fill all fields', 'error');
        return;
      }
      document.getElementById('cName').value = '';
      document.getElementById('cEmail').value = '';
      document.getElementById('cMsg').value = '';
      Utils.showToast('✓ Message sent!');
    });
  }

  // ── INIT ──
  function init() {
    setupFilters();
    setupNewsletter();
    setupContact();

    Utils.setupModalClose('readModal');
    Utils.onEsc(() => Utils.closeModal('readModal'));

    // Close modal button
    document.getElementById('closeReadModal')?.addEventListener('click', () => {
      Utils.closeModal('readModal');
    });

    loadArticles();
  }

  return { init, loadArticles, openReadModal };
})();

document.addEventListener('DOMContentLoaded', App.init);
