require('dotenv').config();

module.exports = {
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/disasterlink',
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_here_change_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER || '',
  TWILIO_TEST_PHONE: process.env.TWILIO_TEST_PHONE || '',
  TWILIO_WEBHOOK_URL: process.env.TWILIO_WEBHOOK_URL || '',
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
};
