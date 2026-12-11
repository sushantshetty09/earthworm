import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

/** Central error handler: always returns { success: false, error: { message } }. */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  if (err instanceof mongoose.Error.CastError) {
    status = 404;
    message = 'Not found';
  } else if (err?.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  } else if (err?.message?.startsWith('Not allowed by CORS')) {
    status = 403;
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${err.stack || err.message}`);
    if (env.isProduction && !(err instanceof ApiError)) message = 'Something went wrong. Please try again.';
  }

  const body = { success: false, error: { message } };
  if (err.details) body.error.details = err.details;
  if (!env.isProduction && status >= 500 && err.stack) body.error.stack = err.stack;
  res.status(status).json(body);
};
