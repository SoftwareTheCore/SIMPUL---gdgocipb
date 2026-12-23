/**
 * Thin client for the n8n chat webhook that hosts the SIMPUL AI features.
 * The workflow is text-only (no tools, no DB writes) so every AI output stays a draft
 * until a human reviews it in the UI.
 */

const { BRAND } = require('../config/brand');

const WEBHOOK_URL = (process.env.N8N_CHAT_WEBHOOK_URL || '').trim();
const TIMEOUT_MS = Math.max(1000, Number(process.env.N8N_AI_TIMEOUT_MS) || 30000);
const DAILY_LIMIT = Math.max(1, Number(process.env.N8N_AI_DAILY_LIMIT) || 50);

// ponytail: in-memory cap suits one dev server; add a DB counter when running multiple instances.
const usage = new Map();

class AiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'AiError';
    this.status = status;
  }
}

function dayKey() {
  return new Date().toISOString().slice(0, 10);
}

function reserveLimit(userId) {
  const key = `${userId}:${dayKey()}`;
  const count = usage.get(key) || 0;
  if (count >= DAILY_LIMIT) {
    throw new AiError('Kuota AI hari ini sudah habis. Coba lagi besok ya.', 429);
  }
  usage.set(key, count + 1);
  return () => usage.set(key, Math.max(0, (usage.get(key) || 1) - 1));
}

function extractText(payload) {
  if (typeof payload === 'string') return payload.trim();
  if (!payload || typeof payload !== 'object') return '';

  const candidates = [
    payload.output,
    payload.text,
    payload.response?.text,
    payload.response?.output,
    payload.data?.output,
    payload.data?.text,
    Array.isArray(payload) ? payload[0]?.output || payload[0]?.text : null,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }
  return '';
}

/**
 * Ask the n8n workflow for text.
 * @param {{ feature: string, prompt: string, userId: number|string, role?: string, sessionId?: string }} input
 * @returns {Promise<string>}
 */
async function ask({ feature, prompt, userId, role, sessionId }) {
  if (!WEBHOOK_URL) {
    throw new AiError('Fitur AI belum dikonfigurasi. Hubungi admin SIMPUL.', 503);
  }
  if (!prompt || typeof prompt !== 'string') {
    throw new AiError('Permintaan AI tidak valid.', 400);
  }

  const refundLimit = reserveLimit(userId);
  let keep = false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendMessage',
        chatInput: prompt,
        sessionId: String(sessionId || `${userId}-${feature}`),
        metadata: { feature, persona: BRAND.aiPersona, role: role || 'student' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error('[ai] webhook HTTP', response.status);
      throw new AiError('Kating lagi gangguan. Coba lagi sebentar ya.');
    }

    const payload = await response.json().catch(() => null);
    const text = extractText(payload);
    if (!text) {
      console.error('[ai] empty text payload keys:', payload && typeof payload === 'object' ? Object.keys(payload) : typeof payload);
      throw new AiError('Jawaban Kating belum siap. Coba lagi ya.');
    }
    keep = true;
    return text;
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err.name === 'AbortError') {
      throw new AiError('Kating terlalu lama merespons. Coba lagi sebentar ya.', 504);
    }
    console.error('[ai] webhook error:', err.message);
    throw new AiError('Kating belum bisa terhubung. Coba lagi sebentar ya.');
  } finally {
    clearTimeout(timer);
    if (!keep) refundLimit();
  }
}

module.exports = { ask, AiError, extractText };
