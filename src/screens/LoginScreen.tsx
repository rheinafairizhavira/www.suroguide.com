import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

interface LoginScreenProps {
  defaultEmail?: string;
  defaultName?: string;
  onBack?: () => void;
  onSuccess: (payload: { name: string; email: string; method: 'email' | 'google' }) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  defaultEmail = 'nabila.mahasiswa@email.id',
  defaultName = 'Nabila Azzahra',
  onBack,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('surabaya2026');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register' && name.trim().length < 2) {
      setError('Masukkan nama lengkap minimal 2 karakter.');
      return;
    }
    if (!email.includes('@')) {
      setError('Format email belum sesuai.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Kata sandi minimal 4 karakter.');
      return;
    }

    onSuccess({
      name: mode === 'register' ? name.trim() : name.trim() || 'Traveler Surabaya',
      email: email.trim(),
      method: 'email',
    });
  };

  return (
    <div className="h-full flex flex-col sg-scroll px-5 pt-4 pb-8 pb-safe sg-screen-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="w-11 h-11 rounded-2xl flex items-center justify-center border bg-white"
            style={{ borderColor: 'var(--sg-border)' }}
          >
            <ArrowLeft className="w-5 h-5" style={{ color: 'var(--sg-ink)' }} />
          </button>
        ) : (
          <div className="w-11 h-11" />
        )}
        <div className="flex items-center gap-2">
          <BrandMark size={28} />
          <span className="font-display text-[15px] font-bold" style={{ color: 'var(--sg-ink)' }}>
            SuroGuide
          </span>
        </div>
        <div className="w-11" />
      </div>

      <div className="mb-6">
        <h1
          className="font-display text-[25px] font-extrabold leading-tight tracking-tight"
          style={{ color: 'var(--sg-ink)' }}
        >
          {mode === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}
        </h1>
        <p className="mt-1.5 text-[13.5px]" style={{ color: 'var(--sg-ink-secondary)' }}>
          {mode === 'login'
            ? 'Masuk untuk melanjutkan rencana jalan-jalanmu di Surabaya.'
            : 'Daftar singkat untuk menyimpan itinerary dan voucher UMKM.'}
        </p>
      </div>

      {/* Mode Switch */}
      <div
        className="grid grid-cols-2 gap-1 p-1 rounded-2xl mb-5"
        style={{ backgroundColor: 'var(--sg-surface-muted)' }}
      >
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className="min-h-[42px] rounded-xl text-[13px] font-semibold transition-all"
          style={{
            backgroundColor: mode === 'login' ? '#FFFFFF' : 'transparent',
            color: mode === 'login' ? 'var(--sg-ink)' : 'var(--sg-ink-muted)',
            boxShadow: mode === 'login' ? 'var(--sg-shadow-card)' : 'none',
          }}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className="min-h-[42px] rounded-xl text-[13px] font-semibold transition-all"
          style={{
            backgroundColor: mode === 'register' ? '#FFFFFF' : 'transparent',
            color: mode === 'register' ? 'var(--sg-ink)' : 'var(--sg-ink-muted)',
            boxShadow: mode === 'register' ? 'var(--sg-shadow-card)' : 'none',
          }}
        >
          Daftar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' ? (
          <div>
            <label
              htmlFor="sg-name"
              className="block text-[12.5px] font-semibold mb-1.5"
              style={{ color: 'var(--sg-ink-secondary)' }}
            >
              Nama Lengkap
            </label>
            <div className="relative">
              <UserRound
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--sg-ink-muted)' }}
              />
              <input
                id="sg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Nabila Azzahra"
                className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl border bg-white text-[14px]"
                style={{
                  borderColor: 'var(--sg-border-strong)',
                  color: 'var(--sg-ink)',
                }}
              />
            </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="sg-email"
            className="block text-[12.5px] font-semibold mb-1.5"
            style={{ color: 'var(--sg-ink-secondary)' }}
          >
            Email
          </label>
          <div className="relative">
            <Mail
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--sg-ink-muted)' }}
            />
            <input
              id="sg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl border bg-white text-[14px]"
              style={{
                borderColor: 'var(--sg-border-strong)',
                color: 'var(--sg-ink)',
              }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sg-password"
            className="block text-[12.5px] font-semibold mb-1.5"
            style={{ color: 'var(--sg-ink-secondary)' }}
          >
            Kata Sandi
          </label>
          <div className="relative">
            <Lock
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--sg-ink-muted)' }}
            />
            <input
              id="sg-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full min-h-[48px] pl-10 pr-11 rounded-2xl border bg-white text-[14px]"
              style={{
                borderColor: 'var(--sg-border-strong)',
                color: 'var(--sg-ink)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPass((prev) => !prev)}
              aria-label={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ color: 'var(--sg-ink-muted)' }}
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="text-[12.5px] font-medium px-3.5 py-2.5 rounded-xl"
            style={{
              backgroundColor: 'var(--sg-danger-soft)',
              color: 'var(--sg-danger)',
            }}
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="w-full min-h-[50px] rounded-2xl text-[14.5px] font-bold transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--sg-primary)',
            color: 'var(--sg-primary-ink)',
          }}
        >
          {mode === 'login' ? 'Masuk' : 'Daftar & Lanjutkan'}
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1" style={{ backgroundColor: 'var(--sg-border-strong)' }} />
        <span className="text-[12px] font-medium" style={{ color: 'var(--sg-ink-muted)' }}>
          atau
        </span>
        <span className="h-px flex-1" style={{ backgroundColor: 'var(--sg-border-strong)' }} />
      </div>

      {/* Google Simulated Sign-in */}
      <button
        type="button"
        onClick={() =>
          onSuccess({
            name: name.trim() || 'Nabila Azzahra',
            email: email.trim() || 'nabila.mahasiswa@gmail.com',
            method: 'google',
          })
        }
        className="w-full min-h-[48px] rounded-2xl border bg-white text-[14px] font-semibold flex items-center justify-center gap-2.5 transition-colors hover:bg-slate-50 active:scale-[0.98]"
        style={{
          borderColor: 'var(--sg-border-strong)',
          color: 'var(--sg-ink)',
        }}
      >
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>Masuk dengan Google</span>
      </button>

      <p
        className="mt-6 text-center text-[11.5px] leading-relaxed"
        style={{ color: 'var(--sg-ink-muted)' }}
      >
        Mode prototipe UAT — tidak memerlukan kata sandi asli. Semua perubahan tersimpan di perangkat ini.
      </p>
    </div>
  );
};
