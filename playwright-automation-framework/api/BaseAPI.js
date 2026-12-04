const env = require('../config/environment.config');

class BaseAPI {
  /** @param {import('@playwright/test').APIRequestContext} request */
  constructor(request) {
    this.request = request;
    this.baseUrl = env.apiBaseUrl.replace(/\/$/, '');
  }

  /**
   * @param {string} path
   * @param {import('@playwright/test').APIRequestContext['get']} [options]
   */
  async get(path, options = {}) {
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    return this.request.get(url, options);
  }

  async post(path, data, options = {}) {
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    return this.request.post(url, {
      data,
      ...options,
    });
  }
}

module.exports = { BaseAPI };