import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let { statusCode, message, details } = err;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `Duplicate value for field: ${field}`;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (!(err instanceof ApiError) && !statusCode) {
    statusCode = 500;
    message = env.nodeEnv === 'production' ? 'Internal server error' : err.message;
  }

  res.status(statusCode || 500).json({
    success: false,
    message: message || 'Internal server error',
    ...(details ? { details } : {}),
    ...(env.nodeEnv !== 'production' ? { stack: err.stack } : {}),
  });
}
