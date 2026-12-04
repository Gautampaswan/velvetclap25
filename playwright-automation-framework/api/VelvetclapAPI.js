const { BaseAPI } = require('./BaseAPI');

class VelvetclapAPI extends BaseAPI {
  health() {
    return this.get('/api/health');
  }

  bootstrap() {
    return this.get('/api/bootstrap');
  }

  products(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.get(`/api/products${qs ? `?${qs}` : ''}`);
  }

  paymentsConfig() {
    return this.get('/api/payments/config');
  }

  deliveryCheck(pincode) {
    return this.post('/api/delivery/check', { pincode });
  }

  couponValidate(code, subtotal) {
    return this.post('/api/coupons/validate', { code, subtotal });
  }

  adminStatus() {
    return this.get('/api/admin/status');
  }

  adminOrders(bearer) {
    return this.get('/api/admin/orders', {
      headers: { Authorization: `Bearer ${bearer}` },
    });
  }
}

module.exports = { VelvetclapAPI };