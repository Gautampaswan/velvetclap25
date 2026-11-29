/**
 * Optional: push data/products.json to GitHub when admin saves the catalog.
 * Set GITHUB_TOKEN + GITHUB_OWNER + GITHUB_REPO on Render (repo contents write).
 */

const fs = require('fs');
const path = require('path');

const productsPath = path.join(__dirname, '..', 'data', 'products.json');

let lastSync = {
  at: null,
  ok: null,
  message: '',
  commitSha: null,
};

function catalogSyncEnabled() {
  if (process.env.GITHUB_CATALOG_SYNC === 'false') return false;
  const token = String(process.env.GITHUB_TOKEN || '').trim();
  const owner = String(process.env.GITHUB_OWNER || '').trim();
  const repo = String(process.env.GITHUB_REPO || '').trim();
  return Boolean(token && owner && repo);
}

function syncConfig() {
  return {
    owner: String(process.env.GITHUB_OWNER || '').trim(),
    repo: String(process.env.GITHUB_REPO || '').trim(),
    branch: String(process.env.GITHUB_BRANCH || 'main').trim(),
    path: String(process.env.GITHUB_CATALOG_PATH || 'data/products.json').trim(),
    token: String(process.env.GITHUB_TOKEN || '').trim(),
  };
}

function getLastCatalogSync() {
  return { ...lastSync, enabled: catalogSyncEnabled() };
}

async function pushRepoFileToGitHub(filePath, contentUtf8, commitMessage) {
  const { owner, repo, branch, token } = syncConfig();
  if (!token || !owner || !repo) {
    return { ok: false, skipped: true, message: 'GitHub catalog sync not configured' };
  }

  const contentPath = String(filePath || 'data/products.json')
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const apiBase = `https://api.github.com/repos/${owner}/${repo}/contents/${contentPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'velvetclap25-catalog-sync',
  };

  let sha;
  try {
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const meta = await getRes.json();
      sha = meta.sha;
    } else if (getRes.status !== 404) {
      const errBody = await getRes.text();
      return { ok: false, message: `GitHub read failed (${getRes.status}): ${errBody.slice(0, 200)}` };
    }
  } catch (err) {
    return { ok: false, message: err.message };
  }

  const attemptPut = async (fileSha) => {
    const putBody = {
      message: commitMessage || 'Sync from Velvetclap admin',
      content: Buffer.from(contentUtf8, 'utf8').toString('base64'),
      branch,
    };
    if (fileSha) putBody.sha = fileSha;
    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(putBody),
    });
    const parsed = await putRes.json().catch(() => ({}));
    return { putRes, parsed };
  };

  try {
    let { putRes, parsed } = await attemptPut(sha);
    if (!putRes.ok && putRes.status === 409) {
      const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        ({ putRes, parsed } = await attemptPut(meta.sha));
      }
    }
    if (!putRes.ok) {
      const detail = parsed.message || putRes.statusText;
      return { ok: false, message: `GitHub write failed (${putRes.status}): ${detail}` };
    }
    return {
      ok: true,
      message: 'Catalog pushed to GitHub',
      commitSha: parsed.commit?.sha || null,
    };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}

async function pushCatalogToGitHub(contentUtf8) {
  const filePath = syncConfig().path;
  return pushRepoFileToGitHub(filePath, contentUtf8, 'Sync catalog from Velvetclap admin');
}

async function runStorefrontGitHubSync(contentUtf8) {
  if (!catalogSyncEnabled()) {
    return { ok: false, skipped: true, enabled: false, message: 'GitHub catalog sync not configured' };
  }
  const payload = contentUtf8 != null ? String(contentUtf8) : fs.readFileSync(path.join(__dirname, '..', 'data', 'storefront.json'), 'utf8');
  return pushRepoFileToGitHub('data/storefront.json', payload, 'Sync storefront nav tabs from Velvetclap admin');
}

async function runCatalogGitHubSync(contentUtf8) {
  if (!catalogSyncEnabled()) {
    return { ok: false, skipped: true, enabled: false, message: 'GitHub catalog sync not configured' };
  }
  const payload =
    contentUtf8 != null
      ? String(contentUtf8)
      : fs.readFileSync(productsPath, 'utf8');
  const result = await pushCatalogToGitHub(payload);
  lastSync = {
    at: new Date().toISOString(),
    ok: result.ok,
    message: result.message || (result.skipped ? 'skipped' : ''),
    commitSha: result.commitSha || null,
  };
  if (result.ok) {
    console.log('[Catalog sync] GitHub updated', result.commitSha || '');
  } else if (!result.skipped) {
    console.error('[Catalog sync]', result.message);
  }
  return { ...result, enabled: true };
}

module.exports = {
  catalogSyncEnabled,
  runCatalogGitHubSync,
  runStorefrontGitHubSync,
  getLastCatalogSync,
};