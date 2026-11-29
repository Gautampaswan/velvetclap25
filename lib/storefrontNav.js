const fs = require('fs');
const path = require('path');

const storefrontPath = path.join(__dirname, '..', 'data', 'storefront.json');

const NAV_TAB_IDS = ['drops', 'men', 'women', 'oversized', 'jeans', 'genz', 'weekend'];

const NAV_TAB_LABELS = {
  drops: 'Drops',
  men: 'Men',
  women: 'Women',
  oversized: 'Oversized tees',
  jeans: 'Jeans',
  genz: 'GenZ style',
  weekend: 'Weekend sale',
};

const PRODUCT_CATEGORY_GROUPS = [
  {
    label: 'Clothing',
    items: [
      { id: 'hoodies', label: 'Hoodies' },
      { id: 'jackets', label: 'Jackets' },
      { id: 'windcheater', label: 'Windcheater' },
      { id: 'co-ord-sets', label: 'Co-ord sets' },
      { id: 'shirts', label: 'Shirts' },
      { id: 'new-arrivals', label: 'New Arrivals' },
    ],
  },
  {
    label: 'Other',
    items: [
      { id: 'tees', label: 'tees' },
      { id: 'bottoms', label: 'bottoms' },
      { id: 'jeans', label: 'Jeans' },
      { id: 'accessories', label: 'accessories' },
      { id: 'headwear', label: 'headwear' },
    ],
  },
];

const CATEGORY_IDS = PRODUCT_CATEGORY_GROUPS.flatMap((g) => g.items.map((i) => i.id));

const CATEGORY_LABELS = Object.fromEntries(
  PRODUCT_CATEGORY_GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.label]))
);

function defaultNavTabs() {
  return Object.fromEntries(NAV_TAB_IDS.map((id) => [id, true]));
}

function defaultCategories() {
  return Object.fromEntries(CATEGORY_IDS.map((id) => [id, true]));
}

function loadStorefrontRaw() {
  try {
    const raw = JSON.parse(fs.readFileSync(storefrontPath, 'utf8'));
    const navTabs = { ...defaultNavTabs(), ...(raw.navTabs || {}) };
    NAV_TAB_IDS.forEach((id) => {
      if (typeof navTabs[id] !== 'boolean') navTabs[id] = true;
    });
    const categories = { ...defaultCategories(), ...(raw.categories || {}) };
    CATEGORY_IDS.forEach((id) => {
      if (typeof categories[id] !== 'boolean') categories[id] = true;
    });
    return { navTabs, categories };
  } catch (_) {
    return { navTabs: defaultNavTabs(), categories: defaultCategories() };
  }
}

function saveStorefrontRaw(data) {
  const current = loadStorefrontRaw();
  const normalized = {
    navTabs: { ...current.navTabs, ...(data.navTabs || {}) },
    categories: { ...current.categories, ...(data.categories || {}) },
  };
  NAV_TAB_IDS.forEach((id) => {
    normalized.navTabs[id] = Boolean(normalized.navTabs[id]);
  });
  CATEGORY_IDS.forEach((id) => {
    normalized.categories[id] = Boolean(normalized.categories[id]);
  });
  const json = JSON.stringify(normalized, null, 2);
  fs.writeFileSync(storefrontPath, json, 'utf8');
  return { data: normalized, json };
}

function validateNavTabs(navTabs) {
  const errors = [];
  if (!navTabs || typeof navTabs !== 'object') {
    errors.push('navTabs object is required');
    return errors;
  }
  const merged = { ...defaultNavTabs(), ...navTabs };
  const enabledCount = NAV_TAB_IDS.filter((id) => merged[id] !== false).length;
  if (enabledCount === 0) errors.push('at least one nav tab must stay enabled');
  if (merged.drops === false) errors.push('Drops tab cannot be disabled');
  return errors;
}

function validateCategories(categories) {
  const errors = [];
  if (!categories || typeof categories !== 'object') {
    errors.push('categories object is required');
    return errors;
  }
  const merged = { ...defaultCategories(), ...categories };
  const enabledCount = CATEGORY_IDS.filter((id) => merged[id] !== false).length;
  if (enabledCount === 0) errors.push('at least one shop category must stay enabled');
  if (merged['new-arrivals'] === false && merged.tees === false) {
    /* ok — only need one enabled */
  }
  return errors;
}

module.exports = {
  NAV_TAB_IDS,
  NAV_TAB_LABELS,
  CATEGORY_IDS,
  CATEGORY_LABELS,
  PRODUCT_CATEGORY_GROUPS,
  storefrontPath,
  loadStorefrontRaw,
  saveStorefrontRaw,
  validateNavTabs,
  validateCategories,
  defaultNavTabs,
  defaultCategories,
};