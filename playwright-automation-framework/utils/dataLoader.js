const fs = require('fs');
const path = require('path');
const env = require('../config/environment.config');

function loadTestData(fileName) {
  const envDir = path.join(__dirname, '..', 'test-data', env.testEnv, fileName);
  const fallback = path.join(__dirname, '..', 'test-data', 'dev', fileName);
  const filePath = fs.existsSync(envDir) ? envDir : fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

module.exports = { loadTestData };