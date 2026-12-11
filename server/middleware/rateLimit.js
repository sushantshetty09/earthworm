import rateLimit from 'express-rate-limit';

const FIFTEEN_MIN = 15 * 60 * 1000;
const message = (text) => ({ success: false, error: { message: text } });

export const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MIN,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Too many requests. Please slow down and try again shortly.'),
});

export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MIN,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Too many login attempts. Please wait 15 minutes and try again.'),
});

export const scanLimiter = rateLimit({
  windowMs: FIFTEEN_MIN,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('You have scanned many photos quickly. Please wait a few minutes.'),
});
