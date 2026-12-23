import Icon from '../components/Icon';
import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api';

const FACULTY_PROGRAMS = {
  STEI: {
    label: 'STEI (Sekolah Teknik Elektro dan Informatika)',
    programs: [
      { value: 'IF', label: 'Informatika (IF)' },
      { value: 'STI', label: 'Sistem dan Teknologi Informasi (STI)' },
      { value: 'EL', label: 'Teknik Elektro (EL)' },
      { value: 'EP', label: 'Teknik Tenaga Listrik (EP)' },
      { value: 'ET', label: 'Teknik Telekomunikasi (ET)' },
      { value: 'EB', label: 'Teknik Biomedis (EB)' },
    ],
  },
  FTI: {
    label: 'FTI (Fakultas Teknologi Industri)',
    programs: [
      { value: 'TK', label: 'Teknik Kimia (TK)' },
      { value: 'TF', label: 'Teknik Fisika (TF)' },
      { value: 'TI', label: 'Teknik Industri (TI)' },
      { value: 'MR', label: 'Manajemen Rekayasa (MR)' },
      { value: 'TBK', label: 'Teknik Bioenergi dan Kemurgi (TBK)' },
    ],
  },
  SBM: {
    label: 'SBM (Sekolah Bisnis dan Manajemen)',
    programs: [
      { value: 'MB', label: 'Manajemen (MB)' },
      { value: 'MK', label: 'Kewirausahaan (MK)' },
    ],
  },
  FSRD: {
    label: 'FSRD (Fakultas Seni Rupa dan Desain)',
    programs: [
      { value: 'SR', label: 'Seni Rupa (SR)' },
      { value: 'KR', label: 'Kriya (KR)' },
      { value: 'DI', label: 'Desain Interior (DI)' },
      { value: 'DKV', label: 'Desain Komunikasi Visual (DKV)' },
      { value: 'DP', label: 'Desain Produk (DP)' },
    ],
  },
  FITB: {
    label: 'FITB (Fakultas Ilmu dan Teknologi Kebumian)',
    programs: [
      { value: 'MG', label: 'Meteorologi (MG)' },
      { value: 'OS', label: 'Oseanografi (OS)' },
      { value: 'GL', label: 'Teknik Geologi (GL)' },
      { value: 'GD', label: 'Teknik Geodesi dan Geomatika (GD)' },
    ],
  },
  FMIPA: {
    label: 'FMIPA (Fakultas Matematika dan Ilmu Pengetahuan Alam)',
    programs: [
      { value: 'MA', label: 'Matematika (MA)' },
      { value: 'FI', label: 'Fisika (FI)' },
      { value: 'KI', label: 'Kimia (KI)' },
      { value: 'AS', label: 'Astronomi (AS)' },
    ],
  },
  FTMD: {
    label: 'FTMD (Fakultas Teknik Mesin dan Dirgantara)',
    programs: [
      { value: 'MS', label: 'Teknik Mesin (MS)' },
      { value: 'AE', label: 'Teknik Dirgantara (AE)' },
      { value: 'MT', label: 'Teknik Material (MT)' },
    ],
  },
  FTSL: {
    label: 'FTSL (Fakultas Teknik Sipil dan Lingkungan)',
    programs: [
      { value: 'SI', label: 'Teknik Sipil (SI)' },
      { value: 'TL', label: 'Teknik Lingkungan (TL)' },
      { value: 'KL', label: 'Teknik Kelautan (KL)' },
      { value: 'RIL', label: 'Rekayasa Infrastruktur Lingkungan (RIL)' },
      { value: 'TPSDA', label: 'Teknik dan Pengelolaan Sumber Daya Air (TPSDA)' },
    ],
  },
  SAPPK: {
    label: 'SAPPK (Sekolah Arsitektur, Perencanaan, dan Pengembangan Kebijakan)',
    programs: [
      { value: 'AR', label: 'Arsitektur (AR)' },
      { value: 'PWK', label: 'Perencanaan Wilayah dan Kota (PWK)' },
    ],
  },
  SITH: {
    label: 'SITH (Sekolah Ilmu dan Teknologi Hayati)',
    programs: [
      { value: 'BI', label: 'Biologi (BI)' },
      { value: 'MI', label: 'Mikrobiologi (MI)' },
      { value: 'RB', label: 'Rekayasa Hayati (RB)' },
      { value: 'RP', label: 'Rekayasa Pertanian (RP)' },
      { value: 'RH', label: 'Rekayasa Kehutanan (RH)' },
    ],
  },
  SF: {
    label: 'SF (Sekolah Farmasi)',
    programs: [
      { value: 'STF', label: 'Sains dan Teknologi Farmasi (STF)' },
      { value: 'FKK', label: 'Farmasi Klinik dan Komunitas (FKK)' },
    ],
  },
  FTTM: {
    label: 'FTTM (Fakultas Teknik Pertambangan dan Perminyakan)',
    programs: [
      { value: 'TA', label: 'Teknik Pertambangan (TA)' },
      { value: 'TM', label: 'Teknik Perminyakan (TM)' },
      { value: 'TG', label: 'Teknik Geofisika (TG)' },
      { value: 'MG', label: 'Teknik Metalurgi (MG)' },
      { value: 'GT', label: 'Teknik Geotermal (GT)' },
    ],
  },
  OTHER: {
    label: 'Kampus / fakultas lain (isi manual)',
    programs: [],
  },
};

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const initialRole = searchParams.get('role') === 'organization' ? 'organization' : 'student';

  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [faculty, setFaculty] = useState('STEI');
  const [major, setMajor] = useState(FACULTY_PROGRAMS.STEI.programs[0].value);
  const [otherFaculty, setOtherFaculty] = useState('');
  const [otherMajor, setOtherMajor] = useState('');
  const [role, setRole] = useState(initialRole);
  const [organizationName, setOrganizationName] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const isOtherFaculty = faculty === 'OTHER';
  const facultyPrograms = FACULTY_PROGRAMS[faculty].programs;

  const getPasswordStrength = () => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Kata sandi harus minimal 8 karakter.');
      return;
    }

    if (!agreeTerms) {
      setError('Anda harus menyetujui ketentuan komunitas akademik.');
      return;
    }

    setSubmitting(true);
    try {
      if (role === 'organization' && !organizationName.trim()) {
        setError('Nama organisasi wajib diisi.');
        setSubmitting(false);
        return;
      }
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        faculty: isOtherFaculty ? otherFaculty.trim() : faculty,
        major: isOtherFaculty ? otherMajor.trim() : major,
        role,
        organizationName,
      });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-custom-container">
      <style>{css}</style>

      <main className="rc-shell">
        <div className="rc-card">
                    {/* Left Brand Panel (SignIn6 split pattern) */}
          <div className="rc-brand-panel">
            <img
              className="rc-brand-bg"
              src="/images/hero-kampus-ipb.webp"
              alt=""
              aria-hidden="true"
            />
            <Link to="/" className="rc-panel-logo-wrap" aria-label="SIMPUL">
              <img
                className="rc-auth-logo rc-auth-logo-light"
                src="/images/logo-simpul.webp"
                alt="SIMPUL"
                width="44"
                height="44"
              />
            </Link>

            <h2 className="rc-panel-headline">
              Mulai kolaborasi lintas fakultas di kampus
            </h2>

            <div className="rc-panel-proof">
              <div className="rc-proof-avatars" aria-hidden="true">
                <span className="rc-proof-avatar">MK</span>
                <span className="rc-proof-avatar">HM</span>
                <span className="rc-proof-avatar">AR</span>
              </div>
              <span className="rc-proof-text">
                Untuk mahasiswa dan organisasi kampus
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="rc-form-panel">
            <div className="rc-form-topbar">
              <Link to="/" className="rc-back-button">
                <Icon name="arrow_back" aria-hidden="true" />
                Kembali
              </Link>
              <Link to="/" className="rc-mobile-logo" aria-label="SIMPUL">
                <img
                  className="rc-auth-logo"
                  src="/images/logo-simpul.webp"
                  alt="SIMPUL"
                  width="44"
                  height="44"
                />
              </Link>
            </div>

            <div className="rc-form-header">
              <h1 className="rc-card-title">
                {role === 'organization' ? 'Daftar Akun Organisasi' : 'Daftar Akun Mahasiswa'}
              </h1>
              <p className="rc-card-desc">
                {role === 'organization'
                  ? 'Daftarkan organisasi kampus Anda untuk proses verifikasi.'
                  : 'Buat profil kolaborasi akademik dan temukan teman belajar.'}
              </p>
            </div>

            {error && (
              <div className="rc-error-banner">
                <Icon name="error" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

                        <form onSubmit={handleSubmit} className="rc-form">
                                {/* Full Name & Email Kampus */}
                <div className="rc-form-grid-2">
                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor="name">Nama Lengkap</label>
                    <div className="rc-input-wrapper">
                      <Icon name="person" className="rc-input-icon" />
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="e.g. Farrel Arkan"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="rc-input"
                      />
                    </div>
                  </div>

                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor="email">
                      <span>Email Kampus Resmi</span>
                    </label>
                    <div className="rc-input-wrapper">
                      <Icon name="badge" className="rc-input-icon" />
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="nama@kampus.ac.id"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rc-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Fakultas & Program Studi */}
                <div className="rc-form-grid-2">
                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor="faculty">Fakultas / Sekolah</label>
                    <div className="rc-select-wrapper">
                      <select
                        id="faculty"
                        value={faculty}
                        onChange={(e) => {
                          const nextFaculty = e.target.value;
                          setFaculty(nextFaculty);
                          setMajor(FACULTY_PROGRAMS[nextFaculty].programs[0]?.value || '');
                        }}
                        className="rc-select"
                      >
                        {Object.entries(FACULTY_PROGRAMS).map(([code, details]) => (
                          <option key={code} value={code}>{details.label}</option>
                        ))}
                      </select>
                      <Icon name="expand_more" className="rc-select-arrow" />
                    </div>
                  </div>

                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor={isOtherFaculty ? 'major-other' : 'major'}>Program Studi</label>
                    {isOtherFaculty ? (
                      <input
                        id="major-other"
                        name="major"
                        type="text"
                        required
                        placeholder="Nama program studi"
                        value={otherMajor}
                        onChange={(e) => setOtherMajor(e.target.value)}
                        className="rc-input rc-input-plain"
                      />
                    ) : (
                      <div className="rc-select-wrapper">
                        <select
                          id="major"
                          name="major"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          className="rc-select"
                        >
                          {facultyPrograms.map((program) => (
                            <option key={program.value} value={program.value}>{program.label}</option>
                          ))}
                        </select>
                        <Icon name="expand_more" className="rc-select-arrow" />
                      </div>
                    )}
                  </div>
                </div>

                {isOtherFaculty && (
                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor="otherFaculty">Kampus / Fakultas</label>
                    <input
                      id="otherFaculty"
                      type="text"
                      required
                      placeholder="Nama kampus dan fakultas"
                      value={otherFaculty}
                      onChange={(e) => setOtherFaculty(e.target.value)}
                      className="rc-input rc-input-plain"
                    />
                  </div>
                )}

                {/* Account Type */}
                <div className="rc-form-field">
                  <label className="rc-label" htmlFor="role">Tipe Akun</label>
                  <div className="rc-select-wrapper">
                    <select
                      id="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="rc-select"
                    >
                      <option value="student">Mahasiswa</option>
                      <option value="organization">Organisasi / Lembaga Kampus</option>
                    </select>
                    <Icon name="expand_more" className="rc-select-arrow" />
                  </div>
                </div>

                {role === 'organization' && (
                  <div className="rc-form-field">
                    <label className="rc-label" htmlFor="organizationName">Nama Organisasi</label>
                    <div className="rc-input-wrapper">
                      <Icon name="groups" className="rc-input-icon" />
                      <input
                        id="organizationName"
                        type="text"
                        required
                        placeholder="e.g. HMIF ITB"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="rc-input"
                      />
                    </div>
                  </div>
                )}

                {/* Password with Eye & Strength Meter */}
                <div className="rc-form-field">
                  <div className="rc-label-row">
                    <label className="rc-label" htmlFor="password">Kata Sandi Baru</label>
                    <span className="rc-label-hint">Minimal 8 karakter</span>
                  </div>
                  <div className="rc-input-wrapper">
                    <Icon name="lock" className="rc-input-icon" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Kombinasi huruf, angka, &amp; simbol"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rc-input rc-password-input"
                    />
                    <button
                      type="button"
                      aria-label="Tampilkan atau sembunyikan sandi"
                      className="rc-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <Icon name={showPassword ? 'visibility_off' : 'visibility'} style={{ fontSize: '20px' }} />
                    </button>
                  </div>

                  {/* Password Strength Meter */}
                  <div className="rc-strength-wrap">
                    <div className="rc-strength-bars">
                      <div className={`rc-strength-bar ${strength >= 1 ? 'bar-active' : ''}`}></div>
                      <div className={`rc-strength-bar ${strength >= 2 ? 'bar-active' : ''}`}></div>
                      <div className={`rc-strength-bar ${strength >= 3 ? 'bar-active' : ''}`}></div>
                      <div className={`rc-strength-bar ${strength >= 4 ? 'bar-active' : ''}`}></div>
                    </div>
                    <div className="rc-strength-text">
                      <span>Kekuatan: {strength >= 3 ? 'Kuat & Aman' : strength >= 2 ? 'Sedang' : 'Lemah'}</span>
                      <span>Kombinasi huruf besar, angka, &amp; simbol</span>
                    </div>
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="rc-terms-row">
                  <input
                    type="checkbox"
                    id="termsCheck"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="rc-checkbox"
                  />
                  <label htmlFor="termsCheck" className="rc-terms-label">
                    Saya menyetujui Ketentuan Komunitas Akademik dan Kode Etik Kolaborasi Mahasiswa, serta bersedia menjaga integritas akademik dalam setiap proyek bersama.
                  </label>
                </div>

                                              <button
                  type="submit"
                  disabled={submitting}
                  className={`rc-submit-btn ${submitting ? 'rc-submit-submitting' : ''}`}
                >
                  {submitting ? (
                    <>
                      <Icon name="sync" className="rc-spin" aria-hidden="true" />
                      <span>Membuat Akun...</span>
                    </>
                  ) : (
                    <>
                      <span>Buat Akun SIMPUL</span>
                      <Icon name="arrow_forward" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <p className="rc-footer-prompt">
                Sudah punya akun?{' '}
                <Link to="/login" className="rc-login-link">
                  Masuk
                </Link>
              </p>
          </div>
        </div>
      </main>
    </div>
  );
}

const css = `
.register-custom-container {
  --rc-ease: var(--ease-out);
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
  .register-custom-container {
    padding: 20px 24px;
  }
}
.register-custom-container * { box-sizing: border-box; }
.register-custom-container .material-symbols-outlined { font-size: 18px; }

.rc-shell {
  width: 100%;
  max-width: 1200px;
  margin: auto;
}
.rc-card {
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
  .rc-card {
    grid-template-columns: 38% 62%;
  }
}

.rc-brand-panel {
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
.rc-brand-bg {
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
  .rc-brand-panel {
    height: auto;
    padding: 36px;
  }
}
.rc-panel-logo-wrap { display: inline-flex; width: fit-content; align-items: center; text-decoration: none; }
.rc-auth-logo { display: block; width: 40px; height: 40px; object-fit: contain; }
@media (min-width: 1024px) {
  .rc-auth-logo { width: 44px; height: 44px; }
}
.rc-auth-logo-light { filter: brightness(0) invert(1); }
.rc-panel-headline {
  margin: auto 0 0;
  max-width: 22ch;
  font-size: 20px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--on-primary);
}
@media (min-width: 1024px) {
  .rc-panel-headline {
    max-width: 18ch;
    font-size: clamp(28px, 2.6vw, 36px);
    line-height: 1.08;
    letter-spacing: -0.03em;
  }
}
.rc-panel-proof { margin-top: 12px; display: flex; align-items: center; gap: 10px; }
@media (min-width: 1024px) {
  .rc-panel-proof { margin-top: 28px; gap: 12px; }
}
.rc-proof-avatars { display: flex; }
.rc-proof-avatar {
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
  .rc-proof-avatar { width: 30px; height: 30px; font-size: 11px; }
}
.rc-proof-avatar:first-child { margin-left: 0; }
.rc-proof-text { font-size: 12px; color: color-mix(in srgb, var(--on-primary) 88%, transparent); }

.rc-form-panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  min-width: 0;
}
@media (min-width: 1024px) {
  .rc-form-panel {
    gap: 14px;
    padding: 24px 36px;
  }
}
.rc-form-topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.rc-back-button {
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
  transition: color 180ms var(--rc-ease), background-color 180ms var(--rc-ease);
}
.rc-back-button:hover { color: var(--primary); background-color: var(--primary-soft); }
.rc-back-button:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.rc-mobile-logo { display: none; }

.rc-form-header { display: flex; flex-direction: column; gap: 4px; }
.rc-card-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}
.rc-card-desc { margin: 0; font-size: 13px; color: var(--muted); line-height: 20px; }

.rc-error-banner {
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

.rc-form { display: flex; flex-direction: column; gap: 11px; }
.rc-form-grid-2 { display: grid; grid-template-columns: 1fr; gap: 11px; }
@media (min-width: 600px) { .rc-form-grid-2 { grid-template-columns: 1fr 1fr; } }
.rc-form-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.rc-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rc-label-hint { font-size: 11px; color: var(--text-muted); font-weight: 400; }
.rc-label-row { display: flex; justify-content: space-between; align-items: center; }
.rc-input-wrapper { position: relative; display: flex; align-items: center; }
.rc-input-icon { position: absolute; left: 14px; color: var(--text-muted); pointer-events: none; }
.rc-input, .rc-select {
  width: 100%;
  height: 40px;
  border-radius: var(--radius-default);
  background-color: var(--surface-container-low);
  border: 1px solid var(--border-light);
  color: var(--text);
  font-size: 14px;
  font-family: inherit;
  transition: background-color 180ms var(--rc-ease), border-color 180ms var(--rc-ease);
}
.rc-input { padding: 0 14px 0 40px; }
.rc-input-plain { padding-left: 14px; }
.rc-password-input { padding-right: 46px; }
.rc-select { padding: 0 34px 0 14px; appearance: none; cursor: pointer; }
.rc-input:hover, .rc-select:hover { border-color: var(--border); }
.rc-input:focus, .rc-select:focus {
  outline: none;
  background-color: var(--surface);
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}
.rc-select-wrapper { position: relative; display: flex; align-items: center; }
.rc-select-arrow { position: absolute; right: 10px; color: var(--text-muted); pointer-events: none; }

.rc-eye-btn {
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
  transition: color 180ms var(--rc-ease), background-color 180ms var(--rc-ease);
}
.rc-eye-btn:hover { color: var(--text); background-color: var(--surface-container); }

.rc-strength-wrap { display: flex; flex-direction: column; gap: 3px; margin-top: 2px; }
.rc-strength-bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; height: 4px; }
.rc-strength-bar {
  background-color: var(--surface-container-high);
  border-radius: var(--radius-full);
  transition: background-color 180ms var(--rc-ease);
}
.bar-active { background-color: var(--secondary); }
.rc-strength-text {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--muted);
}

.rc-terms-row { display: flex; align-items: flex-start; gap: 8px; margin-top: 2px; }
.rc-checkbox {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: var(--primary);
  cursor: pointer;
  flex-shrink: 0;
}
.rc-terms-label { font-size: 12px; color: var(--muted); line-height: 1.45; cursor: pointer; }

.rc-submit-btn {
  width: 100%;
  margin-top: 2px;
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
  transition: background-color 180ms var(--rc-ease), opacity 180ms var(--rc-ease);
}
.rc-submit-btn:hover { background-color: var(--primary-hover); }
.rc-submit-btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.rc-submit-submitting { opacity: 0.8; }
.rc-spin { animation: rc-spin-anim 1s linear infinite; }
@keyframes rc-spin-anim {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rc-footer-prompt { margin: 0; text-align: center; font-size: 13px; color: var(--muted); }
.rc-login-link {
  font-weight: 600;
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.rc-login-link:hover { color: var(--primary-hover); }
`;
