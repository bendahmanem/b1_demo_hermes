/* ═══════════════════════════════════════
   STORE — state management
   ═══════════════════════════════════════ */

const ALL_POKEMON = []; // all fetched pokemon
let filtered = [];      // after filters/search applied

export const state = {
  all: ALL_POKEMON,
  filtered,
  offset: 0,
  limit: 30,
  loading: false,
  hasMore: true,
  search: '',
  activeType: null,
  sortBy: 'id-asc',
  selectedPokemon: null,
};

export function setPokemons(pokemons) {
  pokemons.forEach(p => {
    if (!ALL_POKEMON.find(x => x.id === p.id)) {
      ALL_POKEMON.push(p);
    }
  });
  applyFilters();
}

export function applyFilters() {
  let list = [...ALL_POKEMON];

  // Search
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      String(p.id).padStart(3, '0') === q ||
      String(p.id) === q
    );
  }

  // Type filter
  if (state.activeType) {
    list = list.filter(p =>
      p.types.some(t => t.type.name === state.activeType)
    );
  }

  // Sort
  const [field, dir] = state.sortBy.split('-');
  list.sort((a, b) => {
    let va, vb;
    if (field === 'id') { va = a.id; vb = b.id; }
    else if (field === 'name') { va = a.name; vb = b.name; }
    else if (field === 'weight') { va = a.weight; vb = b.weight; }
    return dir === 'asc' ? va - vb : vb - va;
  });

  filtered = list;
  return filtered;
}

export function setSearch(q) {
  state.search = q;
  applyFilters();
}

export function setTypeFilter(type) {
  state.activeType = state.activeType === type ? null : type;
  applyFilters();
}

export function setSortBy(sort) {
  state.sortBy = sort;
  applyFilters();
}

export function getVisible() {
  return filtered.slice(0, state.offset + state.limit);
}

export function loadMore() {
  state.offset += state.limit;
}

export function setLoading(v) { state.loading = v; }
export function setHasMore(v) { state.hasMore = v; }
export function setSelected(p) { state.selectedPokemon = p; }
