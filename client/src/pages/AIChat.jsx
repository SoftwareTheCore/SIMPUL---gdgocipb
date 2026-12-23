import Icon from '../components/Icon';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { BRAND } from '../config/brand';
import KatingMark from '../components/KatingMark';
import api from '../api';
import './AIChat.css';

const STUDENT_PROMPTS = [
  'Cari event kampus terdekat',
  'Bantu cari teman belajar',
  'Ringkas fitur SIMPUL untuk mahasiswa'
];

const ORGANIZATION_PROMPTS = [
  'Rekap event organisasi saya',
  'Cek venue untuk event berikutnya',
  'Ringkas fitur SIMPUL untuk organisasi'
];

export default function AIChat() {
  const { user } = useAuth();
  const isOrganization = user?.role === 'organization';
  const prompts = isOrganization ? ORGANIZATION_PROMPTS : STUDENT_PROMPTS;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messagesRef = useRef(null);

  useEffect(() => {
    const firstName = user?.name?.trim().split(/\s+/)[0] || '';
    const greeting = isOrganization
      ? `Hai ${firstName}, aku ${BRAND.aiPersona}. Aku bisa bantu merekap event organisasimu dan mengecek venue berdasarkan jadwal.`
      : `Hai ${firstName}, aku ${BRAND.aiPersona}. Aku bisa bantu menemukan event, grup belajar, dan memahami fitur ${BRAND.name}.`;
    setMessages([{ id: 'welcome', role: 'assistant', content: greeting }]);
  }, [isOrganization, user?.name]);

  useEffect(() => {
    const messagesContainer = messagesRef.current;
    if (!messagesContainer) return;

    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: 'smooth'
    });
  }, [messages, sending]);

  const sendMessage = async (value) => {
    const content = value.trim();
    if (!content || sending) return;

    setError('');
    setDraft('');
    setMessages((current) => [...current, {
      id: `user-${Date.now()}`,
      role: 'user',
      content
    }]);
    setSending(true);

    try {
      const response = await api.post('/ai/chat', { message: content }, { timeout: 45000 });
      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.data.result
      }]);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Kating belum bisa menjawab sekarang. Coba lagi sebentar.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(draft);
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage(draft);
    }
  };

  return (
    <main className="kating-chat-page">
      <header className="kating-chat-header">
        <KatingMark size={44} className="kating-chat-mark" />
        <div>
          <span className="kating-chat-eyebrow">{isOrganization ? 'Workspace organisasi' : 'Pendamping kampus'}</span>
          <h1>Asisten {BRAND.aiPersona}</h1>
          <p>{isOrganization ? 'Event, rekap kegiatan, dan ketersediaan venue.' : 'Event, teman belajar, dan fitur SIMPUL.'}</p>
        </div>
      </header>

      <section className="kating-chat-panel" aria-label={`Percakapan dengan ${BRAND.aiPersona}`}>
        <div ref={messagesRef} className="kating-chat-messages" role="log" aria-live="polite" aria-relevant="additions text">
          {messages.map((message) => (
            <div className={`kating-chat-message is-${message.role}`} key={message.id}>
              {message.role === 'assistant' && <KatingMark size={32} className="kating-message-mark" />}
              <p className="kating-message-bubble">{message.content}</p>
            </div>
          ))}
          {sending && (
            <div className="kating-chat-message is-assistant" role="status">
              <KatingMark size={32} className="kating-message-mark" />
              <p className="kating-message-bubble kating-typing">Kating sedang menyiapkan jawaban</p>
            </div>
          )}
        </div>

        <div className="kating-chat-composer-wrap">
          <div className="kating-chat-prompts" aria-label="Pertanyaan yang disarankan">
            {prompts.map((prompt) => (
              <button
                type="button"
                className="kating-chat-prompt"
                key={prompt}
                disabled={sending}
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
          {error && <p className="kating-chat-error" role="alert">{error}</p>}
          <form className="kating-chat-composer" onSubmit={handleSubmit}>
            <textarea
              id="kating-chat-input"
              aria-label="Pesan untuk Kating"
              value={draft}
              maxLength={1500}
              rows={2}
              placeholder="Tulis pertanyaanmu..."
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              disabled={sending}
            />
            <button type="submit" className="btn-primary kating-chat-send" disabled={sending || !draft.trim()}>
              <Icon name="arrow_forward" aria-hidden="true" />
              Kirim
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}