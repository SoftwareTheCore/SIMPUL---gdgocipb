import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api';
import './AIChat.css';

export default function DirectChat() {
  const { user } = useAuth();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [directorySearch, setDirectorySearch] = useState('');
  const messagesRef = useRef(null);

  const selectedId = useMemo(() => Number(userId), [userId]);
  const filteredContacts = useMemo(() => {
    const query = directorySearch.trim().toLowerCase();
    if (!query) return contacts;
    return contacts.filter((contact) => (
      [contact.name, contact.role]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    ));
  }, [contacts, directorySearch]);

  useEffect(() => {
    let active = true;
    api.get('/communities/direct/contacts')
      .then((response) => {
        if (!active) return;
        setContacts(response.data);
        if (!userId && response.data.length) navigate(`/messages/${response.data[0].id}`, { replace: true });
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error || 'Daftar percakapan gagal dimuat.');
      });
    return () => { active = false; };
  }, [userId, navigate]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setError('');
    api.get(`/communities/direct/${selectedId}/messages`)
      .then((response) => {
        if (!active) return;
        setSelectedUser(response.data.user);
        setMessages(response.data.messages);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error || 'Percakapan gagal dimuat.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [selectedId]);

  useEffect(() => {
    const token = localStorage.getItem('kolaborin_token');
    if (!token) return undefined;

    let socket;
    let reconnectTimer;
    let stopped = false;

    const connect = () => {
      socket = new WebSocket(`ws://${window.location.hostname}:4000/ws/chat?token=${encodeURIComponent(token)}`);
      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type !== 'direct_message') return;
          const message = payload.message;
          if (message.sender_id === selectedId || message.recipient_id === selectedId) {
            setMessages((current) => {
              if (current.some((item) => item.id === message.id)) return current;
              return [...current, message];
            });
          }
        } catch (err) {
          console.error('Pesan WebSocket tidak valid:', err);
        }
      };
      socket.onclose = () => {
        if (!stopped) reconnectTimer = window.setTimeout(connect, 1500);
      };
    };

    connect();
    return () => {
      stopped = true;
      window.clearTimeout(reconnectTimer);
      if (socket) socket.close();
    };
  }, [selectedId]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending || !selectedId) return;

    setSending(true);
    setError('');
    setDraft('');
    try {
      const response = await api.post(`/communities/direct/${selectedId}/messages`, { content });
      setMessages((current) => (
        current.some((item) => item.id === response.data.message.id)
          ? current
          : [...current, response.data.message]
      ));
    } catch (requestError) {
      setDraft(content);
      setError(requestError.response?.data?.error || 'Pesan gagal dikirim.');
    } finally {
      setSending(false);
    }
  };

  const handleDraftKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <main className="kating-chat-page direct-chat-page">
      <header className="kating-chat-header">
        <div>
          <span className="kating-chat-eyebrow">Chat Hub</span>
          <h1>Pesan langsung</h1>
          <p>Percakapan pribadi antar mahasiswa dan organisasi.</p>
        </div>
      </header>

      <section className="direct-chat-panel" aria-label="Pesan langsung">
        <aside className="direct-chat-sidebar">
          <Link to="/communities" className="direct-chat-back">
            <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
            Kembali ke komunitas
          </Link>
          <label className="direct-chat-search" htmlFor="direct-chat-search">
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            <input
              id="direct-chat-search"
              name="q"
              type="search"
              placeholder="Cari percakapan..."
              value={directorySearch}
              onChange={(event) => setDirectorySearch(event.target.value)}
            />
          </label>
          <div className="community-directory-heading">
            <span>Percakapan</span>
            <span>{filteredContacts.length}</span>
          </div>
          <nav className="community-directory" aria-label="Daftar pengguna">
            {filteredContacts.map((contact) => (
              <Link
                key={contact.id}
                to={`/messages/${contact.id}`}
                className={`community-directory-item ${Number(contact.id) === selectedId ? 'active' : ''}`}
              >
                <span className="direct-chat-contact-avatar" aria-hidden="true">{contact.name.charAt(0).toUpperCase()}</span>
                <span className="direct-chat-contact-copy">
                  <strong>{contact.name}</strong>
                  <small>{contact.role === 'organization' ? 'Organisasi' : 'Mahasiswa'}</small>
                </span>
              </Link>
            ))}
            {filteredContacts.length === 0 && <p className="community-directory-empty">Tidak ada percakapan yang cocok.</p>}
          </nav>
        </aside>

        <div className="direct-chat-main">
          <header className="direct-chat-header">
            {selectedUser ? (
              <>
                <span className="direct-chat-header-avatar" aria-hidden="true">{selectedUser.name.charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{selectedUser.name}</strong>
                  <span>{selectedUser.role === 'organization' ? 'Organisasi' : 'Mahasiswa'}</span>
                </div>
              </>
            ) : (
              <div>
                <strong>Pesan langsung</strong>
                <span>Pilih percakapan</span>
              </div>
            )}
          </header>

          <div ref={messagesRef} className="kating-chat-messages direct-chat-messages" role="log">
            {loading ? (
              <p className="community-directory-empty">Memuat percakapan...</p>
            ) : messages.map((message) => {
              const mine = message.sender_id === user.id;
              return (
                <div key={message.id} className={`kating-chat-message ${mine ? 'is-user' : ''}`}>
                  {!mine && <span className="direct-chat-avatar">{(message.sender_name || selectedUser?.name || '?').charAt(0).toUpperCase()}</span>}
                  <p className="kating-message-bubble">
                    {message.content}
                    <time>{new Date(message.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</time>
                  </p>
                </div>
              );
            })}
            {!loading && messages.length === 0 && <p className="community-directory-empty">Belum ada percakapan. Mulai pesan pertama.</p>}
          </div>

          {error && <p className="kating-chat-error direct-chat-error" role="alert">{error}</p>}
          <form className="kating-chat-composer direct-chat-composer" onSubmit={sendMessage}>
            <textarea
              id="direct-chat-message"
              name="message"
              aria-label="Pesan langsung"
              value={draft}
              maxLength={500}
              rows={2}
              placeholder="Tulis pesan..."
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleDraftKeyDown}
              disabled={sending || !selectedId}
            />
            <button type="submit" className="btn-primary kating-chat-send" disabled={sending || !draft.trim() || !selectedId}>
              <span className="material-symbols-outlined" aria-hidden="true">send</span>
              <span className="kating-chat-send-label">Kirim</span>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
