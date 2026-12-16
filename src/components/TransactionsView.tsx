import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, Plus, Search, Sparkles, Trash2, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import type {
  KodeBarangItem,
  PenerimaanItem,
  PengeluaranItem,
  ToastType,
} from '../types/logistic';
import {
  computeInventorySummary,
  formatDateIndo,
  formatDateISO,
  formatRupiah,
  getStokSisa,
  parsePenerimaanRows,
  parsePengeluaranRows,
  safeNumber,
} from '../utils/logisticLogic';

interface TransactionsViewProps {
  mode: 'penerimaan' | 'pengeluaran' | 'stok';
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  hasSeedData?: boolean;
  onStripSeedData?: () => void;
  onSetDataP: (next: PenerimaanItem[]) => void;
  onSetDataK: (next: PengeluaranItem[]) => void;
  onToast: (message: string, type: ToastType) => void;
}

type PendingExcelImport =
  | { type: 'P'; fileName: string; rows: PenerimaanItem[] }
  | { type: 'K'; fileName: string; rows: PengeluaranItem[] };

export function TransactionsView({
  mode,
  dataP,
  dataK,
  dataKode,
  hasSeedData = false,
  onStripSeedData,
  onSetDataP,
  onSetDataK,
  onToast,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [stokFilter, setStokFilter] = useState<'all' | 'kritis' | 'aman'>('all');
  const [pendingImport, setPendingImport] = useState<PendingExcelImport | null>(null);
  const [confirmClearType, setConfirmClearType] = useState<'P' | 'K' | null>(null);

  // Manual Penerimaan Form State
  const [showFormP, setShowFormP] = useState(false);
  const [pTgl, setPTgl] = useState(() => formatDateISO(new Date()));
  const [pDari, setPDari] = useState('');
  const [pNoDok, setPNoDok] = useState('');
  const [pNama, setPNama] = useState('');
  const [pVol, setPVol] = useState('');
  const [pSatuan, setPSatuan] = useState('Rim');
  const [pHarga, setPHarga] = useState('');
  const [pKet, setPKet] = useState('BOS Reguler');

  // Manual Pengeluaran Form State
  const [showFormK, setShowFormK] = useState(false);
  const [kTgl, setKTgl] = useState(() => formatDateISO(new Date()));
  const [kNama, setKNama] = useState('');
  const [kVol, setKVol] = useState('');
  const [kBon, setKBon] = useState('');
  const [kUntuk, setKUntuk] = useState('');
  const [kKet, setKKet] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const uniqueItemNames = Array.from(
    new Set(dataP.map((p) => p.namaBarang).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));

  const matchingSuggestions = kNama.trim()
    ? uniqueItemNames.filter((name) =>
        name.toLowerCase().includes(kNama.toLowerCase()),
      )
    : uniqueItemNames;

  const selectedStokInfo = kNama.trim()
    ? getStokSisa(kNama.trim(), dataP, dataK)
    : null;

  const handleExcelUpload = (e: ChangeEvent<HTMLInputElement>, type: 'P' | 'K') => {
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

        if (type === 'P') {
          const parsed = parsePenerimaanRows(rows);
          if (parsed.length === 0) {
            onToast(
              'Tidak ditemukan baris penerimaan yang valid pada file Excel.',
              'error',
            );
          } else if (dataP.length === 0) {
            onSetDataP(parsed);
            onToast(
              `Berhasil mengimpor ${parsed.length} baris penerimaan dari Excel.`,
              'success',
            );
          } else {
            setPendingImport({ type: 'P', fileName: file.name, rows: parsed });
          }
        } else {
          const parsed = parsePengeluaranRows(rows);
          if (parsed.length === 0) {
            onToast(
              'Tidak ditemukan baris pengeluaran yang valid pada file Excel.',
              'error',
            );
          } else if (dataK.length === 0) {
            onSetDataK(parsed);
            onToast(
              `Berhasil mengimpor ${parsed.length} baris pengeluaran dari Excel.`,
              'success',
            );
          } else {
            setPendingImport({ type: 'K', fileName: file.name, rows: parsed });
          }
        }
      } catch (err) {
        onToast(
          `Gagal membaca file Excel: ${err instanceof Error ? err.message : 'Error'}`,
          'error',
        );
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const applyPendingImport = (strategy: 'replace' | 'append') => {
    if (!pendingImport) return;
    if (pendingImport.type === 'P') {
      const next =
        strategy === 'replace'
          ? pendingImport.rows
          : [...dataP, ...pendingImport.rows];
      onSetDataP(next);
      onToast(
        strategy === 'replace'
          ? `Data penerimaan diganti dengan ${pendingImport.rows.length} baris dari Excel.`
          : `Berhasil menambahkan ${pendingImport.rows.length} baris penerimaan dari Excel.`,
        'success',
      );
    } else {
      const next =
        strategy === 'replace'
          ? pendingImport.rows
          : [...dataK, ...pendingImport.rows];
      onSetDataK(next);
      onToast(
        strategy === 'replace'
          ? `Data pengeluaran diganti dengan ${pendingImport.rows.length} baris dari Excel.`
          : `Berhasil menambahkan ${pendingImport.rows.length} baris pengeluaran dari Excel.`,
        'success',
      );
    }
    setPendingImport(null);
  };

  const renderImportAndClearModals = () => (
    <>
      {pendingImport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="excel-import-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="excel-import-dialog-title" className="text-sm font-bold text-slate-900">
                    Konfirmasi Impor Excel
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[260px]">
                    {pendingImport.fileName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                aria-label="Tutup dialog impor Excel"
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              File berisi <strong className="text-slate-900 font-mono-num">{pendingImport.rows.length}</strong> baris{' '}
              {pendingImport.type === 'P' ? 'penerimaan' : 'pengeluaran'}. Tabel saat ini memiliki{' '}
              <strong className="text-slate-900 font-mono-num">
                {pendingImport.type === 'P' ? dataP.length : dataK.length}
              </strong>{' '}
              baris data.
            </p>

            {hasSeedData && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                Masih terdapat data contoh bawaan. Pilih <strong>Ganti Semua Data</strong> agar data contoh tidak tercampur dengan data Anda.
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => applyPendingImport('replace')}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Ganti Semua Data (Disarankan)
              </button>
              <button
                type="button"
                onClick={() => applyPendingImport('append')}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
              >
                Tambahkan ke Data yang Ada
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="w-full py-2 px-4 text-slate-500 hover:text-slate-800 text-xs font-medium rounded-lg"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClearType && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-table-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 id="clear-table-dialog-title" className="text-sm font-bold text-slate-900">
                  Kosongkan Data {confirmClearType === 'P' ? 'Penerimaan' : 'Pengeluaran'}?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Semua baris pada tabel ini akan dihapus.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmClearType(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmClearType === 'P') {
                    onSetDataP([]);
                    onToast('Tabel penerimaan telah dikosongkan.', 'info');
                  } else {
                    onSetDataK([]);
                    onToast('Tabel pengeluaran telah dikosongkan.', 'info');
                  }
                  setConfirmClearType(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Ya, Kosongkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const handleAddPenerimaan = (e: FormEvent) => {
    e.preventDefault();
    const vol = parseFloat(pVol) || 0;
    const harga = parseFloat(pHarga) || 0;
    if (!pTgl || !pNama.trim() || vol <= 0) {
      onToast('Mohon lengkapi Tanggal, Nama Barang, dan Volume (> 0).', 'warning');
      return;
    }

    const nextNo =
      dataP.length > 0
        ? Math.max(...dataP.map((item) => parseInt(String(item.no), 10) || 0)) + 1
        : 1;
    const formattedDate = formatDateIndo(pTgl);
    const newEntry: PenerimaanItem = {
      no: nextNo,
      tanggalRaw: formattedDate,
      tanggal: formattedDate,
      dari: pDari.trim() || '-',
      spk: '-',
      nomorDok: pNoDok.trim() || '-',
      tglDok: formattedDate,
      vol,
      satuan: pSatuan.trim() || '-',
      namaBarang: pNama.trim(),
      hargaSatuan: harga,
      total: vol * harga,
      bukti: '-',
      ket: pKet.trim() || '-',
    };

    onSetDataP([...dataP, newEntry]);
    setPNama('');
    setPVol('');
    setPHarga('');
    setPNoDok('');
    setShowFormP(false);
    onToast('Data penerimaan berhasil ditambahkan.', 'success');
  };

  const handleAddPengeluaran = (e: FormEvent) => {
    e.preventDefault();
    const vol = parseFloat(kVol) || 0;
    const nama = kNama.trim();
    if (!kTgl || !nama || vol <= 0) {
      onToast('Mohon lengkapi Tanggal, Nama Barang, dan Volume (> 0).', 'warning');
      return;
    }

    const sisa = getStokSisa(nama, dataP, dataK);
    if (vol > sisa) {
      onToast(
        `Stok tidak mencukupi! Volume keluar (${vol}) melebihi sisa stok (${sisa}).`,
        'error',
      );
      return;
    }

    const matchP = [...dataP]
      .reverse()
      .find((p) => p.namaBarang.toLowerCase() === nama.toLowerCase());
    const nextNo =
      dataK.length > 0
        ? Math.max(...dataK.map((item) => parseInt(String(item.no), 10) || 0)) + 1
        : 1;
    const formattedDate = formatDateIndo(kTgl);
    const harga = matchP ? safeNumber(matchP.hargaSatuan) : 0;

    const newEntry: PengeluaranItem = {
      no: nextNo,
      tanggalRaw: formattedDate,
      tanggal: formattedDate,
      nomorBon: kBon.trim() || '-',
      tglBon: formattedDate,
      untuk: kUntuk.trim() || '-',
      vol,
      satuan: matchP ? matchP.satuan : '-',
      namaBarang: matchP ? matchP.namaBarang : nama,
      hargaSatuan: harga,
      total: vol * harga,
      tglSerah: formattedDate,
      ket: kKet.trim() || '-',
    };

    onSetDataK([...dataK, newEntry]);
    setKNama('');
    setKVol('');
    setKBon('');
    setKUntuk('');
    setKKet('');
    setShowFormK(false);
    onToast('Data pengeluaran berhasil disimpan.', 'success');
  };

  const q = searchQuery.toLowerCase().trim();

  if (mode === 'penerimaan') {
    const filteredP = dataP.filter(
      (i) =>
        !q ||
        i.namaBarang.toLowerCase().includes(q) ||
        i.dari.toLowerCase().includes(q) ||
        i.nomorDok.toLowerCase().includes(q),
    );
    const totalVal = filteredP.reduce(
      (acc, i) => acc + safeNumber(i.vol) * safeNumber(i.hargaSatuan),
      0,
    );

    return (
      <div className="space-y-4">
        {renderImportAndClearModals()}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari barang, pemasok, atau nomor dokumen..."
              aria-label="Cari penerimaan"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 mr-2 font-mono-num">
              Total: <strong className="text-slate-900">{formatRupiah(totalVal)}</strong>
            </span>
            {hasSeedData && onStripSeedData && (
              <button
                type="button"
                onClick={onStripSeedData}
                className="px-3.5 py-2 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hapus Data Contoh</span>
              </button>
            )}
            {dataP.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearType('P')}
                className="px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFormP((prev) => !prev)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Manual</span>
            </button>
            <label className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-4 h-4" />
              <span>Unggah Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleExcelUpload(e, 'P')}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {showFormP && (
          <form
            onSubmit={handleAddPenerimaan}
            className="bg-white border border-blue-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Tambah Penerimaan Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowFormP(false)}
                aria-label="Tutup form penerimaan"
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal Terima
                </label>
                <input
                  type="date"
                  value={pTgl}
                  onChange={(e) => setPTgl(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama Barang
                </label>
                <input
                  type="text"
                  value={pNama}
                  onChange={(e) => setPNama(e.target.value)}
                  placeholder="Contoh: Kertas HVS A4 80gr"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Volume & Satuan
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={pVol}
                    onChange={(e) => setPVol(e.target.value)}
                    placeholder="Vol"
                    className="w-1/2 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={pSatuan}
                    onChange={(e) => setPSatuan(e.target.value)}
                    placeholder="Satuan"
                    className="w-1/2 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Harga Satuan (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  value={pHarga}
                  onChange={(e) => setPHarga(e.target.value)}
                  placeholder="50000"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Dari (Pemasok)
                </label>
                <input
                  type="text"
                  value={pDari}
                  onChange={(e) => setPDari(e.target.value)}
                  placeholder="CV. Pustaka Mandiri"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nomor Dokumen
                </label>
                <input
                  type="text"
                  value={pNoDok}
                  onChange={(e) => setPNoDok(e.target.value)}
                  placeholder="001/INV/2026"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={pKet}
                  onChange={(e) => setPKet(e.target.value)}
                  placeholder="Dana BOS Tahap 1"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                >
                  Simpan Penerimaan
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 text-center font-semibold">No</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Terima Tanggal</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Dari</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Nomor Dok.</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Vol</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Sat</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Nama Barang</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Harga Satuan</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Jumlah Total</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Ket</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredP.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-slate-500">
                      Belum ada data penerimaan barang.
                    </td>
                  </tr>
                ) : (
                  filteredP.map((item, idx) => (
                    <tr key={`${item.no}-${item.namaBarang}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-center font-mono-num">{item.no}</td>
                      <td className="py-2.5 px-3">{item.tanggal}</td>
                      <td className="py-2.5 px-3">{item.dari}</td>
                      <td className="py-2.5 px-3 font-mono-num">{item.nomorDok}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{safeNumber(item.vol)}</td>
                      <td className="py-2.5 px-3 text-center">{item.satuan}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{item.namaBarang}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        {safeNumber(item.hargaSatuan).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900">
                        {(safeNumber(item.vol) * safeNumber(item.hargaSatuan)).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{item.ket}</td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            const next = dataP.filter((_, i) => i !== dataP.indexOf(item));
                            onSetDataP(next);
                            onToast('Baris penerimaan dihapus.', 'info');
                          }}
                          aria-label={`Hapus penerimaan ${item.namaBarang}`}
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

  if (mode === 'pengeluaran') {
    const filteredK = dataK.filter(
      (i) =>
        !q ||
        i.namaBarang.toLowerCase().includes(q) ||
        i.untuk.toLowerCase().includes(q) ||
        i.nomorBon.toLowerCase().includes(q),
    );
    const totalVal = filteredK.reduce(
      (acc, i) => acc + safeNumber(i.vol) * safeNumber(i.hargaSatuan),
      0,
    );

    return (
      <div className="space-y-4">
        {renderImportAndClearModals()}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari barang, penerima, atau nomor bon..."
              aria-label="Cari pengeluaran"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 mr-2 font-mono-num">
              Total: <strong className="text-slate-900">{formatRupiah(totalVal)}</strong>
            </span>
            {hasSeedData && onStripSeedData && (
              <button
                type="button"
                onClick={onStripSeedData}
                className="px-3.5 py-2 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hapus Data Contoh</span>
              </button>
            )}
            {dataK.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearType('K')}
                className="px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFormK((prev) => !prev)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Manual</span>
            </button>
            <label className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-4 h-4" />
              <span>Unggah Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleExcelUpload(e, 'K')}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {showFormK && (
          <form
            onSubmit={handleAddPengeluaran}
            className="bg-white border border-amber-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Input Pengeluaran Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowFormK(false)}
                aria-label="Tutup form pengeluaran"
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal & Nama Barang
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={kTgl}
                    onChange={(e) => setKTgl(e.target.value)}
                    aria-label="Tanggal pengeluaran"
                    className="w-2/5 px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={kNama}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                    onChange={(e) => {
                      setKNama(e.target.value);
                      setShowSuggestions(true);
                    }}
                    placeholder="Cari nama barang..."
                    aria-label="Nama barang pengeluaran"
                    className="w-3/5 px-3 py-2 text-xs border border-slate-200 rounded-lg font-medium"
                  />
                </div>
                {showSuggestions && matchingSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg z-30 divide-y divide-slate-100">
                    {matchingSuggestions.map((name) => {
                      const sisa = getStokSisa(name, dataP, dataK);
                      return (
                        <button
                          key={name}
                          type="button"
                          onMouseDown={() => {
                            setKNama(name);
                            setShowSuggestions(false);
                          }}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-slate-50 flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-slate-800 truncate">{name}</span>
                          <span
                            className={`font-mono-num font-semibold shrink-0 ${
                              sisa <= 5 ? 'text-red-600' : 'text-blue-600'
                            }`}
                          >
                            Stok: {sisa}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedStokInfo !== null && (
                  <p
                    className={`text-xs mt-1 font-semibold ${
                      selectedStokInfo > 0 ? 'text-blue-600' : 'text-red-600'
                    }`}
                  >
                    Persediaan Tersedia: {selectedStokInfo}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Volume Keluar & Nomor Bon
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={kVol}
                    onChange={(e) => setKVol(e.target.value)}
                    placeholder="Vol"
                    aria-label="Volume keluar"
                    className="w-1/3 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={kBon}
                    onChange={(e) => setKBon(e.target.value)}
                    placeholder="BON-004/2026"
                    aria-label="Nomor Bon"
                    className="w-2/3 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Untuk & Keperluan
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={kUntuk}
                    onChange={(e) => setKUntuk(e.target.value)}
                    placeholder="Contoh: ATK Guru"
                    aria-label="Penerima atau keperluan"
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 text-center font-semibold">No</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Keluar Tanggal</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Nomor Bon</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Untuk</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Vol</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Sat</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Nama Barang</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Harga Satuan</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Total</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Tgl Serah</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Ket</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredK.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-8 text-center text-slate-500">
                      Belum ada data pengeluaran barang.
                    </td>
                  </tr>
                ) : (
                  filteredK.map((item, idx) => (
                    <tr key={`${item.no}-${item.namaBarang}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-center font-mono-num">{item.no}</td>
                      <td className="py-2.5 px-3">{item.tanggal}</td>
                      <td className="py-2.5 px-3 font-mono-num">{item.nomorBon}</td>
                      <td className="py-2.5 px-3">{item.untuk}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{safeNumber(item.vol)}</td>
                      <td className="py-2.5 px-3 text-center">{item.satuan}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{item.namaBarang}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        {safeNumber(item.hargaSatuan).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900">
                        {(safeNumber(item.vol) * safeNumber(item.hargaSatuan)).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3">{item.tglSerah}</td>
                      <td className="py-2.5 px-3 text-slate-600">{item.ket}</td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            const next = dataK.filter((_, i) => i !== dataK.indexOf(item));
                            onSetDataK(next);
                            onToast('Baris pengeluaran dihapus.', 'info');
                          }}
                          aria-label={`Hapus pengeluaran ${item.namaBarang}`}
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

  // Stok Barang View
  const summary = computeInventorySummary(dataP, dataK, dataKode).filter((item) => {
    const matchText =
      !q ||
      item.namaBarang.toLowerCase().includes(q) ||
      item.kodeBarang.toLowerCase().includes(q);
    const matchStatus =
      stokFilter === 'all' ||
      (stokFilter === 'kritis' && item.status !== 'aman') ||
      (stokFilter === 'aman' && item.status === 'aman');
    return matchText && matchStatus;
  });

  return (
    <div className="space-y-4">
      {hasSeedData && onStripSeedData && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-800">
            Data contoh awal masih aktif di daftar persediaan. Hapus data contoh jika Anda ingin menggunakan data sekolah Anda sepenuhnya.
          </p>
          <button
            type="button"
            onClick={onStripSeedData}
            className="px-3.5 py-1.5 text-xs font-semibold text-amber-800 bg-white border border-amber-300 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hapus Data Contoh</span>
          </button>
        </div>
      )}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode atau nama barang..."
            aria-label="Cari stok barang"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setStokFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              stokFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => setStokFilter('kritis')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              stokFilter === 'kritis' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            Menipis / Habis
          </button>
          <button
            type="button"
            onClick={() => setStokFilter('aman')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              stokFilter === 'aman' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            Tersedia
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 text-center font-semibold">No</th>
                <th className="py-2.5 px-3 text-left font-semibold">Kode Barang</th>
                <th className="py-2.5 px-3 text-left font-semibold">Nama Barang</th>
                <th className="py-2.5 px-3 text-center font-semibold">Satuan</th>
                <th className="py-2.5 px-3 text-right font-semibold">Masuk</th>
                <th className="py-2.5 px-3 text-right font-semibold">Keluar</th>
                <th className="py-2.5 px-3 text-right font-semibold">Sisa Stok</th>
                <th className="py-2.5 px-3 text-left font-semibold">Status</th>
                <th className="py-2.5 px-3 text-right font-semibold">Nilai Aset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    Tidak ada data stok barang.
                  </td>
                </tr>
              ) : (
                summary.map((item, idx) => (
                  <tr key={item.namaBarang} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-center font-mono-num text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-blue-600">
                      {item.kodeBarang}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">
                      {item.namaBarang}
                    </td>
                    <td className="py-2.5 px-3 text-center">{item.satuan}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num">
                      {item.totalMasuk.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">
                      {item.totalKeluar.toLocaleString('id-ID')}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono-num font-bold ${
                        item.status === 'habis'
                          ? 'text-red-600'
                          : item.status === 'menipis'
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                      }`}
                    >
                      {item.sisaStok.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">
                      {item.status === 'habis' ? (
                        <span className="text-red-600">Habis</span>
                      ) : item.status === 'menipis' ? (
                        <span className="text-amber-600">Menipis</span>
                      ) : (
                        <span className="text-emerald-600">Aman</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900">
                      {item.nilaiAset.toLocaleString('id-ID')}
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
