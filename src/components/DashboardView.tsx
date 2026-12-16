import { ArrowDownLeft, ArrowUpRight, AlertTriangle, ArrowRight, PackageCheck } from 'lucide-react';
import type {
  KodeBarangItem,
  NavView,
  PenerimaanItem,
  PengeluaranItem,
} from '../types/logistic';
import {
  computeDashboardMetrics,
  computeInventorySummary,
  formatRupiah,
  getRecentActivities,
} from '../utils/logisticLogic';

interface DashboardViewProps {
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  onNavigate: (view: NavView) => void;
}

export function DashboardView({
  dataP,
  dataK,
  dataKode,
  onNavigate,
}: DashboardViewProps) {
  const metrics = computeDashboardMetrics(dataP, dataK, dataKode);
  const recent = getRecentActivities(dataP, dataK, 7);
  const inventory = computeInventorySummary(dataP, dataK, dataKode);
  const lowStockItems = inventory.filter((item) => item.status !== 'aman');

  return (
    <div className="space-y-6">
      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Penerimaan</p>
          <p className="text-2xl font-bold text-blue-600 font-mono-num mt-1.5">
            {formatRupiah(metrics.totalMasukRupiah)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {dataP.length} baris transaksi masuk
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-amber-600 font-mono-num mt-1.5">
            {formatRupiah(metrics.totalKeluarRupiah)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {dataK.length} baris transaksi keluar
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Saldo Aset Saat Ini</p>
          <p className="text-2xl font-bold text-emerald-600 font-mono-num mt-1.5">
            {formatRupiah(metrics.saldoAsetRupiah)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Nilai persediaan tersedia</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Jumlah Varian Barang</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-num mt-1.5">
            {metrics.varianBarangCount}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {metrics.criticalCount} barang perlu pengadaan
          </p>
        </div>
      </div>

      {/* 2-Column Main Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Recent Activities */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Aktivitas Logistik Terakhir
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Riwayat penerimaan dan pengeluaran barang terbaru
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pengeluaran')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 mt-2 flex-1">
            {recent.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Belum ada aktivitas logistik tercatat.
              </div>
            ) : (
              recent.map((entry) => (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        entry.type === 'IN'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {entry.type === 'IN' ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {entry.namaBarang}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {entry.type === 'IN' ? 'Masuk dari' : 'Keluar untuk'}{' '}
                        {entry.pihak} · {entry.tanggalDisplay}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold font-mono-num ${
                        entry.type === 'IN' ? 'text-blue-600' : 'text-amber-600'
                      }`}
                    >
                      {entry.type === 'IN' ? '+' : '-'}
                      {entry.vol.toLocaleString('id-ID')} {entry.satuan}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Urgent Procurement Suggestions */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Saran Pengadaan Barang
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar barang dengan sisa stok menipis (&le; 5) atau habis
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stok')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Lihat Stok</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 mt-2 flex-1">
            {lowStockItems.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-2">
                <PackageCheck className="w-8 h-8 text-emerald-600" />
                <p className="text-sm font-medium text-slate-700">
                  Seluruh persediaan barang dalam kondisi aman.
                </p>
                <p className="text-xs text-slate-500">
                  Tidak ada barang di bawah batas minimum stok.
                </p>
              </div>
            ) : (
              lowStockItems.map((item) => (
                <div
                  key={item.namaBarang}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        item.status === 'habis'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {item.namaBarang}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-num">
                        Kode: {item.kodeBarang}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold font-mono-num ${
                        item.status === 'habis' ? 'text-red-600' : 'text-amber-600'
                      }`}
                    >
                      Sisa {item.sisaStok} {item.satuan}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {item.status === 'habis' ? 'Stok Habis' : 'Perlu Pengadaan'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
