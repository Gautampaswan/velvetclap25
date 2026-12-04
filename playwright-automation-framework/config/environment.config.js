require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const TEST_ENV = process.env.TEST_ENV || 'dev';

const defaults = {
  dev: {
    baseUrl: 'http://localhost:3000',
    apiBaseUrl: 'http://localhost:3000',
  },
  staging: {
    baseUrl: process.env.BASE_URL || 'https://velvetclap.com',
    apiBaseUrl: process.env.API_BASE_URL || 'https://velvetclap.com',
  },
  prod: {
    baseUrl: 'https://velvetclap.com',
    apiBaseUrl: 'https://velvetclap.com',
  },
};

const picked = defaults[TEST_ENV] || defaults.dev;

module.exports = {
  testEnv: TEST_ENV,
  baseUrl: process.env.BASE_URL || picked.baseUrl,
  apiBaseUrl: process.env.API_BASE_URL || picked.apiBaseUrl,
  adminPassword: process.env.ADMIN_PASSWORD || '',
};