import React, { useState } from 'react';
import api from '../api';

/**
 * Small shared UI for AI-2/AI-3/AI-4. AI output is only a draft: user must
 * copy or apply it manually before anything is published.
 */
export default function AiFeaturePanel({
  title,
  hint,
  buttonLabel = 'Minta Kating',
  endpoint,
  payload,
  onApply,
  applyLabel = 'Pakai draft',
  disabled = false,
}) {
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 5000);
  };

  const run = async () => {
    setBusy(true);
    setResult('');
    try {
      const res = await api.post(endpoint, payload, { timeout: 45000 });
      setResult(res.data.result);
    } catch (err) {
      console.error('AI request failed:', err);
      showToast(err.response?.data?.error || 'Kating belum bisa merespons. Coba lagi sebentar ya.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ai-panel">
      {toast && <div className="toast-pill is-error" role="alert">{toast}</div>}
      <div className="ai-panel-head">
        <div>
          <span className="eyebrow">Asisten AI</span>
          <h3>{title}</h3>
          {hint && <p>{hint}</p>}
        </div>
        <button type="button" onClick={run} disabled={busy || disabled} className="btn-secondary">
          {busy ? 'Menyiapkan...' : buttonLabel}
        </button>
      </div>
      {result && (
        <div className="ai-panel-result">
          <p>{result}</p>
          {onApply && (
            <button type="button" className="btn-secondary" onClick={() => onApply(result)}>
              {applyLabel}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
