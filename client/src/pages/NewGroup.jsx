import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function NewGroup() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    location_id: '',
    scheduled_at: '',
    registration_close_at: '',
    max_members: 8
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [locationsLoading, setLocationsLoading] = useState(true);

  useEffect(() => {
    api.get('/locations')
      .then(res => {
        setLocations(res.data);
        if (res.data.length > 0) {
          setFormData(prev => ({ ...prev, location_id: res.data[0].id }));
        }
      })
      .catch(console.error)
      .finally(() => setLocationsLoading(false));

    // Default registration closes three weeks after the scheduled start.
    const scheduledDate = new Date(Date.now() + 60 * 60 * 1000);
    const closeDate = new Date(scheduledDate.getTime() + 21 * 24 * 60 * 60 * 1000);
    const scheduledAt = new Date(scheduledDate.getTime() - scheduledDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const registrationCloseAt = new Date(closeDate.getTime() - closeDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setFormData(prev => ({ ...prev, scheduled_at: scheduledAt, registration_close_at: registrationCloseAt }));
  }, []);

  const closeThreeWeeksAfter = (scheduledAt) => {
    if (!scheduledAt) return '';
    const [date, time] = scheduledAt.split('T');
    if (!date || !time) return scheduledAt;
    const [year, month, day] = date.split('-').map(Number);
    const closeDate = new Date(Date.UTC(year, month - 1, day + 21));
    const closeDay = [
      closeDate.getUTCFullYear(),
      String(closeDate.getUTCMonth() + 1).padStart(2, '0'),
      String(closeDate.getUTCDate()).padStart(2, '0')
    ].join('-');
    return `${closeDay}T${time}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const closeAt = new Date(formData.registration_close_at);
    const startAt = new Date(formData.scheduled_at);
    if (Number.isNaN(closeAt.getTime()) || Number.isNaN(startAt.getTime())) {
      setError('Format waktu tidak valid.');
      return;
    }
    if (closeAt.getTime() <= Date.now()) {
      setError('Waktu penutupan harus di masa depan.');
      return;
    }
    if (closeAt.getTime() < startAt.getTime()) {
      setError('Waktu penutupan pendaftaran harus sama dengan atau setelah waktu mulai.');
      return;
    }
    setSubmitting(true);

    try {
      const res = await api.post('/groups', formData);
      navigate(`/groups/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal membuat grup belajar');
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '600px', margin: '0 auto' }}>
      <div className="auth-card" style={{ maxWidth: '100%' }}>
        <h2>➕ Create New Study Group</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          Schedule a study session at a campus location and invite other students.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="new-group-title">Group Title *</label>
            <input
              id="new-group-title"
              name="title"
              required
              type="text"
              placeholder="e.g. Belajar Bareng Database Systems"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-group-subject">Subject / Mata Kuliah *</label>
            <input
              id="new-group-subject"
              name="subject"
              required
              type="text"
              placeholder="e.g. Database Systems, Calculus, AI"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-group-location">Location (Campus Spot) *</label>
            {locationsLoading ? (
              <span className="skeleton-line skeleton-copy" aria-label="Memuat lokasi kampus" style={{ height: '2.75rem', width: '100%' }} />
            ) : (
              <select
                id="new-group-location"
                name="location_id"
                required
                value={formData.location_id}
                onChange={e => setFormData({ ...formData, location_id: e.target.value })}
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  color: 'var(--text)'
                }}
              >
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.type.replace('_', ' ')})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-group-scheduled-at">Waktu mulai *</label>
              <input
                id="new-group-scheduled-at"
                name="scheduled_at"
                required
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={e => {
                  const scheduledAt = e.target.value;
                  setFormData(prev => {
                    if (!scheduledAt) return { ...prev, scheduled_at: '' };
                    if (!prev.registration_close_at || prev.registration_close_at <= scheduledAt) {
                      return { ...prev, scheduled_at: scheduledAt, registration_close_at: closeThreeWeeksAfter(scheduledAt) };
                    }
                    return { ...prev, scheduled_at: scheduledAt };
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-group-registration-close-at">Waktu penutupan pendaftaran *</label>
              <input
                id="new-group-registration-close-at"
                name="registration_close_at"
                required
                type="datetime-local"
                min={formData.scheduled_at || undefined}
                value={formData.registration_close_at}
                onChange={e => setFormData({ ...formData, registration_close_at: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="new-group-max-members">Maks. anggota (2 - 20)</label>
            <input
              id="new-group-max-members"
              name="max_members"
              type="number"
              min={2}
              max={20}
              value={formData.max_members}
              onChange={e => setFormData({ ...formData, max_members: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-group-description">Description & Goals (Optional)</label>
            <textarea
              id="new-group-description"
              name="description"
              rows={3}
              placeholder="Topik spesifik yang akan dibahas..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              style={{
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => navigate('/party')}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
