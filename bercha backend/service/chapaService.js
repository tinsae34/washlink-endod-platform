const axios = require('axios');
const crypto = require('crypto');

class ChapaService {
  constructor() {
    this.baseURL = 'https://api.chapa.co/v1';
    this.secretKey = process.env.CHAPA_SECRET_KEY;
    this.publicKey = process.env.CHAPA_PUBLIC_KEY;
    this.webhookSecret = process.env.CHAPA_WEBHOOK_SECRET;
  }

  /**
   * Initialize a payment transaction
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} - Chapa response
   */
  async initializePayment(paymentData) {
    try {
      const {
        amount,
        currency = 'ETB',
        email,
        first_name,
        last_name,
        phone_number,
        tx_ref,
        callback_url,
        return_url,
        description,
        meta = {}
      } = paymentData;

      const payload = {
        amount: parseFloat(amount),
        currency,
        first_name,
        last_name,
        phone_number,
        tx_ref,
        callback_url,
        return_url,
        description,
        meta
      };

      const response = await axios.post(
        `${this.baseURL}/transaction/initialize`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Chapa initialization error:', error.response?.data || error.message);

      let errorDetail;
      if (error.response && error.response.data) {
        errorDetail = error.response.data; // keep full object
      } else if (error.request) {
        errorDetail = { message: 'No response received from Chapa API' };
      } else {
        errorDetail = { message: error.message || 'Unknown error' };
      }

      const wrappedError = new Error('Payment initialization failed');
      wrappedError.details = errorDetail; // attach full details
      throw wrappedError;
    }
  }

  /**
   * Verify a payment transaction
   * @param {string} tx_ref - Transaction reference
   * @returns {Promise<Object>} - Verification response
   */
  async verifyPayment(tx_ref) {
    try {
      const response = await axios.get(
        `${this.baseURL}/transaction/verify/${tx_ref}`,
        {
          headers: {
            'Authorization': `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Chapa verification error:', error.response?.data || error.message);

      let errorDetail;
      if (error.response && error.response.data) {
        errorDetail = error.response.data;
      } else if (error.request) {
        errorDetail = { message: 'No response received from Chapa API' };
      } else {
        errorDetail = { message: error.message || 'Unknown error' };
      }

      const wrappedError = new Error('Payment verification failed');
      wrappedError.details = errorDetail;
      throw wrappedError;
    }
  }

  /**
   * Verify webhook signature
   * @param {string} payload - Raw webhook payload
   * @param {string} signature - Chapa signature from headers
   * @returns {boolean} - True if signature is valid
   */
  verifyWebhookSignature(payload, signature) {
    try {
      if (!this.webhookSecret) {
        console.warn('Webhook secret not configured');
        return false;
      }

      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(payload, 'utf8')
        .digest('hex');

      return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      );
    } catch (error) {
      console.error('Webhook signature verification error:', error.message);
      return false;
    }
  }

  /**
   * Generate unique transaction reference
   * @param {string} prefix - Optional prefix for the reference
   * @returns {string} - Unique transaction reference
   */
  generateTxRef(prefix = 'mesaqa') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `${prefix}_${timestamp}_${random}`;
  }

  /**
   * Get payment status from Chapa response
   * @param {Object} chapaResponse - Response from Chapa API
   * @returns {string} - Normalized payment status
   */
  getPaymentStatus(chapaResponse) {
    const status = chapaResponse.data?.status?.toLowerCase();

    switch (status) {
      case 'success':
        return 'completed';
      case 'failed':
        return 'failed';
      case 'pending':
        return 'pending';
      default:
        return 'unknown';
    }
  }

  /**
   * Format amount for Chapa (minimum 1 ETB)
   * @param {number} amount - Amount to format
   * @returns {number} - Formatted amount
   */
  formatAmount(amount) {
    const formattedAmount = parseFloat(amount);
    return Math.max(formattedAmount, 1); // Minimum 1 ETB
  }

  /**
   * Create HTML checkout URL
   * @param {Object} paymentData - Payment data
   * @returns {string} - HTML checkout URL
   */
  createHTMLCheckoutURL(paymentData) {
    const params = new URLSearchParams();
    params.append('public_key', this.publicKey);
    params.append('tx_ref', paymentData.tx_ref);
    params.append('amount', paymentData.amount);
    params.append('currency', paymentData.currency || 'ETB');
    params.append('email', paymentData.email);
    params.append('first_name', paymentData.first_name);
    params.append('last_name', paymentData.last_name);
    params.append('phone_number', paymentData.phone_number);
    params.append('title', paymentData.title || 'Mesaqa Order Payment');
    params.append('description', paymentData.description);
    params.append('callback_url', paymentData.callback_url);
    params.append('return_url', paymentData.return_url);

    if (paymentData.logo) {
      params.append('logo', paymentData.logo);
    }

    // Add meta data
    if (paymentData.meta) {
      Object.keys(paymentData.meta).forEach(key => {
        params.append(`meta[${key}]`, paymentData.meta[key]);
      });
    }

    return `https://api.chapa.co/v1/hosted/pay?${params.toString()}`;
  }
}

module.exports = new ChapaService();
