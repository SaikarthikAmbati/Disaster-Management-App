const twilio = require('twilio');
const env = require('../config/env');

let twilioClient;

if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
}

const sendSMS = async (toNumber, message) => {
  try {
    if (!twilioClient || !env.TWILIO_PHONE_NUMBER) {
      console.log(`[SMS MOCK] To: ${toNumber}, Message: ${message}`);
      return { success: true, mock: true };
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: env.TWILIO_PHONE_NUMBER,
      to: toNumber,
    });

    console.log(`[SMS SENT] SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('[SMS ERROR]', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendSMS,
};
