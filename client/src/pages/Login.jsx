import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api';

const CAMPUS_PROOF = [
  { initials: 'MK', label: 'Mikail · STEI' },
  { initials: 'HM', label: 'HMIF ITB' },
  { initials: 'AR', label: 'Arkan · FTI' },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [highlightInputs, setHighlightInputs] = useState(false);

  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e, customEmail, customPassword) => {
    if (e) e.preventDefault();
    setError('');
    setSubmitting(true);

    const loginEmail = customEmail || email;
    const loginPassword = customPassword || password;

    try {
      const res = await api.post('/auth/login', {
        email: loginEmail,
        password: loginPassword,
      });
      login(res.data.token, res.data.user);
      const destination = location.state?.from;
      navigate(destination?.pathname || '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const applyPersona = (personaEmail, personaPassword) => {
    setEmail(personaEmail);
    setPassword(personaPassword);
    setHighlightInputs(true);
    setTimeout(() => {
      setHighlightInputs(false);
    }, 700);
  };

  return (
    <div className="login-custom-container">
      <style>{css}</style>

      <main className="lc-shell">
        <div className="lc-card">
          {/* Left Brand Panel (SignIn6 split pattern) */}
          <div className="lc-brand-panel">
            <Link to="/" className="lc-panel-logo-wrap" aria-label="SIMPUL">
              <img
                className="lc-auth-logo"
                src="/logo-simpul-compact.webp"
                alt=""
                width="44"
                height="44"
              />
            </Link>

            <h2 className="lc-panel-headline">
              Temukan teman belajar dan ruang kampus
            </h2>

            <div className="lc-panel-proof">
              <div className="lc-proof-avatars" aria-hidden="true">
                {CAMPUS_PROOF.map((item) => (
                  <span key={item.initials} className="lc-proof-avatar" title={item.label}>
                    {item.initials}
                  </span>
                ))}
              </div>
              <span className="lc-proof-text">
                Untuk mahasiswa dan organisasi kampus
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lc-form-panel">
            <div className="lc-form-topbar">
              <Link to="/" className="lc-back-button">
                <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                Kembali
              </Link>
              <Link to="/" className="lc-mobile-logo" aria-label="SIMPUL">
                <img
                  className="lc-auth-logo"
                  src="/logo-simpul-compact.webp"
                  alt=""
                  width="44"
                  height="44"
                />
              </Link>
            </div>

            <div className="lc-form-header">
              <h1 className="lc-card-title">Masuk ke SIMPUL</h1>
              <p className="lc-card-desc">
                Gunakan email kampus untuk mengakses Campus Radar, Open Party, dan event.
              </p>
            </div>

            {error && (
              <div className="lc-error-banner">
                <span className="material-symbols-outlined" aria-hidden="true">error</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="lc-form">
              <div className="lc-form-field">
                <label className="lc-label" htmlFor="campus-identity">Email kampus</label>
                <div className="lc-input-wrapper">
                  <span className="material-symbols-outlined lc-input-icon" aria-hidden="true">mail</span>
                  <input
                    id="campus-identity"
                    className={`lc-input ${highlightInputs ? 'lc-input-highlight' : ''}`}
                    type="text"
                    required
                    placeholder="nama@kampus.ac.id"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="lc-form-field">
                <div className="lc-label-row">
                  <label className="lc-label" htmlFor="campus-password">Kata sandi</label>
                </div>
                <div className="lc-input-wrapper">
                  <span className="material-symbols-outlined lc-input-icon" aria-hidden="true">lock</span>
                  <input
                    id="campus-password"
                    className={`lc-input lc-password-input ${highlightInputs ? 'lc-input-highlight' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label="Tampilkan atau sembunyikan sandi"
                    className="lc-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`lc-submit-btn ${submitting ? 'lc-submit-submitting' : ''}`}
              >
                {submitting ? (
                  <>
                    <span className="material-symbols-outlined lc-spin" aria-hidden="true">sync</span>
                    <span>Memeriksa akun...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Workspace</span>
                    <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="lc-divider">
              <span className="lc-divider-line" />
              <span className="lc-divider-text">akun demo 1-klik</span>
              <span className="lc-divider-line" />
            </div>

            <div className="lc-persona-list">
              <button
                type="button"
                className="lc-persona-item"
                onClick={() => applyPersona('mikail@simpul.test', 'Password123!')}
              >
                <div className="lc-persona-left">
                  <div className="lc-persona-avatar">MK</div>
                  <div className="lc-persona-info">
                    <span className="lc-persona-name">Mikail (Mahasiswa)</span>
                    <span className="lc-persona-role">STEI · mikail@simpul.test</span>
                  </div>
                </div>
                <span className="material-symbols-outlined lc-persona-arrow" aria-hidden="true">login</span>
              </button>

              <button
                type="button"
                className="lc-persona-item"
                onClick={() => applyPersona('hima@simpul.test', 'Password123!')}
              >
                <div className="lc-persona-left">
                  <div className="lc-persona-avatar">HM</div>
                  <div className="lc-persona-info">
                    <span className="lc-persona-name">HMIF ITB (Organisasi)</span>
                    <span className="lc-persona-role">Organisasi · hima@simpul.test</span>
                  </div>
                </div>
                <span className="material-symbols-outlined lc-persona-arrow" aria-hidden="true">login</span>
              </button>

              <button
                type="button"
                className="lc-persona-item"
                onClick={() => applyPersona('admin@simpul.test', 'Password123!')}
              >
                <div className="lc-persona-left">
                  <div className="lc-persona-avatar">AD</div>
                  <div className="lc-persona-info">
                    <span className="lc-persona-name">Admin SIMPUL</span>
                    <span className="lc-persona-role">Administrator · admin@simpul.test</span>
                  </div>
                </div>
                <span className="material-symbols-outlined lc-persona-arrow" aria-hidden="true">login</span>
              </button>
            </div>

            <p className="lc-footer-prompt">
              Belum punya akun?{' '}
              <Link to="/register" className="lc-register-link">
                Daftar Akun
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

const css = `
.login-custom-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: #f7f6f4;
  color: #1c1917;
  font-family: var(--font-family);
  font-size: 14px;
  line-height: 22px;
  -webkit-font-smoothing: antialiased;
}
.login-custom-container * {
  box-sizing: border-box;
}
.login-custom-container .material-symbols-outlined {
  font-size: 18px;
  font-variation-settings: 'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 20;
}

.lc-shell {
  width: 100%;
  max-width: 880px;
}

.lc-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 100%;
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(28, 25, 23, 0.08);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}
@media (min-width: 768px) {
  .lc-card {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  }
}

/* Left Brand Panel */
.lc-brand-panel {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  padding: 40px;
  background: linear-gradient(180deg, #c2410c 0%, #0d3266 100%);
  color: #ffffff;
}
@media (min-width: 768px) {
  .lc-brand-panel {
    display: flex;
  }
}
.lc-panel-logo-wrap {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  text-decoration: none;
}
.lc-auth-logo {
  display: block;
  width: 44px;
  height: 44px;
  object-fit: contain;
}
.lc-panel-headline {
  margin: auto 0 0;
  max-width: 16ch;
  font-size: 26px;
  line-height: 1.15;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: #ffffff;
}
.lc-panel-proof {
  margin-top: 32px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.lc-proof-avatars {
  display: flex;
}
.lc-proof-avatar {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background-color: #ffffff;
  color: #c2410c;
  border: 2px solid #c2410c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  margin-left: -8px;
}
.lc-proof-avatar:first-child {
  margin-left: 0;
}
.lc-proof-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
}

/* Right Form Panel */
.lc-form-panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;
  padding: 32px;
  min-width: 0;
}
.lc-form-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.lc-back-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 999px;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  text-decoration: none;
}
.lc-back-button .material-symbols-outlined {
  font-size: 18px;
}
.lc-back-button:hover {
  color: var(--primary);
  background: var(--primary-soft);
}
.lc-back-button:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.lc-mobile-logo {
  display: inline-flex;
  width: fit-content;
  text-decoration: none;
}
@media (min-width: 768px) {
  .lc-mobile-logo {
    display: none;
  }
}
.lc-form-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.lc-card-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: #1c1917;
}
.lc-card-desc {
  margin: 0;
  font-size: 13px;
  color: #57534e;
  line-height: 20px;
}

.lc-error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid rgba(220, 38, 38, 0.16);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
}

.lc-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.lc-form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lc-label {
  font-size: 13px;
  font-weight: 500;
  color: #1c1917;
}
.lc-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.lc-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.lc-input-icon {
  position: absolute;
  left: 12px;
  color: #78716c;
  pointer-events: none;
}
.lc-input {
  width: 100%;
  height: 40px;
  padding: 0 12px 0 38px;
  border-radius: 8px;
  background-color: #f7f6f4;
  border: 1px solid rgba(28, 25, 23, 0.09);
  color: #1c1917;
  font-size: 14px;
  font-family: inherit;
  transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
}
.lc-input:focus {
  outline: none;
  background-color: #ffffff;
  border-color: #c2410c;
  box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.22);
}
.lc-password-input {
  padding-right: 48px;
}
.lc-input-highlight {
  background-color: #fff4ed !important;
  border-color: #c2410c !important;
}
.lc-eye-btn {
  position: absolute;
  right: 10px;
  background: transparent;
  border: none;
  color: #78716c;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}
.lc-eye-btn:hover {
  color: #1c1917;
}

.lc-submit-btn {
  width: 100%;
  margin-top: 4px;
  height: 40px;
  border-radius: 8px;
  background-color: #c2410c;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
}
.lc-submit-btn:hover {
  background-color: #0d3266;
}
.lc-submit-btn:active {
  transform: scale(0.98);
}
.lc-submit-submitting {
  opacity: 0.8;
}
.lc-spin {
  animation: lc-spin-anim 1s linear infinite;
}
@keyframes lc-spin-anim {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.lc-divider {
  display: flex;
  align-items: center;
  gap: 12px;
}
.lc-divider-line {
  height: 1px;
  flex: 1;
  background-color: rgba(28, 25, 23, 0.08);
}
.lc-divider-text {
  font-size: 12px;
  color: #78716c;
}

.lc-persona-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  min-width: 0;
}
.lc-persona-item {
  width: 100%;
  min-width: 0;
  padding: 8px 12px;
  border-radius: 8px;
  background-color: #f7f6f4;
  border: 1px solid rgba(28, 25, 23, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
}
.lc-persona-item:hover {
  background-color: #fff4ed;
  border-color: #c2410c;
}
.lc-persona-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.lc-persona-avatar {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background-color: #ffffff;
  border: 1px solid rgba(28, 25, 23, 0.08);
  color: #c2410c;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}
.lc-persona-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.lc-persona-name {
  font-size: 13px;
  font-weight: 500;
  color: #1c1917;
}
.lc-persona-role {
  font-size: 12px;
  color: #78716c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 480px) {
  .lc-persona-left,
  .lc-persona-info {
    flex: 1;
  }
  .lc-persona-role {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
.lc-persona-arrow {
  color: #78716c;
  transition: color 150ms cubic-bezier(0.22, 1, 0.36, 1);
}
.lc-persona-item:hover .lc-persona-arrow {
  color: #c2410c;
}

.lc-footer-prompt {
  margin: 0;
  text-align: center;
  font-size: 13px;
  color: #57534e;
}
.lc-register-link {
  font-weight: 500;
  color: #c2410c;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.lc-register-link:hover {
  color: #c2410c;
}
`;
