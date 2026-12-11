/**
 * Plant disease analysis using free AI vision models.
 *  - Google Gemini (free API key from https://aistudio.google.com/apikey)
 *  - OpenRouter free models (https://openrouter.ai/keys) as an optional fallback
 *
 * The model's reply is validated with zod before it is saved, so a bad
 * answer can never corrupt the database or crash the UI.
 */
import { z } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export const CONFIDENCE_THRESHOLD = 60;

const PROMPT = `You are an expert plant pathologist helping small farmers.
Look at the photo of a plant leaf or fruit and identify the crop and whether it is healthy or diseased.

Rules:
- If the photo is not a plant, leaf or fruit, set "isPlant" to false.
- "confidence" is 0-100 and must honestly reflect how sure you are. Blurry, dark or far-away photos deserve low confidence.
- If healthy, diseaseName must be "Healthy" and give care tips in "prevention".
- "top3" lists your 3 most likely diagnoses (e.g. "Tomato Late Blight", "Healthy") with confidence 0-100.
- Use simple words a farmer understands. Keep each list item to one short sentence. 3-5 items per list.
- Treatment must stay general (no exact doses) and include organic and chemical options.
Reply with JSON only.`;

// JSON schema in the format Gemini's structured output understands.
const GEMINI_SCHEMA = {
  type: 'OBJECT',
  properties: {
    isPlant: { type: 'BOOLEAN' },
    crop: { type: 'STRING' },
    isHealthy: { type: 'BOOLEAN' },
    diseaseName: { type: 'STRING' },
    confidence: { type: 'NUMBER' },
    severity: { type: 'STRING', enum: ['none', 'mild', 'moderate', 'severe'] },
    description: { type: 'STRING' },
    symptoms: { type: 'ARRAY', items: { type: 'STRING' } },
    prevention: { type: 'ARRAY', items: { type: 'STRING' } },
    treatmentOrganic: { type: 'ARRAY', items: { type: 'STRING' } },
    treatmentChemical: { type: 'ARRAY', items: { type: 'STRING' } },
    top3: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: { name: { type: 'STRING' }, confidence: { type: 'NUMBER' } },
        required: ['name', 'confidence'],
      },
    },
  },
  required: ['isPlant', 'crop', 'isHealthy', 'diseaseName', 'confidence', 'severity', 'description',
    'symptoms', 'prevention', 'treatmentOrganic', 'treatmentChemical', 'top3'],
};

const clampPct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const strList = z.array(z.coerce.string().trim().max(400)).default([]).transform((a) => a.filter(Boolean).slice(0, 8));

const aiResultSchema = z.object({
  isPlant: z.boolean().default(true),
  crop: z.coerce.string().trim().max(60).default('Unknown'),
  isHealthy: z.boolean().default(false),
  diseaseName: z.coerce.string().trim().max(100).default(''),
  // Some models answer 0-1 instead of 0-100; normalise both.
  confidence: z.coerce.number().transform((n) => clampPct(n <= 1 ? n * 100 : n)),
  severity: z.enum(['none', 'mild', 'moderate', 'severe']).catch('none'),
  description: z.coerce.string().trim().max(1000).default(''),
  symptoms: strList,
  prevention: strList,
  treatmentOrganic: strList,
  treatmentChemical: strList,
  top3: z
    .array(z.object({ name: z.coerce.string().trim().max(100), confidence: z.coerce.number() }))
    .default([])
    .transform((a) => a.slice(0, 3).map((t) => ({ name: t.name, confidence: clampPct(t.confidence <= 1 ? t.confidence * 100 : t.confidence) }))),
});

/** Turns a validated AI answer into the fields we store on a Scan. */
export function toScanFields(ai) {
  const uncertain = !ai.isPlant || ai.confidence < CONFIDENCE_THRESHOLD;
  const status = uncertain ? 'uncertain' : ai.isHealthy ? 'healthy' : 'diseased';
  return {
    status,
    crop: ai.isPlant && ai.crop ? ai.crop : 'Unknown',
    diseaseName: status === 'healthy' ? 'Healthy' : status === 'uncertain' ? 'Not sure' : ai.diseaseName || 'Unknown disease',
    confidence: ai.confidence,
    severity: status === 'diseased' ? ai.severity : 'none',
    description: ai.isPlant ? ai.description : 'This photo does not look like a plant leaf or fruit.',
    symptoms: ai.symptoms,
    prevention: ai.prevention,
    treatment: { organic: ai.treatmentOrganic, chemical: ai.treatmentChemical },
    top3: ai.top3,
  };
}

/** Pulls the first JSON object out of a model reply (some wrap it in ``` fences). */
export function extractJson(text) {
  if (typeof text !== 'string') throw new Error('Empty AI reply');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('AI reply had no JSON');
  return JSON.parse(text.slice(start, end + 1));
}

class RetryableError extends Error {}

async function postJson(url, headers, body) {
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(env.AI_TIMEOUT_MS),
    });
  } catch (err) {
    throw new RetryableError(`network/timeout: ${err.message}`);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 429 || res.status >= 500) throw new RetryableError(`HTTP ${res.status}: ${data?.error?.message || ''}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${data?.error?.message || 'request failed'}`);
  return data;
}

async function callGemini(base64, mimeType) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
  const data = await postJson(url, { 'x-goog-api-key': env.GEMINI_API_KEY }, {
    contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: base64 } }, { text: PROMPT }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: GEMINI_SCHEMA },
  });
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  return extractJson(text);
}

async function callOpenRouter(base64, mimeType) {
  const data = await postJson('https://openrouter.ai/api/v1/chat/completions', {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    'X-Title': 'EARTHWORM',
  }, {
    model: env.OPENROUTER_MODEL,
    temperature: 0.2,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: `${PROMPT}\nUse exactly these JSON keys: ${Object.keys(GEMINI_SCHEMA.properties).join(', ')}.` },
        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
      ],
    }],
  });
  return extractJson(data?.choices?.[0]?.message?.content);
}

const PROVIDERS = {
  gemini: { key: () => env.GEMINI_API_KEY, call: callGemini },
  openrouter: { key: () => env.OPENROUTER_API_KEY, call: callOpenRouter },
};

/** Preferred provider first, then the other one if its key is set. */
function providerOrder() {
  const names = env.AI_PROVIDER === 'openrouter' ? ['openrouter', 'gemini'] : ['gemini', 'openrouter'];
  return names.filter((n) => PROVIDERS[n].key());
}

/** Analyses an image buffer. Retries once per provider on timeouts / rate limits. */
export async function analyzeImage(buffer, mimeType) {
  const base64 = buffer.toString('base64');
  for (const name of providerOrder()) {
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const raw = await PROVIDERS[name].call(base64, mimeType);
        return toScanFields(aiResultSchema.parse(raw));
      } catch (err) {
        logger.warn(`AI provider ${name} attempt ${attempt} failed: ${err.message}`);
        if (!(err instanceof RetryableError)) break;
      }
    }
  }
  throw new ApiError(503, 'Our plant doctor is busy right now. Please try again in a minute.');
}
