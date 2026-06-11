/* ═══════════════════════════════════════
   API — PokéAPI wrapper
   ═══════════════════════════════════════ */

const BASE = 'https://pokeapi.co/api/v2';

// Cache
const cache = new Map();

async function api(endpoint) {
  if (cache.has(endpoint)) return cache.get(endpoint);
  const res = await fetch(`${BASE}${endpoint}`);
  if (!res.ok) throw new Error(`API ${endpoint} → ${res.status}`);
  const data = await res.json();
  cache.set(endpoint, data);
  return data;
}

// ─── PokéAPI endpoints ───

export async function getPokemonList(offset = 0, limit = 30) {
  const data = await api(`/pokemon?offset=${offset}&limit=${limit}`);
  // Fetch each pokemon detail in parallel (limit ≤ 30)
  const promises = data.results.map(p => api(p.url));
  const pokemons = await Promise.all(promises);
  return pokemons;
}

export async function getPokemonById(id) {
  return api(`/pokemon/${id}`);
}

export async function getPokemonSpecies(id) {
  return api(`/pokemon-species/${id}`);
}

export async function getTypeList() {
  const data = await api('/type');
  return data.results
    .map(t => t.url.match(/\/(\d+)\/$/)[1]) // extract id
    .map((id, i) => ({ id: parseInt(id), name: data.results[i].name }));
}

export async function getPokemonByType(typeId) {
  const data = await api(`/type/${typeId}`);
  return data.pokemon.map(p => p.pokemon);
}

export async function getEvolutionChain(url) {
  const data = await api(url.replace(BASE, ''));
  return data;
}

export async function getMoveById(id) {
  return api(`/move/${id}`);
}

// ─── Sprite URLs ───

export function spriteUrl(pokemon) {
  // official-artwork (large, ~600x600)
  return pokemon.sprites.other['official-artwork'].front_default
    || pokemon.sprites.front_default
    || '';
}

export function animatedSprite(pokemon) {
  // animated sprite if available
  return pokemon.sprites.versions['generation-v']['black-white'].animated.front_default
    || spriteUrl(pokemon);
}

export function homeSprite(pokemon) {
  return pokemon.sprites.other.home.front_default || spriteUrl(pokemon);
}

export function cryUrl(pokemon) {
  // cry in various qualities
  const cries = pokemon.cries;
  if (cries?.latest) return cries.latest;
  if (cries?.legacy) return cries.legacy;
  // fallback: generate from ID
  return `https://play.pokemonshowdown.com/audio/cries/${pokemon.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.mp3`;
}
