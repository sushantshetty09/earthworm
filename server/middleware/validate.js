import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[source] against a zod schema and replaces it with the parsed value.
 * Usage: validate(schema, 'body' | 'query' | 'params', httpStatusOnFailure)
 */
export const validate = (schema, source = 'body', status = 400) => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new ApiError(status, details[0]?.message || 'Invalid input', details));
  }
  // req.query is a getter in Express 5-style setups; define instead of assigning.
  Object.defineProperty(req, source, { value: result.data, writable: true, configurable: true });
  return next();
};
