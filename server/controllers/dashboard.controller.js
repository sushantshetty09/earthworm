import { z } from 'zod';
import { Scan } from '../models/Scan.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const isValidTimeZone = (tz) => {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const statsQuerySchema = z.object({
  days: z.coerce.number().refine((d) => d === 7 || d === 30, 'days must be 7 or 30').default(7),
  tz: z.string().max(64).refine(isValidTimeZone, 'Invalid time zone').default('UTC'),
});

const dayKey = (date, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(date); // YYYY-MM-DD

/** GET /api/dashboard/stats */
export const getStats = asyncHandler(async (req, res) => {
  const { days, tz } = req.query;
  const since = new Date(Date.now() - (days - 1) * DAY_MS - DAY_MS); // one extra day covers tz offsets

  const [facet] = await Scan.aggregate([
    { $match: { user: req.user._id } },
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        topDisease: [
          { $match: { status: 'diseased' } },
          { $group: { _id: '$diseaseName', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 1 },
        ],
        byCrop: [
          { $match: { status: { $ne: 'uncertain' } } },
          {
            $group: {
              _id: '$crop',
              healthy: { $sum: { $cond: [{ $eq: ['$status', 'healthy'] }, 1, 0] } },
              diseased: { $sum: { $cond: [{ $eq: ['$status', 'diseased'] }, 1, 0] } },
            },
          },
          { $sort: { diseased: -1, healthy: -1 } },
          { $limit: 8 },
        ],
        trend: [
          { $match: { createdAt: { $gte: since } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: tz } },
              total: { $sum: 1 },
              diseased: { $sum: { $cond: [{ $eq: ['$status', 'diseased'] }, 1, 0] } },
            },
          },
        ],
        recent: [{ $sort: { createdAt: -1 } }, { $limit: 5 }, { $project: { cloudinaryPublicId: 0 } }],
      },
    },
  ]);

  const counts = Object.fromEntries(facet.byStatus.map((s) => [s._id, s.count]));
  const trendMap = new Map(facet.trend.map((t) => [t._id, t]));
  const trend = Array.from({ length: days }, (_, i) => {
    const date = dayKey(new Date(Date.now() - (days - 1 - i) * DAY_MS), tz);
    const hit = trendMap.get(date);
    return { date, total: hit?.total || 0, diseased: hit?.diseased || 0 };
  });

  res.json({
    success: true,
    data: {
      total: (counts.healthy || 0) + (counts.diseased || 0) + (counts.uncertain || 0),
      healthy: counts.healthy || 0,
      diseased: counts.diseased || 0,
      uncertain: counts.uncertain || 0,
      mostCommonDisease: facet.topDisease[0] ? { name: facet.topDisease[0]._id, count: facet.topDisease[0].count } : null,
      byCrop: facet.byCrop.map((c) => ({ crop: c._id, healthy: c.healthy, diseased: c.diseased })),
      trend,
      recent: facet.recent.map(({ _id, __v, ...rest }) => ({ id: _id.toString(), ...rest })),
    },
  });
});
