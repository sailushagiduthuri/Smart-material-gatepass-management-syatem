const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  const statusCode = err.status || 500;
  const response = {
    success: false,
    message: err.message || 'Internal Server Error',
    errors: err.errors || [],
  };

  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  logger.error('%s %s %s', req.method, req.originalUrl, err.message);
  res.status(statusCode).json(response);
}

module.exports = errorHandler;
