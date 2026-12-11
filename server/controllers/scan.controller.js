import mongoose from 'mongoose';
import { z } from 'zod';
import { Scan } from '../models/Scan.js';
import { analyzeImage } from '../services/ai.service.js';
import { uploadImage, deleteImage } from '../services/storage.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  crop: z.string().trim().max(60).optional(),
  status: z.enum(['healthy', 'diseased', 'uncertain']).optional(),
});

export const idParamSchema = z.object({
  id: z.string().refine((v) => mongoose.isValidObjectId(v), 'Scan not found'),
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** POST /api/scans - upload, analyse, save. AI and upload run in parallel. */
export const createScan = asyncHandler(async (req, res) => {
  const { buffer, mimetype } = req.file;
  const [ai, upload] = await Promise.allSettled([analyzeImage(buffer, mimetype), uploadImage(buffer)]);

  if (ai.status === 'rejected' || upload.status === 'rejected') {
    if (upload.status === 'fulfilled') await deleteImage(upload.value.publicId);
    if (ai.status === 'rejected') throw ai.reason;
    throw new ApiError(502, 'Could not save your photo. Please try again.');
  }

  const scan = await Scan.create({
    user: req.user._id,
    imageUrl: upload.value.url,
    cloudinaryPublicId: upload.value.publicId,
    ...ai.value,
  });
  res.status(201).json({ success: true, data: { scan } });
});

/** GET /api/scans - paginated history with optional crop/status filters. */
export const listScans = asyncHandler(async (req, res) => {
  const { page, limit, crop, status } = req.query;
  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (crop) filter.crop = new RegExp(`^${escapeRegex(crop)}$`, 'i');

  const [items, total, crops] = await Promise.all([
    Scan.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Scan.countDocuments(filter),
    Scan.distinct('crop', { user: req.user._id }),
  ]);

  res.json({
    success: true,
    data: { items, crops: crops.sort() },
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

const findOwnScan = async (req) => {
  const scan = await Scan.findOne({ _id: req.params.id, user: req.user._id }).select('+cloudinaryPublicId');
  if (!scan) throw new ApiError(404, 'Scan not found');
  return scan;
};

export const getScan = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { scan: await findOwnScan(req) } });
});

export const deleteScan = asyncHandler(async (req, res) => {
  const scan = await findOwnScan(req);
  await deleteImage(scan.cloudinaryPublicId);
  await scan.deleteOne();
  res.json({ success: true, data: { id: req.params.id } });
});
