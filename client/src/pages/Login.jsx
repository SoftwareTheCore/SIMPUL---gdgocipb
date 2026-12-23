import Icon from '../components/Icon';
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
            <img
              className="lc-brand-bg"
              src="/images/hero-kampus-ipb.webp"
              alt=""
              aria-hidden="true"
            />
            <Link to="/" className="lc-panel-logo-wrap" aria-label="SIMPUL">
              <img
                className="lc-auth-logo lc-auth-logo-light"
                src="/images/logo-simpul.webp"
                alt="SIMPUL"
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
                <Icon name="arrow_back" aria-hidden="true" />
                Kembali
              </Link>
              <Link to="/" className="lc-mobile-logo" aria-label="SIMPUL">
                <img
                  className="lc-auth-logo"
                  src="/images/logo-simpul.webp"
                  alt="SIMPUL"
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
                <Icon name="error" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="lc-form">
              <div className="lc-form-field">
                <label className="lc-label" htmlFor="campus-identity">Email kampus</label>
                <div className="lc-input-wrapper">
                  <Icon name="mail" className="lc-input-icon" aria-hidden="true" />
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
                  <Icon name="lock" className="lc-input-icon" aria-hidden="true" />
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
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} aria-hidden="true" />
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
                    <Icon name="sync" className="lc-spin" aria-hidden="true" />
                    <span>Memeriksa akun...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Workspace</span>
                    <Icon name="arrow_forward" aria-hidden="true" />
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
                <span className="lc-persona-avatar">MK</span>
                <span className="lc-persona-info">
                  <span className="lc-persona-name">Mikail</span>
                  <span className="lc-persona-role">Mahasiswa · STEI</span>
                  <span className="lc-persona-email">mikail@simpul.test</span>
                </span>
                <Icon name="login" className="lc-persona-arrow" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="lc-persona-item"
                onClick={() => applyPersona('hima@simpul.test', 'Password123!')}
              >
                <span className="lc-persona-avatar">HM</span>
                <span className="lc-persona-info">
                  <span className="lc-persona-name">HMIF ITB</span>
                  <span className="lc-persona-role">Organisasi</span>
                  <span className="lc-persona-email">hima@simpul.test</span>
                </span>
                <Icon name="login" className="lc-persona-arrow" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="lc-persona-item"
                onClick={() => applyPersona('admin@simpul.test', 'Password123!')}
              >
                <span className="lc-persona-avatar">AD</span>
                <span className="lc-persona-info">
                  <span className="lc-persona-name">Admin SIMPUL</span>
                  <span className="lc-persona-role">Administrator</span>
                  <span className="lc-persona-email">admin@simpul.test</span>
                </span>
                <Icon name="login" className="lc-persona-arrow" aria-hidden="true" />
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
  --lc-ease: var(--ease-out);
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-family);
  font-size: 14px;
  line-height: 22px;
  -webkit-font-smoothing: antialiased;
}
@media (min-width: 1024px) {
  .login-custom-container {
    padding: 20px 24px;
  }
}
.login-custom-container * { box-sizing: border-box; }
.login-custom-container .material-symbols-outlined {
  font-size: 18px;
}

.lc-shell {
  width: 100%;
  max-width: 1200px;
  margin: auto;
}
.lc-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 100%;
  height: auto;
  background-color: var(--surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  box-shadow: 0 20px 50px rgba(11, 13, 18, 0.08);
  overflow: hidden;
}
@media (min-width: 1024px) {
  .lc-card {
    grid-template-columns: 38% 62%;
  }
}

.lc-brand-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 200px;
  padding: 20px;
  background-color: var(--primary);
  color: var(--on-primary);
  overflow: hidden;
  isolation: isolate;
}
.lc-brand-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0.22;
  z-index: -1;
  pointer-events: none;
}
@media (min-width: 1024px) {
  .lc-brand-panel {
    height: auto;
    padding: 36px;
  }
}
.lc-panel-logo-wrap {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  text-decoration: none;
}
.lc-auth-logo { display: block; width: 40px; height: 40px; object-fit: contain; }
@media (min-width: 1024px) {
  .lc-auth-logo { width: 44px; height: 44px; }
}
.lc-auth-logo-light { filter: brightness(0) invert(1); }
.lc-panel-headline {
  margin: auto 0 0;
  max-width: 22ch;
  font-size: 20px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--on-primary);
}
@media (min-width: 1024px) {
  .lc-panel-headline {
    max-width: 18ch;
    font-size: clamp(28px, 2.6vw, 36px);
    line-height: 1.08;
    letter-spacing: -0.03em;
  }
}
.lc-panel-proof { margin-top: 12px; display: flex; align-items: center; gap: 10px; }
@media (min-width: 1024px) {
  .lc-panel-proof { margin-top: 28px; gap: 12px; }
}
.lc-proof-avatars { display: flex; }
.lc-proof-avatar {
  width: 26px;
  height: 26px;
  border-radius: var(--radius-full);
  background-color: var(--on-primary);
  color: var(--primary);
  border: 2px solid color-mix(in srgb, var(--on-primary) 70%, transparent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  margin-left: -8px;
}
@media (min-width: 1024px) {
  .lc-proof-avatar { width: 30px; height: 30px; font-size: 11px; }
}
.lc-proof-avatar:first-child { margin-left: 0; }
.lc-proof-text { font-size: 12px; color: color-mix(in srgb, var(--on-primary) 88%, transparent); }

.lc-form-panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding: 20px;
  min-width: 0;
}
@media (min-width: 1024px) {
  .lc-form-panel {
    gap: 16px;
    padding: 28px 40px;
  }
}
.lc-form-topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.lc-back-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  margin-left: -10px;
  border-radius: var(--radius-full);
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: color 180ms var(--lc-ease), background-color 180ms var(--lc-ease);
}
.lc-back-button:hover { color: var(--primary); background-color: var(--primary-soft); }
.lc-back-button:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.lc-mobile-logo { display: none; }

.lc-form-header { display: flex; flex-direction: column; gap: 4px; }
.lc-card-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}
.lc-card-desc { margin: 0; font-size: 13px; line-height: 20px; color: var(--muted); }

.lc-error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background-color: var(--error-container);
  color: var(--danger);
  border: 1px solid color-mix(in srgb, var(--danger) 20%, transparent);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 500;
}

.lc-form { display: flex; flex-direction: column; gap: 12px; }
.lc-form-field { display: flex; flex-direction: column; gap: 4px; }
.lc-label { font-size: 13px; font-weight: 500; color: var(--text); }
.lc-label-row { display: flex; justify-content: space-between; align-items: center; }
.lc-input-wrapper { position: relative; display: flex; align-items: center; }
.lc-input-icon {
  position: absolute;
  left: 14px;
  color: var(--text-muted);
  pointer-events: none;
}
.lc-input {
  width: 100%;
  height: 42px;
  padding: 0 14px 0 42px;
  border-radius: var(--radius-default);
  background-color: var(--surface-container-low);
  border: 1px solid var(--border-light);
  color: var(--text);
  font-size: 14px;
  font-family: inherit;
  transition: background-color 180ms var(--lc-ease), border-color 180ms var(--lc-ease);
}
.lc-input::placeholder { color: var(--text-muted); }
.lc-input:hover { border-color: var(--border); }
.lc-input:focus {
  outline: none;
  background-color: var(--surface);
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}
.lc-password-input { padding-right: 48px; }
.lc-input-highlight { background-color: var(--primary-soft); border-color: var(--primary); }
.lc-eye-btn {
  position: absolute;
  right: 10px;
  background: transparent;
  border: none;
  color: var(--muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: var(--radius-full);
  transition: color 180ms var(--lc-ease), background-color 180ms var(--lc-ease);
}
.lc-eye-btn:hover { color: var(--text); background-color: var(--surface-container); }

.lc-submit-btn {
  width: 100%;
  margin-top: 4px;
  height: 46px;
  border-radius: var(--radius-full);
  background-color: var(--primary);
  color: var(--on-primary);
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 180ms var(--lc-ease), opacity 180ms var(--lc-ease);
}
.lc-submit-btn:hover { background-color: var(--primary-hover); }
.lc-submit-btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.lc-submit-submitting { opacity: 0.8; }
.lc-spin { animation: lc-spin-anim 1s linear infinite; }
@keyframes lc-spin-anim {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.lc-divider { display: flex; align-items: center; gap: 12px; }
.lc-divider-line { height: 1px; flex: 1; background-color: var(--border-light); }
.lc-divider-text { font-size: 12px; color: var(--text-muted); }

.lc-persona-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  min-width: 0;
}
@media (min-width: 1024px) {
  .lc-persona-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.lc-persona-item {
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background-color: var(--surface-container-low);
  border: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background-color 180ms var(--lc-ease), border-color 180ms var(--lc-ease);
}
@media (min-width: 1024px) {
  .lc-persona-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 10px 12px;
  }
  .lc-persona-arrow { display: none; }
}
.lc-persona-item:hover {
  background-color: var(--surface-container);
  border-color: var(--border);
}
.lc-persona-avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background-color: var(--surface);
  border: 1px solid var(--border-light);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}
.lc-persona-info { display: flex; flex-direction: column; min-width: 0; flex: 1; width: 100%; }
.lc-persona-name { font-size: 13px; font-weight: 600; color: var(--text); line-height: 1.25; }
.lc-persona-role { font-size: 11px; color: var(--muted); line-height: 1.3; }
.lc-persona-email {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lc-persona-arrow { color: var(--text-muted); flex: 0 0 auto; }
.lc-persona-item:hover .lc-persona-arrow { color: var(--text); }

.lc-footer-prompt { margin: 0; text-align: center; font-size: 13px; color: var(--muted); }
.lc-register-link {
  font-weight: 600;
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.lc-register-link:hover { color: var(--primary-hover); }
`;
