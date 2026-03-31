const logger = require('../utils/logger');

/**
 * Centralized error handler middleware.
 * Must be mounted LAST in the Express middleware chain.
 */
module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  const status = err.status || err.statusCode || 500;
  logger.error(`[Error] ${req.method} ${req.path}: ${err.message}`);

  res.status(status).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
