function normalizeAudience(value) {
  const a = String(value || 'unisex').toLowerCase();
  if (['men', 'women', 'unisex'].includes(a)) return a;
  return 'unisex';
}

const SEARCH_STOPWORDS = new Set(['a', 'an', 'the', 'for', 'and', 'or', 'in', 'on', 'with']);

const SEARCH_CATEGORY_ALIASES = {
  tee: 'tees',
  tees: 'tees',
  tshirt: 'tees',
  tshirts: 'tees',
  shirt: 'shirts',
  shirts: 'shirts',
  hoodie: 'hoodies',
  hoodies: 'hoodies',
  jacket: 'jackets',
  jackets: 'jackets',
  coat: 'jackets',
  coats: 'jackets',
  puffer: 'jackets',
  windcheater: 'windcheater',
  windcheaters: 'windcheater',
  wind: 'windcheater',
  raincoat: 'windcheater',
  coord: 'co-ord-sets',
  'co-ord': 'co-ord-sets',
  coorde: 'co-ord-sets',
  arrival: 'new-arrivals',
  arrivals: 'new-arrivals',
  new: 'new-arrivals',
  cargo: 'bottoms',
  cargos: 'bottoms',
  short: 'bottoms',
  shorts: 'bottoms',
  pant: 'bottoms',
  pants: 'bottoms',
  bottom: 'bottoms',
  bottoms: 'bottoms',
  denim: 'bottoms',
  jean: 'jeans',
  jeans: 'jeans',
  cap: 'headwear',
  caps: 'headwear',
  beanie: 'headwear',
  beanies: 'headwear',
  headwear: 'headwear',
  bag: 'accessories',
  bags: 'accessories',
  accessory: 'accessories',
  accessories: 'accessories',
  oversize: 'oversized',
  oversized: 'oversized',
  boxy: 'boxy',
  women: 'women',
  woman: 'women',
  female: 'women',
  men: 'men',
  man: 'men',
  male: 'men',
  unisex: 'unisex',
  winter: 'jackets',
  summer: 'tees',
};

function normalizeSearchQuery(rawQuery) {
  return String(rawQuery || '')
    .trim()
    .toLowerCase()
    .replace(/[₹]/g, '')
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchTokens(rawQuery) {
  const q = normalizeSearchQuery(rawQuery);
  if (!q) return [];
  return q.split(/\s+/).filter((t) => t && !SEARCH_STOPWORDS.has(t));
}

function tokenVariants(token) {
  const base = String(token || '').toLowerCase();
  if (!base) return [];
  const variants = new Set([base]);
  if (base.length > 3 && base.endsWith('s') && !base.endsWith('ss')) variants.add(base.slice(0, -1));
  if (base.length > 3 && base.endsWith('es')) variants.add(base.slice(0, -2));
  if (base.length > 4 && base.endsWith('ing')) variants.add(base.slice(0, -3));
  return [...variants];
}

function productSearchHaystack(p) {
  const colorNames = (p.colors || []).map((c) => c.name).join(' ');
  const categoryLabel = String(p.category || '').replace(/-/g, ' ');
  return [
    p.id,
    p.title,
    p.subtitle,
    p.category,
    categoryLabel,
    p.tag,
    p.fit,
    p.details,
    p.audience,
    p.collection,
    p.discount,
    colorNames,
    ...(p.sizes || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function haystackWordMatches(token, haystack) {
  if (!token || token.length < 2) return false;
  if (haystack.includes(token)) return true;
  if (token.length >= 3) {
    const words = haystack.split(/[\s/|,]+/);
    if (words.some((w) => w.startsWith(token) || w.includes(token))) return true;
  }
  return false;
}

function tokenMatchesProduct(token, p, haystack) {
  if (!token) return false;
  const variants = tokenVariants(token);
  if (variants.some((t) => haystackWordMatches(t, haystack))) return true;

  for (const variant of variants) {
    const aliasCategory = SEARCH_CATEGORY_ALIASES[variant];
    if (aliasCategory && p.category === aliasCategory) return true;
    if (aliasCategory === 'oversized' && String(p.fit || '').toLowerCase().includes('oversized')) {
      return true;
    }
    if (aliasCategory === 'boxy' && String(p.fit || '').toLowerCase().includes('boxy')) {
      return true;
    }
    if (variant === 'men' || variant === 'man' || variant === 'male') {
      const a = normalizeAudience(p.audience);
      if (a === 'men' || a === 'unisex') return true;
    }
    if (variant === 'women' || variant === 'woman' || variant === 'female') {
      const a = normalizeAudience(p.audience);
      if (a === 'women' || a === 'unisex') return true;
    }
    if (variant === 'sale' || variant === 'discount') {
      if (p.discount) return true;
    }
    if (variant === 'jeans' || variant === 'jean' || variant === 'denim') {
      if (p.category === 'jeans') return true;
      if (haystack.includes('jean') || haystack.includes('denim')) return true;
    }
  }
  return false;
}

function productSearchScore(p, rawQuery) {
  const q = normalizeSearchQuery(rawQuery);
  if (!q) return 0;
  const haystack = productSearchHaystack(p);
  let score = 0;
  if (haystack.includes(q)) score += 50;
  if (String(p.title || '').toLowerCase().includes(q)) score += 40;
  const tokens = searchTokens(q);
  for (const token of tokens) {
    if (tokenMatchesProduct(token, p, haystack)) score += 12;
    if (String(p.title || '').toLowerCase().includes(token)) score += 8;
    if (p.category === SEARCH_CATEGORY_ALIASES[token]) score += 6;
  }
  return score;
}

function matchesProductSearch(p, rawQuery) {
  const q = normalizeSearchQuery(rawQuery);
  if (!q) return true;
  const haystack = productSearchHaystack(p);
  if (haystack.includes(q)) return true;
  const tokens = searchTokens(q);
  if (!tokens.length) return haystack.includes(q);
  return tokens.some((token) => tokenMatchesProduct(token, p, haystack));
}

module.exports = {
  normalizeAudience,
  matchesProductSearch,
  productSearchScore,
  normalizeSearchQuery,
};