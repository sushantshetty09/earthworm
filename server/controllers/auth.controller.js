import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const BCRYPT_ROUNDS = 12;
const email = z.string().trim().toLowerCase().email('Please enter a valid email address').max(120);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password: z.string().min(6, 'Password must be at least 6 characters').max(72, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Please enter your password').max(72),
});

const authResponse = (res, status, user) =>
  res.status(status).json({ success: true, data: { token: signToken(user._id.toString()), user } });

export const register = asyncHandler(async (req, res) => {
  const { name, email: mail, password } = req.body;
  if (await User.exists({ email: mail })) throw new ApiError(409, 'An account with this email already exists.');
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({ name, email: mail, passwordHash });
  authResponse(res, 201, user);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!ok) throw new ApiError(401, 'Wrong email or password.');
  authResponse(res, 200, user);
});

export const me = (req, res) => res.json({ success: true, data: { user: req.user } });
