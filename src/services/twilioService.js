const twilio = require('twilio');
const env = require('../config/env');

const client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);

const normalizeMobile = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');

  if (digits.length === 10) {
    return `+91${digits}`;
  }

  if (!phone.startsWith('+')) {
    return `+${digits}`;
  }

  return phone;
};

const getTwilioError = (error) => ({
  message: error.message,
  code: error.code,
  details: error,
});

const sendSMS = async (toNumber, message) => {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_PHONE_NUMBER) {
    console.log(`[SMS MOCK] To: ${toNumber}, Message: ${message}`);
    return { success: true, mock: true, provider: 'Twilio' };
  }

  const normalizedNumber = normalizeMobile(toNumber);

  if (!normalizedNumber || normalizedNumber.length < 10) {
    return {
      success: false,
      provider: 'Twilio',
      error: 'Invalid recipient phone number',
    };
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await client.messages.create({
        body: message,
        from: env.TWILIO_PHONE_NUMBER,
        to: normalizedNumber,
      });

      console.log(`[Twilio SMS SENT] To: ${normalizedNumber}, SID: ${response.sid}`);
      return {
        success: true,
        provider: 'Twilio',
        data: {
          sid: response.sid,
          status: response.status,
          to: response.to,
        },
      };
    } catch (error) {
      const twilioError = getTwilioError(error);
      console.error(`[Twilio SMS ERROR] Attempt ${attempt}`, twilioError);

      if (attempt === 2) {
        return {
          success: false,
          provider: 'Twilio',
          error: twilioError.message || 'Twilio SMS failed',
          code: twilioError.code,
        };
      }
    }
  }
};

module.exports = {
  sendSMS,
};
