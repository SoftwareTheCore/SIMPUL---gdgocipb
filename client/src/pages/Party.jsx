import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api';
import { CardSkeletonList } from '../components/LoadingSkeleton';
import AiFeaturePanel from '../components/AiFeaturePanel';
import { ChevronDown, ChevronUp } from 'lucide-react';

function PartyGroupCard({ group, onJoin, isHistory = false }) {
  const percent = Math.min(100, (group.member_count / group.max_members) * 100);
  const closeAt = group.registration_close_at ? new Date(group.registration_close_at) : null;
  const isClosed = Boolean(group.is_closed) || (closeAt && closeAt.getTime() <= Date.now()) || group.status === 'closed';
  const isFull = Boolean(group.is_full) || group.status === 'full' || Number(group.member_count) >= Number(group.max_members);
  const statusLabel = isHistory ? 'RIWAYAT' : isClosed ? 'CLOSED' : isFull ? 'FULL' : 'OPEN';
  const statusTone = statusLabel === 'OPEN' ? 'verified' : 'pending';

  return (
    <article className={`party-card open-party-card ${isHistory ? 'is-history' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <span className="tag-subject">{group.subject}</span>
        <span className={`status-badge status-${statusTone}`}>{statusLabel}</span>
      </div>

      <h2 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>{group.title}</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '0.75rem', flex: 1 }}>
        {group.description || 'No description provided.'}
      </p>

      <div style={{ fontSize: '0.85rem', color: 'var(--text)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span>Lokasi: <strong>{group.location_name}</strong></span>
        <span>Mulai: {new Date(group.scheduled_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
        {closeAt && <span>Tutup: {closeAt.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>}
        <span>Host: {group.creator_name}</span>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem', color: 'var(--muted)' }}>
          <span>Anggota</span>
          <span><strong>{group.member_count}</strong> / {group.max_members}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {(!isHistory || group.is_member || group.is_creator) ? (
          <Link to={`/groups/${group.id}`} className="btn-secondary" style={{ flex: 1, textAlign: 'center', fontSize: '0.85rem' }}>
            {isHistory ? 'Lihat Open Party' : 'Open Space'}
          </Link>
        ) : (
          <span className="open-party-history-note">Riwayat partisipasi tersimpan</span>
        )}
        {!isHistory && (group.is_member ? (
          <span style={{ display: 'flex', alignItems: 'center', padding: '0 0.75rem', color: 'var(--ok)', fontWeight: 600, fontSize: '0.85rem' }}>
            Tergabung
          </span>
        ) : isClosed ? (
          <button disabled className="btn-secondary" style={{ opacity: 0.6, fontSize: '0.85rem' }}>Closed</button>
        ) : isFull ? (
          <button disabled className="btn-secondary" style={{ opacity: 0.6, fontSize: '0.85rem' }}>Full</button>
        ) : (
          <button onClick={() => onJoin(group.id)} className="btn-primary" style={{ fontSize: '0.85rem' }}>Gabung</button>
        ))}
      </div>
    </article>
  );
}

export default function Party() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshProfile } = useAuth();
  const [groups, setGroups] = useState([]);
  const [historyGroups, setHistoryGroups] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchGroups = async () => {
    try {
      const url = subjectFilter ? `/groups?subject=${encodeURIComponent(subjectFilter)}` : '/groups';
      const [res, historyRes] = await Promise.all([api.get(url), api.get('/groups/history')]);
      setGroups(res.data);
      setHistoryGroups(historyRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [subjectFilter]);

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  const handleJoin = async (groupId) => {
    try {
      const res = await api.post(`/groups/${groupId}/join`);
      showToast(res.data.points?.awarded > 0 ? `+${res.data.points.awarded} poin berhasil didapatkan! 🎉` : 'Berhasil bergabung dengan grup!');
      refreshProfile();
      fetchGroups();
    } catch (err) {
      showToast(err.response?.data?.error || 'Tidak dapat bergabung dengan grup');
    }
  };

  // Distinct subjects for filter
  const subjects = ['All', 'Database Systems', 'Calculus', 'Data Structures', 'Linear Algebra', 'Thermodynamics', 'Software Engineering'];
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const historyIds = new Set(historyGroups.map((group) => String(group.id)));
  const activeGroups = groups.filter((group) => !historyIds.has(String(group.id)));
  const filteredGroups = activeGroups.filter((group) => {
    if (!normalizedSearch) return true;
    return [group.title, group.subject, group.description, group.creator_name, group.location_name]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedSearch));
  });
  const availableSeats = activeGroups.reduce(
    (total, group) => total + Math.max(0, Number(group.max_members) - Number(group.member_count)),
    0
  );

  return (
    <div className="container open-party-page">
      {toast && <div className="toast-pill">{toast}</div>}

      <section className="open-party-hero">
        <div>
          <span className="eyebrow">Kampus ITB · Open Party</span>
          <h1>Temukan teman belajar sefrekuensi</h1>
          <p>Cari sesi belajar, gabung meja yang tersedia, atau buka ruang belajarmu sendiri.</p>
        </div>
        <Link to="/groups/new" className="btn-primary">
          ＋ Buat Open Party
        </Link>
      </section>

      <div className="open-party-stats">
        <div><span>Sesi tersedia</span><strong>{activeGroups.length}</strong></div>
        <div><span>Kursi kosong</span><strong>{availableSeats}</strong></div>
        <div><span>Lokasi kampus</span><strong>{new Set(activeGroups.map((group) => group.location_name).filter(Boolean)).size}</strong></div>
      </div>

      <AiFeaturePanel
        title="Rekomendasi belajar"
        hint="Kating pilih grup dan event yang cocok untukmu dari data yang tersedia."
        buttonLabel="Lihat rekomendasi"
        endpoint="/ai/recommendations"
        payload={{}}
      />

      <section className="open-party-filters">
        <label className="open-party-search" htmlFor="party-search">
          <span aria-hidden="true">⌕</span>
          <input
            id="party-search"
            name="q"
            type="search"
            placeholder="Cari mata kuliah, topik, host, atau lokasi..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
        <div className="filter-scroll open-party-subjects">
        {subjects.map(s => {
          const isSelected = (s === 'All' && !subjectFilter) || subjectFilter === s;
          return (
            <button
              key={s}
              onClick={() => setSubjectFilter(s === 'All' ? '' : s)}
              className={isSelected ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}
            >
              {s === 'All' ? 'Semua topik' : s}
            </button>
          );
        })}
        </div>
      </section>

      {loading ? (
        <CardSkeletonList count={6} />
      ) : filteredGroups.length === 0 ? (
        <div className="empty-state open-party-empty">
          <h3>{activeGroups.length ? 'Tidak ada sesi yang cocok' : 'Belum ada sesi aktif'}</h3>
          <p>{activeGroups.length ? 'Coba kata kunci atau topik lain.' : 'Jadilah yang pertama membuka meja belajar di kampus.'}</p>
          <Link to="/groups/new" className="btn-primary" style={{ marginTop: '1rem' }}>
            Buat Open Party
          </Link>
        </div>
      ) : (
        <section className="open-party-section" aria-labelledby="open-party-active-heading">
          <div className="events-section-heading">
            <div>
              <span className="eyebrow">Open Party</span>
              <h2 id="open-party-active-heading">Sesi aktif</h2>
            </div>
            <span>{filteredGroups.length} sesi</span>
          </div>
          <div className="party-grid open-party-grid">
            {filteredGroups.map((group) => (
              <PartyGroupCard key={group.id} group={group} onJoin={handleJoin} />
            ))}
          </div>
        </section>
      )}

      {!loading && (
        <section className="open-party-section open-party-history" aria-labelledby="open-party-history-heading">
          <div className="events-section-heading">
            <div>
              <span className="eyebrow">Aktivitas sebelumnya</span>
              <h2 id="open-party-history-heading">Riwayat Open Party</h2>
            </div>
            <div className="open-party-history-actions">
              <span>{historyGroups.length} sesi</span>
              <button
                type="button"
                className="btn-secondary open-party-history-toggle"
                aria-controls="open-party-history-content"
                aria-expanded={historyOpen}
                aria-label={`${historyOpen ? 'Sembunyikan' : 'Tampilkan'} riwayat Open Party`}
                onClick={() => setHistoryOpen((open) => !open)}
              >
                {historyOpen ? 'Sembunyikan' : 'Tampilkan'}
                {historyOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>
          <div id="open-party-history-content" hidden={!historyOpen}>
            {historyGroups.length > 0 ? (
              <div className="party-grid open-party-grid">
                {historyGroups.map((group) => (
                  <PartyGroupCard key={group.id} group={group} isHistory />
                ))}
              </div>
            ) : (
              <div className="empty-state open-party-empty open-party-history-empty">
                <h3>Belum ada riwayat Open Party</h3>
                <p>Sesi yang sudah selesai atau ditutup akan tersimpan di sini.</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
