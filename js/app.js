/* ═══════════════════════════════════════
   APP — main controller
   ═══════════════════════════════════════ */

import { getPokemonList, getTypeList } from './api.js';
import { state, setPokemons, applyFilters, getVisible, loadMore, setLoading, setHasMore, setSearch, setSortBy } from './store.js';
import { renderGrid, showLoader, hideLoader, showLoadMore, hideLoadMore, showEmpty, hideEmpty, renderTypeFilters } from './ui.js';

// ─── INIT ───

async function init() {
  // Load type filters
  try {
    const types = await getTypeList();
    renderTypeFilters(types);
  } catch (e) {
    console.warn('Types load failed:', e);
  }

  // Load first batch
  await loadPokemons(false);

  // Wire up events
  wireEvents();
}

async function loadPokemons(append = true) {
  if (state.loading) return;
  setLoading(true);

  if (!append) showLoader();
  else hideLoader();

  try {
    const pokemons = await getPokemonList(state.offset, state.limit);
    setPokemons(pokemons);
    const visible = getVisible();
    renderGrid(visible, { append });
    hideEmpty();
    showLoadMore();
    setHasMore(visible.length >= state.limit);
    if (!state.hasMore) hideLoadMore();
  } catch (e) {
    console.error('Failed to load pokemons:', e);
    if (!append) showEmpty();
  } finally {
    setLoading(false);
    hideLoader();
  }
}

// ─── EVENT WIRING ───

function wireEvents() {
  // Search
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');

  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchClear.classList.toggle('hidden', !searchInput.value);
    searchTimeout = setTimeout(() => {
      setSearch(searchInput.value.trim());
      state.offset = 0;
      const visible = getVisible();
      renderGrid(visible);
      updateEmpty();
      showOrHideLoadMore();
    }, 300);
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.classList.add('hidden');
    setSearch('');
    state.offset = 0;
    const visible = getVisible();
    renderGrid(visible);
    updateEmpty();
    showOrHideLoadMore();
  });

  // Sort
  document.getElementById('sort-select').addEventListener('change', (e) => {
    setSortBy(e.target.value);
    state.offset = 0;
    const visible = getVisible();
    renderGrid(visible);
    updateEmpty();
    showOrHideLoadMore();
  });

  // Load more
  document.getElementById('load-more-btn').addEventListener('click', async () => {
    loadMore();
    await loadPokemons(true);
  });

  // Reset filters
  document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.classList.add('hidden');
    setSearch('');
    state.offset = 0;
    // Clear type filters UI
    document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
    const visible = getVisible();
    renderGrid(visible);
    updateEmpty();
    showOrHideLoadMore();
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', () => {
    import('./ui.js').then(m => m.closeDetail());
  });

  document.getElementById('modal-backdrop').addEventListener('click', () => {
    import('./ui.js').then(m => m.closeDetail());
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      import('./ui.js').then(m => m.closeDetail());
    }
  });
}

function updateEmpty() {
  const visible = getVisible();
  if (visible.length === 0 && !state.loading) {
    showEmpty();
  } else {
    hideEmpty();
  }
}

function showOrHideLoadMore() {
  const visible = getVisible();
  const total = state.filtered.length;
  if (visible.length < total) {
    showLoadMore();
  } else {
    hideLoadMore();
  }
}

// ─── START ───

init();
