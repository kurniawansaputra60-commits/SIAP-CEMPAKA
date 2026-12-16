import type { KodeBarangItem, PenerimaanItem, PengeluaranItem } from '../types/logistic';
import {
  computeDashboardMetrics,
  computeInventorySummary,
  formatRupiah,
} from '../utils/logisticLogic';

interface StatistikViewProps {
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
}

export function StatistikView({ dataP, dataK, dataKode }: StatistikViewProps) {
  const metrics = computeDashboardMetrics(dataP, dataK, dataKode);
  const inventory = computeInventorySummary(dataP, dataK, dataKode);

  const maxFlow = Math.max(metrics.totalMasukRupiah, metrics.totalKeluarRupiah, 1);
  const inPct = Math.round((metrics.totalMasukRupiah / maxFlow) * 100);
  const outPct = Math.round((metrics.totalKeluarRupiah / maxFlow) * 100);
  const saldoPct = Math.max(0, Math.round((metrics.saldoAsetRupiah / maxFlow) * 100));

  const topItems = [...inventory]
    .sort((a, b) => b.totalMasuk - a.totalMasuk)
    .slice(0, 6);
  const maxItemVol = Math.max(...topItems.map((i) => i.totalMasuk), 1);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-base font-bold text-slate-900">
            Perbandingan Arus Nilai Persediaan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Akumulasi nilai Rupiah penerimaan, pengeluaran, dan saldo aset sekolah
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-slate-700">Total Masuk (Penerimaan)</span>
              <span className="font-bold font-mono-num text-blue-600">
                {formatRupiah(metrics.totalMasukRupiah)}
              </span>
            </div>
            <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-lg transition-all duration-300"
                style={{ width: `${inPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-slate-700">Total Keluar (Pengeluaran)</span>
              <span className="font-bold font-mono-num text-amber-600">
                {formatRupiah(metrics.totalKeluarRupiah)}
              </span>
            </div>
            <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-lg transition-all duration-300"
                style={{ width: `${outPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-slate-700">Saldo Aset Tersisa</span>
              <span className="font-bold font-mono-num text-emerald-600">
                {formatRupiah(metrics.saldoAsetRupiah)}
              </span>
            </div>
            <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-lg transition-all duration-300"
                style={{ width: `${saldoPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-base font-bold text-slate-900">
            Volume Barang Terbanyak (Masuk vs Keluar)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Perbandingan jumlah volume per item persediaan
          </p>
        </div>

        {topItems.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Belum ada data barang untuk ditampilkan pada grafik.
          </p>
        ) : (
          <div className="space-y-4">
            {topItems.map((item) => {
              const inWidth = Math.round((item.totalMasuk / maxItemVol) * 100);
              const outWidth = Math.round((item.totalKeluar / maxItemVol) * 100);
              return (
                <div key={item.namaBarang} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate pr-4">
                      {item.namaBarang}
                    </span>
                    <span className="font-mono-num text-slate-600 shrink-0">
                      Masuk {item.totalMasuk} · Keluar {item.totalKeluar} · Sisa {item.sisaStok}{' '}
                      {item.satuan}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${inWidth}%` }}
                      />
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${outWidth}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
