import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api';
import { CardSkeletonList } from '../components/LoadingSkeleton';

const medals = ['#1', '#2', '#3'];

function formatPeriod(periodYm) {
  if (!periodYm) return 'Bulan ini';
  const [y, m] = periodYm.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [periodYm, setPeriodYm] = useState('');
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api.get('/leaderboard')
      .then((res) => {
        setLeaderboard(res.data.leaderboard || []);
        setMyRank(res.data.me || null);
        setPeriodYm(res.data.periodYm || '');
        setAwards(res.data.awards || []);
      })
      .catch((err) => {
        console.error('Failed to load leaderboard:', err);
        setLoadError('Peringkat belum dapat dimuat. Coba muat ulang halaman.');
      })
      .finally(() => setLoading(false));
  }, []);

  const podium = leaderboard.slice(0, 3);
  const remainingStudents = leaderboard.slice(3);
  const periodLabel = formatPeriod(periodYm);

  return (
    <main className="container leaderboard-page">
      <section className="leaderboard-hero">
        <div className="leaderboard-hero-top">
          <span className="leaderboard-season"><span aria-hidden="true">★</span> Hall of Fame &amp; Merit Kampus</span>
          <span className="leaderboard-scope">Periode {periodLabel} (Asia/Jakarta)</span>
        </div>
        <div className="leaderboard-title-row">
          <div>
            <span className="eyebrow">Kolaborasi yang berdampak</span>
            <h1>Leaderboard Mahasiswa Teraktif</h1>
            <p>Poin bulanan: buat party/event +3, ikut party/event +1, aktivitas grup/komunitas +1 (maks. 5/hari).</p>
          </div>
          <Link to="/party" className="btn-primary">Raih poin bulan ini <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      {myRank && (
        <section className="leaderboard-my-rank">
          <div className="leaderboard-avatar">{myRank.name?.charAt(0).toUpperCase() || '?'}</div>
          <div className="leaderboard-my-rank-info">
            <span>Peringkatmu bulan ini</span>
            <strong>{myRank.name} {myRank.user_id === user?.id && <small>ANDA</small>}</strong>
            <span>{myRank.faculty || 'Mahasiswa ITB'} · #{myRank.rank_no}</span>
          </div>
          <div className="leaderboard-my-xp">
            <span>Poin bulan ini</span>
            <strong>{myRank.points} poin</strong>
          </div>
        </section>
      )}

      {loadError ? (
        <div className="empty-state">{loadError}</div>
      ) : loading ? (
        <CardSkeletonList count={3} />
      ) : leaderboard.length === 0 ? (
        <div className="empty-state">Belum ada poin bulan ini. Ikut Open Party, event, atau aktivitas komunitas untuk mulai naik peringkat.</div>
      ) : (
        <>
          <section className="leaderboard-podium-section">
            <div className="leaderboard-section-title">
              <div>
                <span className="eyebrow">Mahasiswa teraktif</span>
                <h2>Top Kolaborator Bulan Ini</h2>
              </div>
              <span>{leaderboard.length} peserta</span>
            </div>
            <div className="leaderboard-podium">
              {podium.map((student, index) => {
                const award = awards.find((a) => Number(a.rank_no) === index + 1 && a.period_ym === periodYm);
                return (
                  <article className={`podium-card podium-${index + 1}`} key={student.user_id}>
                    <span className="podium-medal" aria-hidden="true">{medals[index]}</span>
                    <div className="leaderboard-avatar podium-avatar">{student.name?.charAt(0).toUpperCase() || '?'}</div>
                    <span className="podium-rank">#{student.rank_no}</span>
                    <h3>{student.name}</h3>
                    <p>{student.faculty || 'Mahasiswa ITB'}</p>
                    <strong className="podium-points">{student.points} poin</strong>
                    <p style={{ fontSize: '0.78rem', marginTop: '0.35rem', color: 'var(--muted)' }}>
                      Hadiah: {award?.prize_note || 'Ditentukan nanti'}
                    </p>
                    {student.user_id === user?.id && <span className="podium-you">Peringkatmu</span>}
                  </article>
                );
              })}
            </div>
          </section>

          <div className="leaderboard-lower-grid">
            <section className="leaderboard-table-card">
              <div className="leaderboard-section-title">
                <div>
                  <span className="eyebrow">Papan peringkat</span>
                  <h2>Kontributor lainnya</h2>
                </div>
              </div>
              {remainingStudents.length === 0 ? (
                <p className="empty-state compact-empty">Top 3 saat ini adalah seluruh peserta yang tersedia.</p>
              ) : (
                <div className="leaderboard-list">
                  {remainingStudents.map((student) => {
                    const isCurrentUser = student.user_id === user?.id;
                    return (
                      <div
                        key={student.user_id}
                        className={`leaderboard-item ${isCurrentUser ? 'leaderboard-item-me' : ''}`}
                      >
                        <div className="leaderboard-row-person">
                          <span className="leaderboard-row-rank">#{student.rank_no}</span>
                          <div>
                            <strong>{student.name} {isCurrentUser && <small>ANDA</small>}</strong>
                            <span>{student.faculty || 'Mahasiswa ITB'}</span>
                          </div>
                        </div>
                        <strong className="points-display">{student.points} poin</strong>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="leaderboard-guide">
              <span className="leaderboard-guide-icon" aria-hidden="true">★</span>
              <span className="eyebrow">Aturan bulanan</span>
              <h2>Aktif, konsisten, terhitung.</h2>
              <p>Poin dihitung per bulan kalender (Asia/Jakarta). Data bulan lama tidak dihapus. Top 3 (min. 10 poin) mendapat badge permanen di profil.</p>
              <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.75rem' }}>
                <div>Juara 1: {awards.find((a) => Number(a.rank_no) === 1 && a.period_ym === periodYm)?.prize_note || 'Hadiah ditentukan nanti'}</div>
                <div>Juara 2: {awards.find((a) => Number(a.rank_no) === 2 && a.period_ym === periodYm)?.prize_note || 'Hadiah ditentukan nanti'}</div>
                <div>Juara 3: {awards.find((a) => Number(a.rank_no) === 3 && a.period_ym === periodYm)?.prize_note || 'Hadiah ditentukan nanti'}</div>
              </div>
              <Link to="/profile">Lihat badge di profil →</Link>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
