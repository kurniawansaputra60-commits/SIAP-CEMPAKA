import { useState } from 'react';
import { Download, FileText, Printer, Search } from 'lucide-react';
import * as XLSX from 'xlsx';
import type {
  KodeBarangItem,
  NavView,
  PenerimaanItem,
  PengeluaranItem,
  ToastType,
} from '../types/logistic';
import { computeInventorySummary, formatRupiah } from '../utils/logisticLogic';

interface LaporanViewProps {
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  onNavigate: (view: NavView) => void;
  onToast: (message: string, type: ToastType) => void;
}

export function LaporanView({
  dataP,
  dataK,
  dataKode,
  onNavigate,
  onToast,
}: LaporanViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const summary = computeInventorySummary(dataP, dataK, dataKode);

  const filtered = summary.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.namaBarang.toLowerCase().includes(q) ||
      item.kodeBarang.toLowerCase().includes(q)
    );
  });

  const totalNilaiAset = filtered.reduce((acc, item) => acc + item.nilaiAset, 0);

  const handleExportExcel = () => {
    if (filtered.length === 0) {
      onToast('Tidak ada data untuk diekspor.', 'warning');
      return;
    }
    const rows = filtered.map((item, idx) => ({
      No: idx + 1,
      'Kode Barang': item.kodeBarang,
      'Nama Barang': item.namaBarang,
      Satuan: item.satuan,
      'Total Masuk': item.totalMasuk,
      'Total Keluar': item.totalKeluar,
      'Sisa Stok': item.sisaStok,
      'Harga Terakhir': item.hargaSatuan,
      'Nilai Aset': item.nilaiAset,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Persediaan');
    XLSX.writeFile(wb, 'Laporan_Persediaan_SDN1_Cempaka.xlsx');
    onToast('Laporan Excel berhasil diunduh.', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode atau nama barang..."
            aria-label="Cari laporan barang"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Ringkasan</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dokumen')}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>Dokumen Resmi</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 print-shell">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Rincian Informasi Barang Persediaan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              SDN 1 Cempaka · Rekapitulasi masuk, keluar, sisa stok, dan nilai aset
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">Total Nilai Aset</p>
            <p className="text-base font-bold font-mono-num text-blue-600">
              {formatRupiah(totalNilaiAset)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 text-center font-semibold w-10">No</th>
                <th className="py-2.5 px-3 text-left font-semibold">Kode Barang</th>
                <th className="py-2.5 px-3 text-left font-semibold">Nama Barang</th>
                <th className="py-2.5 px-3 text-center font-semibold">Satuan</th>
                <th className="py-2.5 px-3 text-right font-semibold">Total Masuk</th>
                <th className="py-2.5 px-3 text-right font-semibold">Total Keluar</th>
                <th className="py-2.5 px-3 text-right font-semibold">Sisa Stok</th>
                <th className="py-2.5 px-3 text-right font-semibold">Harga Terakhir</th>
                <th className="py-2.5 px-3 text-right font-semibold">Nilai Aset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    Tidak ada data barang yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.namaBarang} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-center font-mono-num text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-slate-600">
                      {item.kodeBarang}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">
                      {item.namaBarang}
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-600">
                      {item.satuan}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">
                      {item.totalMasuk.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">
                      {item.totalKeluar.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900">
                      {item.sisaStok.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                      {item.hargaSatuan.toLocaleString('id-ID')}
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
