/* ═══════════════════════════════════════
   UI — DOM rendering
   ═══════════════════════════════════════ */

import { spriteUrl, animatedSprite, cryUrl } from './api.js';
import { state, getVisible, setSelected } from './store.js';

// ─── HELPERS ───

function padId(id) {
  return String(id).padStart(4, '0');
}

function typeColor(type) {
  const colors = {
    normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
    grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
    ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
    rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
    steel: '#B8B8D0', fairy: '#EE99AC',
  };
  return colors[type] || '#888';
}

// ─── CARD RENDER ───

export function renderCard(pokemon) {
  const id = pokemon.id;
  const name = pokemon.name;
  const types = pokemon.types.map(t => t.type.name);
  const primaryType = types[0];
  const sprite = spriteUrl(pokemon);

  return `
    <article class="pokemon-card type-${primaryType}" data-id="${id}" style="--type-color: ${typeColor(primaryType)}; --type-bg: ${typeColor(primaryType)}22;">
      <p class="card-number">#${padId(id)}</p>
      <div class="card-sprite-wrap">
        <div class="card-glow" style="background: ${typeColor(primaryType)}33;"></div>
        <img
          class="card-sprite"
          src="${sprite}"
          alt="${name}"
          loading="lazy"
          onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png'"
        >
      </div>
      <h2 class="card-name">${name}</h2>
      <div class="card-types">
        ${types.map(t => `<span class="type-badge" style="--type-color: ${typeColor(t)}; --type-bg: ${typeColor(t)}22;">${t}</span>`).join('')}
      </div>
    </article>
  `;
}

// ─── GRID RENDER ───

export function renderGrid(pokemons, { append = false } = {}) {
  const grid = document.getElementById('pokemon-grid');
  const html = pokemons.map(renderCard).join('');

  if (append) {
    grid.insertAdjacentHTML('beforeend', html);
  } else {
    grid.innerHTML = html;
  }

  // Attach click handlers
  grid.querySelectorAll('.pokemon-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.dataset.id);
      const p = state.all.find(x => x.id === id);
      if (p) openDetail(p);
    });
  });
}

// ─── LOADER ───

export function showLoader() {
  document.getElementById('loader').classList.remove('hidden');
}

export function hideLoader() {
  document.getElementById('loader').classList.add('hidden');
}

// ─── LOAD MORE BUTTON ───

export function showLoadMore() {
  document.getElementById('load-more-wrap').classList.remove('hidden');
}

export function hideLoadMore() {
  document.getElementById('load-more-wrap').classList.add('hidden');
}

// ─── EMPTY STATE ───

export function showEmpty() {
  document.getElementById('empty-state').classList.remove('hidden');
}

export function hideEmpty() {
  document.getElementById('empty-state').classList.add('hidden');
}

// ─── DETAIL MODAL ───

export function openDetail(pokemon) {
  setSelected(pokemon);
  const modal = document.getElementById('detail-modal');
  const content = document.getElementById('modal-content');
  content.innerHTML = renderDetail(pokemon);
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  // Sound button
  const soundBtn = content.querySelector('.sound-btn');
  const audio = document.getElementById('cry-audio');
  soundBtn?.addEventListener('click', () => {
    const url = cryUrl(pokemon);
    audio.src = url;
    audio.volume = 0.4;
    audio.play().catch(() => {});
    soundBtn.classList.add('playing');
    audio.onended = () => soundBtn.classList.remove('playing');
  });
}

export function closeDetail() {
  const modal = document.getElementById('detail-modal');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
  const audio = document.getElementById('cry-audio');
  audio.pause();
  audio.src = '';
  setSelected(null);
}

// ─── DETAIL CONTENT ───

function renderDetail(pokemon) {
  const id = pokemon.id;
  const name = pokemon.name;
  const types = pokemon.types.map(t => t.type.name);
  const primaryType = types[0];
  const sprite = spriteUrl(pokemon);
  const cry = cryUrl(pokemon);

  const stats = pokemon.stats.map(s => ({
    name: s.stat.name.replace('special-', 'sp. ').replace('-', ' '),
    value: s.base_stat,
    pct: Math.min(100, Math.round((s.base_stat / 255) * 100)),
  }));

  const abilities = pokemon.abilities.map(a => ({
    name: a.ability.name.replace('-', ' '),
    hidden: a.is_hidden,
  }));

  const moves = pokemon.moves.slice(0, 30).map(m => ({
    name: m.move.name.replace('-', ' '),
  }));

  return `
    <div class="type-${primaryType}" style="--type-color: ${typeColor(primaryType)}; --type-bg: ${typeColor(primaryType)}22;">
      <div class="detail-header">
        <div class="detail-sprite-wrap">
          <div class="detail-sprite-glow" style="background: ${typeColor(primaryType)}44;"></div>
          <img class="detail-sprite" src="${sprite}" alt="${name}"
 onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png'">
        </div>
        <p class="detail-number">#${padId(id)}</p>
        <h2 class="detail-name">${name}</h2>
        <div class="detail-types">
          ${types.map(t => `<span class="type-badge" style="--type-color: ${typeColor(t)}; --type-bg: ${typeColor(t)}22;">${t}</span>`).join('')}
        </div>
        <button class="sound-btn" data-cry="${cry}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
          </svg>
          Play Cry
        </button>
      </div>

      <div class="detail-attrs">
        <div class="detail-attr">
          <span class="detail-attr-label">Height</span>
          <span class="detail-attr-value">${(pokemon.height / 10).toFixed(1)}m</span>
        </div>
        <div class="detail-attr">
          <span class="detail-attr-label">Weight</span>
          <span class="detail-attr-value">${(pokemon.weight / 10).toFixed(1)}kg</span>
        </div>
        <div class="detail-attr">
          <span class="detail-attr-label">Base Exp</span>
          <span class="detail-attr-value">${pokemon.base_experience ?? '—'}</span>
        </div>
      </div>

      <h3 class="detail-section-title">Stats</h3>
      <div class="stats-list">
        ${stats.map(s => `
          <div class="stat-row">
            <span class="stat-name">${s.name}</span>
            <div class="stat-bar-wrap">
              <div class="stat-bar" style="width: ${s.pct}%; background: linear-gradient(90deg, ${typeColor(primaryType)}88, ${typeColor(primaryType)});"></div>
            </div>
            <span class="stat-value">${s.value}</span>
          </div>
        `).join('')}
      </div>

      <h3 class="detail-section-title">Abilities</h3>
      <div class="abilities-list">
        ${abilities.map(a => `
          <span class="ability-chip ${a.hidden ? 'is-hidden' : ''}" title="${a.hidden ? 'Hidden ability' : ''}">${a.name}${a.hidden ? ' ⭐' : ''}</span>
        `).join('')}
      </div>

      <h3 class="detail-section-title">Moves (${pokemon.moves.length} total)</h3>
      <div class="moves-grid">
        ${moves.map(m => `<span class="move-chip">${m.name}</span>`).join('')}
      </div>
    </div>
  `;
}

// ─── TYPE FILTER BUTTONS ───

const TYPE_ORDER = [
  'normal','fire','water','electric','grass','ice',
  'fighting','poison','ground','flying','psychic','bug',
  'rock','ghost','dragon','dark','steel','fairy',
];

export function renderTypeFilters(types) {
  const container = document.getElementById('type-filters');
  const sorted = types.sort((a, b) =>
    TYPE_ORDER.indexOf(a.name) - TYPE_ORDER.indexOf(b.name)
  );

  container.innerHTML = sorted.map(t => `
    <button class="type-btn type-${t.name}" data-type="${t.name}"
      style="--type-color: ${typeColor(t.name)}; --type-bg: ${typeColor(t.name)}22;">
      ${t.name}
    </button>
  `).join('');

  container.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      // Update active state
      container.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      if (state.activeType === type) {
        // deselect
      } else {
        btn.classList.add('active');
      }
 // store handles toggle
      import('./store.js').then(m => {
        m.setTypeFilter(type);
        m.applyFilters();
        renderGrid(m.getVisible());
        updateEmptyState();
      });
    });
  });
}

function updateEmptyState() {
  const visible = getVisible();
  if (visible.length === 0 && !state.loading) {
    showEmpty();
 hideLoadMore();
  } else {
    hideEmpty();
  }
}
