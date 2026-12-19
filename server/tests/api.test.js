import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

vi.mock('../services/storage.service.js', () => ({
  uploadImage: vi.fn(async () => ({ url: 'https://res.cloudinary.com/demo/image/upload/x.jpg', publicId: 'earthworm/scans/x' })),
  deleteImage: vi.fn(async () => {}),
}));
vi.mock('../services/ai.service.js', () => ({
  analyzeImage: vi.fn(async () => ({
    isPlant: true,
    status: 'diseased', crop: 'Tomato', diseaseName: 'Late Blight', confidence: 91, severity: 'moderate',
    infectedAreaPercent: 28,
    infectedRegions: [{ x: 15, y: 20, width: 30, height: 25, intensity: 82, label: 'Dark spot' }],
    description: 'Fungal-like disease', symptoms: ['Dark spots'], prevention: ['Space plants'],
    treatment: { organic: ['Copper spray'], chemical: ['Fungicide'] }, top3: [{ name: 'Late Blight', confidence: 91 }],
  })),
}));

const { createApp } = await import('../app.js');
const { deleteImage } = await import('../services/storage.service.js');
const { analyzeImage } = await import('../services/ai.service.js');

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(60, 1)]);
let mongo;
let app;
let token;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('health', () => {
  it('reports ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('auth', () => {
  it('validates registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('registers, rejects duplicates, and logs in', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'Ravi', email: 'Ravi@Farm.com', password: 'secret12' });
    expect(reg.status).toBe(201);
    expect(reg.body.data.user.email).toBe('ravi@farm.com');
    expect(reg.body.data.user.passwordHash).toBeUndefined();

    const dup = await request(app).post('/api/auth/register').send({ name: 'Ravi', email: 'ravi@farm.com', password: 'secret12' });
    expect(dup.status).toBe(409);

    const bad = await request(app).post('/api/auth/login').send({ email: 'ravi@farm.com', password: 'wrong' });
    expect(bad.status).toBe(401);

    const ok = await request(app).post('/api/auth/login').send({ email: 'ravi@farm.com', password: 'secret12' });
    expect(ok.status).toBe(200);
    token = ok.body.data.token;

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.data.user.name).toBe('Ravi');
  });

  it('rejects missing or bad tokens', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer nope')).status).toBe(401);
  });
});

describe('scans', () => {
  let scanId;

  it('rejects files that are not real images', async () => {
    const res = await request(app).post('/api/scans').set('Authorization', `Bearer ${token}`)
      .attach('image', Buffer.from('not an image at all'), { filename: 'x.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(400);
  });

  it('rejects requests without an image', async () => {
    const res = await request(app).post('/api/scans').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it('creates a scan', async () => {
    const res = await request(app).post('/api/scans').set('Authorization', `Bearer ${token}`)
      .attach('image', JPEG, { filename: 'leaf.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(201);
    expect(res.body.data.scan.isPlant).toBe(true);
    expect(res.body.data.scan.diseaseName).toBe('Late Blight');
    expect(res.body.data.scan.infectedAreaPercent).toBe(28);
    expect(res.body.data.scan.infectedRegions).toHaveLength(1);
    expect(res.body.data.scan.cloudinaryPublicId).toBeUndefined();
    scanId = res.body.data.scan.id;
  });

  it('cleans up the uploaded image when the AI fails', async () => {
    const { ApiError } = await import('../utils/ApiError.js');
    analyzeImage.mockRejectedValueOnce(new ApiError(503, 'busy'));
    const res = await request(app).post('/api/scans').set('Authorization', `Bearer ${token}`)
      .attach('image', JPEG, { filename: 'leaf.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(503);
    expect(deleteImage).toHaveBeenCalledWith('earthworm/scans/x');
  });

  it('lists with filters and pagination', async () => {
    const all = await request(app).get('/api/scans?limit=5').set('Authorization', `Bearer ${token}`);
    expect(all.body.data.items).toHaveLength(1);
    expect(all.body.meta.total).toBe(1);
    expect(all.body.data.crops).toEqual(['Tomato']);

    const healthy = await request(app).get('/api/scans?status=healthy').set('Authorization', `Bearer ${token}`);
    expect(healthy.body.data.items).toHaveLength(0);

    const bad = await request(app).get('/api/scans?status=weird').set('Authorization', `Bearer ${token}`);
    expect(bad.status).toBe(400);
  });

  it('only lets the owner read a scan', async () => {
    const other = await request(app).post('/api/auth/register').send({ name: 'Asha', email: 'asha@farm.com', password: 'secret12' });
    const res = await request(app).get(`/api/scans/${scanId}`).set('Authorization', `Bearer ${other.body.data.token}`);
    expect(res.status).toBe(404);

    const mine = await request(app).get(`/api/scans/${scanId}`).set('Authorization', `Bearer ${token}`);
    expect(mine.status).toBe(200);
    expect((await request(app).get('/api/scans/123').set('Authorization', `Bearer ${token}`)).status).toBe(404);
  });

  it('returns dashboard stats', async () => {
    const res = await request(app).get('/api/dashboard/stats?days=7&tz=Asia/Kolkata').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.total).toBe(1);
    expect(d.diseased).toBe(1);
    expect(d.mostCommonDisease).toEqual({ name: 'Late Blight', count: 1 });
    expect(d.trend).toHaveLength(7);
    expect(d.trend.at(-1).total).toBe(1);
    expect(d.recent[0].id).toBe(scanId);
    expect((await request(app).get('/api/dashboard/stats?tz=Mars/Base').set('Authorization', `Bearer ${token}`)).status).toBe(400);
  });

  it('deletes a scan and its image', async () => {
    const res = await request(app).delete(`/api/scans/${scanId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect((await request(app).get(`/api/scans/${scanId}`).set('Authorization', `Bearer ${token}`)).status).toBe(404);
  });
});

describe('errors', () => {
  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
