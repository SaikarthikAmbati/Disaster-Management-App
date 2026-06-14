const env = require('../config/env');

const errorHandler = (err, req, res, next) => {
  if (env.NODE_ENV === 'development') {
    console.error('Error stack:', err.stack);
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    error: message,
  });
};

module.exports = errorHandler;
