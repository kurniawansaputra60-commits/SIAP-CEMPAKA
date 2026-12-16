import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Barcode,
  Boxes,
  Building2,
  ClipboardList,
  Cloud,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  X,
} from 'lucide-react';
import { BarcodeGeneratorView } from './components/BarcodeGeneratorView';
import { DashboardView } from './components/DashboardView';
import { FormalDocsView } from './components/FormalDocsView';
import { KatalogProfilCloudView } from './components/KatalogProfilCloudView';
import { LaporanView } from './components/LaporanView';
import { LoginView } from './components/LoginView';
import { StatistikView } from './components/StatistikView';
import { ToastContainer } from './components/ToastContainer';
import { TransactionsView } from './components/TransactionsView';
import type {
  BarcodeLabelItem,
  KodeBarangItem,
  NavView,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
  SchoolProfile,
  ToastMessage,
  ToastType,
} from './types/logistic';
import { hasSeedTransactions, stripSeedTransactions } from './utils/seedData';
import { loadInitialState, safeWriteJson, STORAGE_KEYS } from './utils/storage';

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  section: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', section: 'Ringkasan', Icon: LayoutDashboard },
  { id: 'statistik', label: 'Statistik', section: 'Ringkasan', Icon: BarChart3 },
  { id: 'laporan', label: 'Laporan', section: 'Ringkasan', Icon: ClipboardList },
  { id: 'penerimaan', label: 'Penerimaan', section: 'Operasional', Icon: ArrowDownLeft },
  { id: 'pengeluaran', label: 'Pengeluaran', section: 'Operasional', Icon: ArrowUpRight },
  { id: 'stok', label: 'Stok Barang', section: 'Operasional', Icon: Boxes },
  { id: 'dokumen', label: 'Dokumen Resmi', section: 'Administrasi', Icon: FileText },
  { id: 'barcode', label: 'Label Barcode', section: 'Administrasi', Icon: Barcode },
  { id: 'katalog', label: 'Katalog Barang', section: 'Pengaturan', Icon: FileSpreadsheet },
  { id: 'profil', label: 'Profil & Instansi', section: 'Pengaturan', Icon: Building2 },
  { id: 'cloud', label: 'Sinkronisasi Cloud', section: 'Pengaturan', Icon: Cloud },
];

export default function App() {
  const [initial] = useState(() => loadInitialState());

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        localStorage.setItem(STORAGE_KEYS.LOGGED_IN, 'true');
        return true;
      }
      return localStorage.getItem(STORAGE_KEYS.LOGGED_IN) === 'true';
    }
    return false;
  });

  const [username, setUsername] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.USERNAME) || 'admin',
  );
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dataP, setDataPState] = useState<PenerimaanItem[]>(initial.dataP);
  const [dataK, setDataKState] = useState<PengeluaranItem[]>(initial.dataK);
  const [dataKode, setDataKodeState] = useState<KodeBarangItem[]>(initial.dataKode);
  const [daftarPemohon, setDaftarPemohonState] = useState<PemohonItem[]>(
    initial.daftarPemohon,
  );
  const [profile, setProfileState] = useState<SchoolProfile>(initial.profile);
  const [barcodes, setBarcodesState] = useState<BarcodeLabelItem[]>(initial.barcodes);
  const [logoDinas, setLogoDinasState] = useState<string>(initial.logoDinas);
  const [logoSekolah, setLogoSekolahState] = useState<string>(initial.logoSekolah);
  const [cloudUrl, setCloudUrlState] = useState<string>(initial.cloudUrl);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setDataP = (next: PenerimaanItem[]) => {
    setDataPState(next);
    safeWriteJson(STORAGE_KEYS.DATA_P, next);
  };

  const setDataK = (next: PengeluaranItem[]) => {
    setDataKState(next);
    safeWriteJson(STORAGE_KEYS.DATA_K, next);
  };

  const setDataKode = (next: KodeBarangItem[]) => {
    setDataKodeState(next);
    safeWriteJson(STORAGE_KEYS.DATA_KODE, next);
  };

  const setDaftarPemohon = (next: PemohonItem[]) => {
    setDaftarPemohonState(next);
    safeWriteJson(STORAGE_KEYS.PEMOHON, next);
  };

  const setProfile = (next: SchoolProfile) => {
    setProfileState(next);
    safeWriteJson(STORAGE_KEYS.PROFILE, next);
  };

  const setBarcodes = (next: BarcodeLabelItem[]) => {
    setBarcodesState(next);
    safeWriteJson(STORAGE_KEYS.BARCODES, next);
  };

  const setLogoDinas = (base64: string) => {
    setLogoDinasState(base64);
    localStorage.setItem(STORAGE_KEYS.LOGO_DINAS, base64);
  };

  const setLogoSekolah = (base64: string) => {
    setLogoSekolahState(base64);
    localStorage.setItem(STORAGE_KEYS.LOGO_SEKOLAH, base64);
  };

  const setCloudUrl = (url: string) => {
    setCloudUrlState(url);
    localStorage.setItem(STORAGE_KEYS.CLOUD_URL, url);
  };

  const handleLoginSuccess = (user: string) => {
    localStorage.setItem(STORAGE_KEYS.LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.USERNAME, user);
    setUsername(user);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.LOGGED_IN);
    setIsLoggedIn(false);
    setMobileMenuOpen(false);
    showToast('Anda telah keluar dari sistem.', 'info');
  };

  const handleNavigate = (view: NavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const hasSeedData = hasSeedTransactions(dataP, dataK);

  const handleStripSeedData = () => {
    const { cleanP, cleanK } = stripSeedTransactions(dataP, dataK);
    setDataP(cleanP);
    setDataK(cleanK);
    showToast('Data contoh berhasil dihapus tanpa mengubah data milik Anda.', 'success');
  };

  useEffect(() => {
    if (isLoggedIn) {
      document.body.dataset.state = 'authenticated';
    } else {
      document.body.dataset.state = 'login';
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LoginView
          logoSekolah={logoSekolah}
          onUpdateLogoSekolah={setLogoSekolah}
          onLoginSuccess={handleLoginSuccess}
          onToast={showToast}
        />
      </>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeView) || NAV_ITEMS[0];
  const sections = ['Ringkasan', 'Operasional', 'Administrasi', 'Pengaturan'];

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-base font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
            SIAP Logistik
          </p>
          <p className="text-xs text-slate-500 mt-0.5">SDN 1 Cempaka</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Tutup menu navigasi"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((sectionName) => {
          const group = NAV_ITEMS.filter((i) => i.section === sectionName);
          return (
            <div key={sectionName}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400">
                {sectionName}
              </p>
              <div className="space-y-0.5">
                {group.map((item) => {
                  const Icon = item.Icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate">{username}</p>
          <p className="text-[11px] text-slate-500">TA {profile.tahunAnggaran || '2026'}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 no-print">
        <div className="sticky top-0 h-screen">{renderSidebarNav()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-50">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-400 font-medium hidden sm:inline">
                SIAP Logistik
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-bold text-slate-900 truncate">{currentNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeView === 'dokumen' || activeView === 'barcode' || activeView === 'laporan') {
                  window.print();
                } else {
                  handleNavigate('dokumen');
                }
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>
                {activeView === 'dokumen' || activeView === 'barcode' || activeView === 'laporan'
                  ? 'Cetak'
                  : 'Cetak Dokumen'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto print-shell">
          {activeView === 'dashboard' && (
            <DashboardView
              dataP={dataP}
              dataK={dataK}
              dataKode={dataKode}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'statistik' && (
            <StatistikView dataP={dataP} dataK={dataK} dataKode={dataKode} />
          )}

          {activeView === 'laporan' && (
            <LaporanView
              dataP={dataP}
              dataK={dataK}
              dataKode={dataKode}
              onNavigate={handleNavigate}
              onToast={showToast}
            />
          )}

          {(activeView === 'penerimaan' ||
            activeView === 'pengeluaran' ||
            activeView === 'stok') && (
            <TransactionsView
              mode={activeView}
              dataP={dataP}
              dataK={dataK}
              dataKode={dataKode}
              hasSeedData={hasSeedData}
              onStripSeedData={handleStripSeedData}
              onSetDataP={setDataP}
              onSetDataK={setDataK}
              onToast={showToast}
            />
          )}

          {activeView === 'dokumen' && (
            <FormalDocsView
              dataP={dataP}
              dataK={dataK}
              dataKode={dataKode}
              daftarPemohon={daftarPemohon}
              profile={profile}
              logoDinas={logoDinas}
              logoSekolah={logoSekolah}
              hasSeedData={hasSeedData}
              onStripSeedData={handleStripSeedData}
            />
          )}

          {activeView === 'barcode' && (
            <BarcodeGeneratorView
              dataKode={dataKode}
              barcodes={barcodes}
              onSetBarcodes={setBarcodes}
              onToast={showToast}
            />
          )}

          {(activeView === 'katalog' ||
            activeView === 'profil' ||
            activeView === 'cloud') && (
            <KatalogProfilCloudView
              mode={activeView}
              dataP={dataP}
              dataK={dataK}
              dataKode={dataKode}
              daftarPemohon={daftarPemohon}
              profile={profile}
              barcodes={barcodes}
              logoDinas={logoDinas}
              logoSekolah={logoSekolah}
              cloudUrl={cloudUrl}
              hasSeedData={hasSeedData}
              onStripSeedData={handleStripSeedData}
              onSetDataP={setDataP}
              onSetDataK={setDataK}
              onSetDataKode={setDataKode}
              onSetDaftarPemohon={setDaftarPemohon}
              onSetProfile={setProfile}
              onSetBarcodes={setBarcodes}
              onSetLogoDinas={setLogoDinas}
              onSetLogoSekolah={setLogoSekolah}
              onSetCloudUrl={setCloudUrl}
              onToast={showToast}
            />
          )}
        </main>

        <footer className="px-6 py-4 border-t border-slate-200 text-center text-xs text-slate-400 no-print">
          &copy; 2026 SDN 1 Cempaka · Sistem Informasi Aplikasi Persediaan
        </footer>
      </div>
    </div>
  );
}
