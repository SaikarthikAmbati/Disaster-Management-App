const axios = require('axios');
const env = require('../config/env');

const MSG91_FLOW_URL = 'https://control.msg91.com/api/v5/flow/';

const normalizeMobile = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');

  if (digits.length === 10) {
    return `91${digits}`;
  }

  return digits;
};

const buildPayload = (toNumber, message) => ({
  template_id: env.MSG91_TEMPLATE_ID,
  recipients: [
    {
      mobiles: normalizeMobile(toNumber),
      VAR1: message,
    },
  ],
});

const getMsg91Error = (error) => ({
  message: error.response?.data?.message || error.message,
  status: error.response?.status,
  data: error.response?.data,
});

const sendSMS = async (toNumber, message) => {
  if (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID) {
    console.log(`[SMS MOCK] To: ${toNumber}, Message: ${message}`);
    return { success: true, mock: true, provider: 'MSG91' };
  }

  const payload = buildPayload(toNumber, message);

  if (!payload.recipients[0].mobiles) {
    return {
      success: false,
      provider: 'MSG91',
      error: 'Missing recipient phone number',
    };
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await axios.post(MSG91_FLOW_URL, payload, {
        headers: {
          authkey: env.MSG91_AUTH_KEY,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      console.log(`[MSG91 SMS SENT] To: ${payload.recipients[0].mobiles}`);
      return {
        success: true,
        provider: 'MSG91',
        data: response.data,
      };
    } catch (error) {
      const msg91Error = getMsg91Error(error);
      console.error(`[MSG91 SMS ERROR] Attempt ${attempt}`, msg91Error);

      if (attempt === 2) {
        return {
          success: false,
          provider: 'MSG91',
          error: msg91Error.message || 'MSG91 SMS failed',
          details: msg91Error.data,
          status: msg91Error.status,
        };
      }
    }
  }
};

module.exports = {
  sendSMS,
};
