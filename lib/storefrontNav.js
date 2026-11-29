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

function defaultNavTabs() {
  return Object.fromEntries(NAV_TAB_IDS.map((id) => [id, true]));
}

function loadStorefrontRaw() {
  try {
    const raw = JSON.parse(fs.readFileSync(storefrontPath, 'utf8'));
    const tabs = { ...defaultNavTabs(), ...(raw.navTabs || {}) };
    NAV_TAB_IDS.forEach((id) => {
      if (typeof tabs[id] !== 'boolean') tabs[id] = true;
    });
    return { navTabs: tabs };
  } catch (_) {
    return { navTabs: defaultNavTabs() };
  }
}

function saveStorefrontRaw(data) {
  const normalized = {
    navTabs: { ...defaultNavTabs(), ...(data.navTabs || {}) },
  };
  NAV_TAB_IDS.forEach((id) => {
    normalized.navTabs[id] = Boolean(normalized.navTabs[id]);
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

module.exports = {
  NAV_TAB_IDS,
  NAV_TAB_LABELS,
  storefrontPath,
  loadStorefrontRaw,
  saveStorefrontRaw,
  validateNavTabs,
  defaultNavTabs,
};