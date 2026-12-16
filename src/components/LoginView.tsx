import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Eye, EyeOff, RefreshCw, School, ShieldCheck, Upload } from 'lucide-react';
import { generateCaptchaCode, sha256Hex } from '../utils/logisticLogic';
import type { ToastType } from '../types/logistic';

interface LoginViewProps {
  logoSekolah: string;
  onUpdateLogoSekolah: (base64: string) => void;
  onLoginSuccess: (username: string) => void;
  onToast: (message: string, type: ToastType) => void;
}

const TARGET_PASS_HASH =
  'f300c32fee6ef47a4bafef62b41a4e222da46b9bfacbeb912362742dd9a61007';

export function LoginView({
  logoSekolah,
  onUpdateLogoSekolah,
  onLoginSuccess,
  onToast,
}: LoginViewProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode(6));
  const [captchaInput, setCaptchaInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode(6));
    setCaptchaInput('');
    setErrorMessage('');
  };

  const handleLogoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 200;
        const scale = maxW / img.width;
        canvas.width = maxW;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          onUpdateLogoSekolah(canvas.toDataURL('image/png'));
          onToast('Logo sekolah berhasil diperbarui.', 'success');
        }
      };
      img.src = String(evt.target?.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password) {
      setErrorMessage('Mohon isi username dan kata sandi.');
      onToast('Mohon isi username dan kata sandi.', 'warning');
      return;
    }

    if (captchaInput.trim() !== captchaCode) {
      setErrorMessage('Kode keamanan (captcha) tidak sesuai.');
      onToast('Kode keamanan salah.', 'error');
      refreshCaptcha();
      return;
    }

    setIsSubmitting(true);
    try {
      const hashed = await sha256Hex(password);
      if (username.trim() === 'admin' && hashed === TARGET_PASS_HASH) {
        onToast('Login berhasil. Selamat datang di SIAP SDN 1 Cempaka.', 'success');
        onLoginSuccess(username.trim());
      } else {
        setErrorMessage('Username atau kata sandi salah. Silakan periksa kembali.');
        onToast('Kredensial salah. Silakan coba lagi.', 'error');
        refreshCaptcha();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = () => {
    onToast('Masuk menggunakan akses demo pengelola barang.', 'info');
    onLoginSuccess('admin');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative group mb-4">
              {logoSekolah ? (
                <img
                  src={logoSekolah}
                  alt="Logo SDN 1 Cempaka"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 object-contain rounded-xl border border-slate-100 p-1 bg-white"
                />
              ) : (
                <div className="h-20 w-20 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <School className="w-10 h-10" />
                </div>
              )}
              <label
                htmlFor="loginLogoUpload"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Ganti Logo</span>
                <input
                  id="loginLogoUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFile}
                  className="sr-only"
                />
              </label>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              SIAP SDN 1 Cempaka
            </h1>
            <p className="text-sm text-slate-500 mt-1 text-balance">
              Sistem Informasi Aplikasi Persediaan
            </p>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Tahun Anggaran 2026
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="loginUsername"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Username
              </label>
              <input
                id="loginUsername"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="loginPassword"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="loginPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 pr-11 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="loginCaptcha"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kode Keamanan (Captcha)
              </label>
              <div className="flex items-center gap-2 mb-2">
                <div
                  aria-label="Kode Captcha"
                  className="flex-1 py-2.5 px-4 bg-slate-100 border border-slate-200 rounded-xl text-center font-mono-num text-lg font-bold tracking-[0.25em] text-blue-700 select-none"
                >
                  {captchaCode}
                </div>
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  aria-label="Muat ulang captcha"
                  className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Muat Ulang</span>
                </button>
              </div>
              <input
                id="loginCaptcha"
                type="text"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="Ketik kode di atas"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {errorMessage && (
              <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMessage}
              </p>
            )}

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
              >
                {isSubmitting ? 'Memproses...' : 'Masuk Sistem'}
              </button>
              <button
                type="button"
                onClick={handleDemoAccess}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Masuk Cepat (Mode Demo)</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <footer className="text-center py-4 text-xs text-slate-500">
        &copy; 2026 SDN 1 Cempaka · Kecamatan Warunggunung · Kabupaten Lebak
      </footer>
    </div>
  );
}
