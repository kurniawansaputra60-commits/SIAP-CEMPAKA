import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CloudDownload,
  CloudUpload,
  Copy,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import type {
  BarcodeLabelItem,
  KodeBarangItem,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
  SchoolProfile,
  ToastType,
} from '../types/logistic';
import {
  cariKodeBarang,
  formatDateIndo,
  generateDocNumber,
  getStokSisa,
  parseIndoOrIsoDate,
  parseKatalogRows,
  parsePemohonRows,
  parsePenerimaanRows,
  parsePengeluaranRows,
} from '../utils/logisticLogic';
import {
  GAS_SCRIPT_TEMPLATE,
  SEED_BARCODES,
  SEED_KODE_BARANG,
  SEED_PEMOHON,
  SEED_PENERIMAAN,
  SEED_PENGELUARAN,
  SEED_PROFILE,
} from '../utils/seedData';

interface KatalogProfilCloudViewProps {
  mode: 'katalog' | 'profil' | 'cloud';
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  daftarPemohon: PemohonItem[];
  profile: SchoolProfile;
  barcodes: BarcodeLabelItem[];
  logoDinas: string;
  logoSekolah: string;
  cloudUrl: string;
  hasSeedData?: boolean;
  onStripSeedData?: () => void;
  onSetDataP: (next: PenerimaanItem[]) => void;
  onSetDataK: (next: PengeluaranItem[]) => void;
  onSetDataKode: (next: KodeBarangItem[]) => void;
  onSetDaftarPemohon: (next: PemohonItem[]) => void;
  onSetProfile: (next: SchoolProfile) => void;
  onSetBarcodes: (next: BarcodeLabelItem[]) => void;
  onSetLogoDinas: (base64: string) => void;
  onSetLogoSekolah: (base64: string) => void;
  onSetCloudUrl: (url: string) => void;
  onToast: (message: string, type: ToastType) => void;
}

export function KatalogProfilCloudView({
  mode,
  dataP,
  dataK,
  dataKode,
  daftarPemohon,
  profile,
  barcodes,
  logoDinas,
  logoSekolah,
  cloudUrl,
  hasSeedData = false,
  onStripSeedData,
  onSetDataP,
  onSetDataK,
  onSetDataKode,
  onSetDaftarPemohon,
  onSetProfile,
  onSetBarcodes,
  onSetLogoDinas,
  onSetLogoSekolah,
  onSetCloudUrl,
  onToast,
}: KatalogProfilCloudViewProps) {
  // Katalog state
  const [kbSearch, setKbSearch] = useState('');
  const [newKode, setNewKode] = useState('');
  const [newNama, setNewNama] = useState('');
  const [newSatuan, setNewSatuan] = useState('Buah');
  const [newKet, setNewKet] = useState('');
  const [confirmClearTarget, setConfirmClearTarget] = useState<'katalog' | 'all' | null>(null);

  // Profil state
  const [formProfile, setFormProfile] = useState<SchoolProfile>(profile);
  const [newPemohonNama, setNewPemohonNama] = useState('');
  const [newPemohonNip, setNewPemohonNip] = useState('');

  // Cloud state
  const [urlInput, setUrlInput] = useState(cloudUrl);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedGas, setCopiedGas] = useState(false);

  const renderConfirmClearModal = () =>
    confirmClearTarget ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kpc-clear-dialog-title"
        className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 id="kpc-clear-dialog-title" className="text-sm font-bold text-slate-900">
                {confirmClearTarget === 'katalog'
                  ? 'Kosongkan Katalog Barang?'
                  : 'Kosongkan Semua Data Transaksi?'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {confirmClearTarget === 'katalog'
                  ? 'Seluruh daftar kode barang pada katalog akan dihapus.'
                  : 'Data Penerimaan, Pengeluaran, dan Barcode akan dikosongkan. Profil sekolah tetap dipertahankan.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setConfirmClearTarget(null)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmClearTarget === 'katalog') {
                  onSetDataKode([]);
                  onToast('Katalog barang berhasil dikosongkan.', 'info');
                } else {
                  onSetDataP([]);
                  onSetDataK([]);
                  onSetBarcodes([]);
                  onToast('Data penerimaan, pengeluaran, dan label barcode dikosongkan.', 'info');
                }
                setConfirmClearTarget(null);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
            >
              Ya, Kosongkan
            </button>
          </div>
        </div>
      </div>
    ) : null;

  // Katalog handlers
  const handleExcelKatalog = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(new Uint8Array(evt.target?.result as ArrayBuffer), {
          type: 'array',
        });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
        const cleanKB = parseKatalogRows(rows);
        if (cleanKB.length > 0) {
          onSetDataKode(cleanKB);
          onToast(`Berhasil mengimpor ${cleanKB.length} data katalog barang.`, 'success');
        } else {
          onToast('Tidak ada data katalog valid pada file Excel.', 'warning');
        }
      } catch (err) {
        onToast(
          `Error membaca file Excel: ${err instanceof Error ? err.message : 'Error'}`,
          'error',
        );
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleAddKatalogManual = (e: FormEvent) => {
    e.preventDefault();
    if (!newKode.trim() || !newNama.trim()) {
      onToast('Kode Barang dan Nama Barang wajib diisi.', 'warning');
      return;
    }
    const next: KodeBarangItem = {
      no: dataKode.length + 1,
      kodeBarang: newKode.trim(),
      namaBarang: newNama.trim(),
      satuan: newSatuan.trim() || '-',
      ket: newKet.trim() || '-',
    };
    onSetDataKode([...dataKode, next]);
    setNewKode('');
    setNewNama('');
    setNewKet('');
    onToast('Item katalog barang ditambahkan.', 'success');
  };

  // Profil handlers
  const handleLogoUpload = (
    e: ChangeEvent<HTMLInputElement>,
    target: 'dinas' | 'sekolah',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 140;
        const scale = maxW / img.width;
        canvas.width = maxW;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL('image/png');
          if (target === 'dinas') {
            onSetLogoDinas(base64);
            onToast('Logo Dinas berhasil diperbarui.', 'success');
          } else {
            onSetLogoSekolah(base64);
            onToast('Logo Sekolah berhasil diperbarui.', 'success');
          }
        }
      };
      img.src = String(evt.target?.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onSetProfile(formProfile);
    onToast('Data pejabat dan profil instansi berhasil disimpan.', 'success');
  };

  const handleAddPemohon = (e: FormEvent) => {
    e.preventDefault();
    if (!newPemohonNama.trim()) {
      onToast('Nama pemohon tidak boleh kosong.', 'warning');
      return;
    }
    const nextId =
      daftarPemohon.length > 0
        ? Math.max(...daftarPemohon.map((p) => Number(p.id) || 0)) + 1
        : 1;
    onSetDaftarPemohon([
      ...daftarPemohon,
      { id: nextId, nama: newPemohonNama.trim(), nip: newPemohonNip.trim() },
    ]);
    setNewPemohonNama('');
    setNewPemohonNip('');
    onToast('Pemohon ditambahkan ke daftar.', 'success');
  };

  const handleExcelPemohon = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(new Uint8Array(evt.target?.result as ArrayBuffer), {
          type: 'array',
        });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
        const parsed = parsePemohonRows(rows, daftarPemohon);
        if (parsed.length > 0) {
          onSetDaftarPemohon([...daftarPemohon, ...parsed]);
          onToast(`${parsed.length} pemohon berhasil diimpor.`, 'success');
        } else {
          onToast('Tidak ada data pemohon valid pada file Excel.', 'warning');
        }
      } catch (err) {
        onToast(
          `Gagal membaca Excel pemohon: ${err instanceof Error ? err.message : 'Error'}`,
          'error',
        );
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // Cloud handlers
  const handleSaveCloudUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed.startsWith('https://script.google.com')) {
      onToast('URL Apps Script harus diawali https://script.google.com', 'error');
      return;
    }
    onSetCloudUrl(trimmed);
    onToast('URL Cloud Apps Script berhasil disimpan.', 'success');
  };

  const handlePullFromCloud = async () => {
    const targetUrl = urlInput.trim() || cloudUrl;
    if (!targetUrl) {
      onToast('Masukkan URL Cloud Apps Script terlebih dahulu.', 'warning');
      return;
    }
    setIsSyncing(true);
    try {
      const response = await fetch(`${targetUrl}?action=get`);
      const result = await response.json();
      if (result.status === 'success' && result.data) {
        const d = result.data;
        if (Array.isArray(d.p)) {
          onSetDataP(
            d.p.map((item: PenerimaanItem) => ({
              ...item,
              tanggalRaw: formatDateIndo(item.tanggalRaw || item.tanggal),
              tanggal: formatDateIndo(item.tanggal || item.tanggalRaw),
            })),
          );
        }
        if (Array.isArray(d.k)) {
          onSetDataK(
            d.k.map((item: PengeluaranItem) => ({
              ...item,
              tanggalRaw: formatDateIndo(item.tanggalRaw || item.tanggal),
              tanggal: formatDateIndo(item.tanggal || item.tanggalRaw),
            })),
          );
        }
        if (Array.isArray(d.kode)) onSetDataKode(d.kode);
        if (Array.isArray(d.pemohon) && d.pemohon.length > 0) {
          onSetDaftarPemohon(
            d.pemohon.map((p: PemohonItem) => ({ ...p, id: Number(p.id) || 0 })),
          );
        }
        if (Array.isArray(d.barcodes)) onSetBarcodes(d.barcodes);
        if (d.profil) {
          if (d.profil.logo_dinas) onSetLogoDinas(d.profil.logo_dinas);
          if (d.profil.logo_sekolah) onSetLogoSekolah(d.profil.logo_sekolah);
          const cleanProfile = { ...d.profil };
          delete cleanProfile.logo_dinas;
          delete cleanProfile.logo_sekolah;
          onSetProfile({ ...profile, ...cleanProfile });
        }
        onToast('Data berhasil ditarik dari Cloud Spreadsheet!', 'success');
      } else {
        onToast(`Gagal menarik data: ${result.message || 'Unknown error'}`, 'error');
      }
    } catch (err) {
      onToast(
        `Gagal menghubungi Cloud: ${err instanceof Error ? err.message : 'Network error'}`,
        'error',
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePushToCloud = async () => {
    const targetUrl = urlInput.trim() || cloudUrl;
    if (!targetUrl) {
      onToast('Masukkan URL Cloud Apps Script terlebih dahulu.', 'warning');
      return;
    }
    setIsSyncing(true);
    try {
      const npbList: unknown[] = [];
      const spbList: unknown[] = [];
      const sppbList: unknown[] = [];

      dataK.forEach((item, idx) => {
        const kb = cariKodeBarang(item.namaBarang, dataKode);
        const matchP = dataP.find((p) => p.namaBarang === item.namaBarang);
        const sisa = getStokSisa(item.namaBarang, dataP, dataK);
        const tgl = parseIndoOrIsoDate(item.tanggalRaw || item.tanggal) || new Date();

        npbList.push({
          noBukti: item.no,
          noDokumen: generateDocNumber('npb', tgl, item.no),
          no: idx + 1,
          nama: item.namaBarang,
          vol: item.vol,
          sat: item.satuan,
          ket: item.ket,
          info: matchP ? matchP.ket : '',
        });
        spbList.push({
          noBukti: item.no,
          noDokumen: generateDocNumber('spb', tgl, item.no),
          no: idx + 1,
          kode: kb,
          nama: item.namaBarang,
          nusp: item.nusp || '-',
          volM: item.vol,
          satM: item.satuan,
          sisa,
          satS: item.satuan,
          volS: item.vol,
          ket: item.ket,
          info: matchP ? matchP.ket : '',
        });
        sppbList.push({
          noBukti: item.no,
          noDokumen: generateDocNumber('sppb', tgl, item.no),
          no: idx + 1,
          kode: kb,
          nama: item.namaBarang,
          spek: item.namaBarang,
          vol: item.vol,
          sat: item.satuan,
          ket: item.ket,
        });
      });

      const payload = {
        action: 'backup',
        data: {
          p: dataP,
          k: dataK,
          kode: dataKode,
          pemohon: daftarPemohon,
          barcodes,
          profil: {
            ...profile,
            logo_dinas: logoDinas,
            logo_sekolah: logoSekolah,
            last_sync_time: new Date().toISOString(),
          },
          npb: npbList,
          spb: spbList,
          sppb: sppbList,
        },
      };

      await fetch(targetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });
      onToast('Data berhasil dikirim ke Cloud Spreadsheet!', 'success');
    } catch (err) {
      onToast(
        `Gagal mengirim data ke Cloud: ${err instanceof Error ? err.message : 'Error'}`,
        'error',
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBulkWorkbookImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(new Uint8Array(evt.target?.result as ArrayBuffer), {
          type: 'array',
        });
        let importedP: PenerimaanItem[] = [];
        let importedK: PengeluaranItem[] = [];
        let importedKB: KodeBarangItem[] = [];

        wb.SheetNames.forEach((sheetName) => {
          const sheet = wb.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
          if (rows.length === 0) return;

          const sUpper = sheetName.toUpperCase();
          let type = '';
          if (sUpper.includes('TERIMA') || sUpper.includes('MASUK')) type = 'P';
          else if (sUpper.includes('KELUAR')) type = 'K';
          else if (sUpper.includes('KODE') || sUpper.includes('MASTER')) type = 'KB';

          if (!type) {
            for (let i = 0; i < Math.min(rows.length, 10); i++) {
              const str = (rows[i] || []).join('').toUpperCase();
              if (str.includes('PENERIMAAN')) {
                type = 'P';
                break;
              }
              if (str.includes('PENGELUARAN')) {
                type = 'K';
                break;
              }
              if (str.includes('KODE BARANG')) {
                type = 'KB';
                break;
              }
            }
          }

          if (type === 'P') importedP = parsePenerimaanRows(rows);
          if (type === 'K') importedK = parsePengeluaranRows(rows);
          if (type === 'KB') importedKB = parseKatalogRows(rows);
        });

        if (importedP.length > 0) onSetDataP(importedP);
        if (importedK.length > 0) onSetDataK(importedK);
        if (importedKB.length > 0) onSetDataKode(importedKB);

        onToast(
          `Impor workbook selesai (Masuk: ${importedP.length}, Keluar: ${importedK.length}, Katalog: ${importedKB.length}).`,
          'success',
        );
      } catch (err) {
        onToast(
          `Error membaca workbook Excel: ${err instanceof Error ? err.message : 'Error'}`,
          'error',
        );
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleRestoreSeedData = () => {
    onSetDataP(SEED_PENERIMAAN);
    onSetDataK(SEED_PENGELUARAN);
    onSetDataKode(SEED_KODE_BARANG);
    onSetDaftarPemohon(SEED_PEMOHON);
    onSetProfile(SEED_PROFILE);
    onSetBarcodes(SEED_BARCODES);
    onToast('Data contoh SDN 1 Cempaka berhasil dimuat ulang.', 'success');
  };

  if (mode === 'katalog') {
    const filteredKB = dataKode.filter((item) => {
      const q = kbSearch.toLowerCase().trim();
      if (!q) return true;
      return (
        item.namaBarang.toLowerCase().includes(q) ||
        item.kodeBarang.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-4">
        {renderConfirmClearModal()}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={kbSearch}
              onChange={(e) => setKbSearch(e.target.value)}
              placeholder="Cari kode atau nama katalog..."
              aria-label="Cari katalog barang"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            {dataKode.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearTarget('katalog')}
                className="px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan Katalog</span>
              </button>
            )}
            <label className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-4 h-4" />
              <span>Unggah Katalog Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelKatalog}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <form
          onSubmit={handleAddKatalogManual}
          className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <input
            type="text"
            value={newKode}
            onChange={(e) => setNewKode(e.target.value)}
            placeholder="Kode Barang (1.1.7...)"
            aria-label="Kode barang baru"
            className="px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            value={newNama}
            onChange={(e) => setNewNama(e.target.value)}
            placeholder="Nama Barang"
            aria-label="Nama barang katalog baru"
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            value={newSatuan}
            onChange={(e) => setNewSatuan(e.target.value)}
            placeholder="Satuan"
            aria-label="Satuan barang katalog"
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            value={newKet}
            onChange={(e) => setNewKet(e.target.value)}
            placeholder="Keterangan"
            aria-label="Keterangan barang katalog"
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Katalog</span>
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 text-center font-semibold w-12">No</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Kode Barang</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Nama Barang</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Satuan</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Keterangan</th>
                  <th className="py-2.5 px-3 text-center font-semibold w-16">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredKB.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Data katalog kosong.
                    </td>
                  </tr>
                ) : (
                  filteredKB.map((item, idx) => (
                    <tr key={`${item.kodeBarang}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-center font-mono-num text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 font-mono-num font-semibold text-blue-600">
                        {item.kodeBarang}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {item.namaBarang}
                      </td>
                      <td className="py-2.5 px-3 text-center">{item.satuan}</td>
                      <td className="py-2.5 px-3 text-slate-600">{item.ket}</td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            onSetDataKode(
                              dataKode.filter((_, i) => i !== dataKode.indexOf(item)),
                            );
                            onToast('Item katalog dihapus.', 'info');
                          }}
                          aria-label={`Hapus katalog ${item.namaBarang}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'profil') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Logo Instansi */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Logo Instansi</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ditampilkan pada Kop Surat dokumen resmi NPB, SPB, dan SPPB
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                {logoDinas ? (
                  <img
                    src={logoDinas}
                    alt="Logo Dinas"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-slate-400">Kosong</span>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Logo Dinas (Kiri)</p>
                <label className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah Logo Dinas</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload(e, 'dinas')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                {logoSekolah ? (
                  <img
                    src={logoSekolah}
                    alt="Logo Sekolah"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-slate-400">Kosong</span>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Logo Sekolah (Kanan)</p>
                <label className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah Logo Sekolah</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload(e, 'sekolah')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Pejabat Berwenang */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Pejabat Berwenang</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Penandatangan resmi pada cetakan dokumen persediaan
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-blue-700">Kepala Sekolah</p>
              <input
                type="text"
                value={formProfile.kepsekNama}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, kepsekNama: e.target.value })
                }
                placeholder="Nama Kepala Sekolah"
                aria-label="Nama Kepala Sekolah"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={formProfile.kepsekNip}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, kepsekNip: e.target.value })
                }
                placeholder="NIP Kepala Sekolah"
                aria-label="NIP Kepala Sekolah"
                className="w-full px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-emerald-700">Pengurus Barang</p>
              <input
                type="text"
                value={formProfile.pengurusNama}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, pengurusNama: e.target.value })
                }
                placeholder="Nama Pengurus Barang"
                aria-label="Nama Pengurus Barang"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={formProfile.pengurusNip}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, pengurusNip: e.target.value })
                }
                placeholder="NIP Pengurus Barang"
                aria-label="NIP Pengurus Barang"
                className="w-full px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Data Pejabat</span>
            </button>
          </form>
        </section>

        {/* Daftar Pemohon */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daftar Pemohon</h2>
              <p className="text-xs text-slate-500 mt-0.5">Guru / unit peminta barang</p>
            </div>
            <label className="px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg cursor-pointer whitespace-nowrap">
              Unggah Excel
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelPemohon}
                className="sr-only"
              />
            </label>
          </div>

          <form onSubmit={handleAddPemohon} className="space-y-2">
            <input
              type="text"
              value={newPemohonNama}
              onChange={(e) => setNewPemohonNama(e.target.value)}
              placeholder="Nama Pemohon"
              aria-label="Nama Pemohon Baru"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPemohonNip}
                onChange={(e) => setNewPemohonNip(e.target.value)}
                placeholder="NIP / Unit"
                aria-label="NIP Pemohon Baru"
                className="flex-1 px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
              >
                Tambah
              </button>
            </div>
          </form>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {daftarPemohon.length === 0 ? (
              <p className="text-xs text-slate-400 italic p-4 text-center">
                Belum ada daftar pemohon.
              </p>
            ) : (
              daftarPemohon.map((p) => (
                <div
                  key={p.id}
                  className="px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {p.nama}
                    </p>
                    <p className="text-[11px] font-mono-num text-slate-500">
                      {p.nip || '-'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSetDaftarPemohon(daftarPemohon.filter((x) => x.id !== p.id));
                      onToast('Pemohon dihapus.', 'info');
                    }}
                    aria-label={`Hapus pemohon ${p.nama}`}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    );
  }

  // Cloud Sync & Workbook Import View
  return (
    <div className="space-y-6">
      {renderConfirmClearModal()}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Sinkronisasi Google Apps Script Cloud
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hubungkan aplikasi dengan Google Spreadsheet Anda untuk backup dan pemulihan data lintas perangkat.
          </p>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="cloudGasUrl"
            className="block text-xs font-semibold text-slate-700"
          >
            Google Apps Script Web App URL
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="cloudGasUrl"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="flex-1 px-3.5 py-2.5 text-xs font-mono-num bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleSaveCloudUrl}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
            >
              Simpan URL
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={isSyncing}
            onClick={handlePullFromCloud}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
          >
            <CloudDownload className="w-4 h-4" />
            <span>Tarik Data dari Cloud</span>
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={handlePushToCloud}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
          >
            <CloudUpload className="w-4 h-4" />
            <span>Simpan ke Cloud Spreadsheet</span>
          </button>

          <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4" />
            <span>Impor Keseluruhan Workbook (.xlsx)</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleBulkWorkbookImport}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={handleRestoreSeedData}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Muat Data Contoh</span>
          </button>

          {hasSeedData && onStripSeedData && (
            <button
              type="button"
              onClick={onStripSeedData}
              className="px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Hapus Data Contoh</span>
            </button>
          )}

          {(dataP.length > 0 || dataK.length > 0) && (
            <button
              type="button"
              onClick={() => setConfirmClearTarget('all')}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>Kosongkan Data Transaksi</span>
            </button>
          )}
        </div>
      </div>

      {/* Google Apps Script Backend Code */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Skrip Backend Google Apps Script (Code.gs)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Salin kode ini ke editor Apps Script pada Google Spreadsheet Anda lalu Deploy sebagai Web App.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(GAS_SCRIPT_TEMPLATE);
              setCopiedGas(true);
              onToast('Kode Google Apps Script disalin ke clipboard.', 'success');
              setTimeout(() => setCopiedGas(false), 2000);
            }}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {copiedGas ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copiedGas ? 'Tersalin' : 'Salin Kode'}</span>
          </button>
        </div>

        <pre className="bg-slate-900 text-slate-100 text-[11px] font-mono-num p-4 rounded-xl overflow-x-auto max-h-72 leading-relaxed">
          {GAS_SCRIPT_TEMPLATE}
        </pre>
      </div>
    </div>
  );
}
