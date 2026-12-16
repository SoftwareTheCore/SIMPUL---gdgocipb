const assert = require('assert');

process.env.N8N_CHAT_WEBHOOK_URL = 'http://localhost:5678/webhook/test';

const { ask, extractText, AiError } = require('./aiAssistant');

(async () => {
  assert.strictEqual(extractText({ output: 'Halo' }), 'Halo');
  assert.strictEqual(extractText({ text: 'Ringkas' }), 'Ringkas');
  assert.strictEqual(extractText({ response: { text: 'Draft' } }), 'Draft');
  assert.strictEqual(extractText([{ output: 'Rekomendasi' }]), 'Rekomendasi');
  assert.strictEqual(extractText({ output: '  ' }), '');

  const originalFetch = global.fetch;
  try {
    global.fetch = async () => ({
      ok: true,
      json: async () => ({ output: 'Halo, aku Kating.' }),
    });
    const reply = await ask({ feature: 'chat', prompt: 'halo', userId: 1, role: 'student' });
    assert.strictEqual(reply, 'Halo, aku Kating.');

    global.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) });
    await assert.rejects(
      () => ask({ feature: 'summary', prompt: 'ringkas', userId: 2, role: 'student' }),
      (err) => err instanceof AiError && /Kating lagi gangguan/.test(err.message)
    );
  } finally {
    global.fetch = originalFetch;
  }

  console.log('ai assistant checks: ok');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
