export type NavView =
  | 'dashboard'
  | 'statistik'
  | 'laporan'
  | 'penerimaan'
  | 'pengeluaran'
  | 'stok'
  | 'dokumen'
  | 'barcode'
  | 'katalog'
  | 'profil'
  | 'cloud';

export type DocType = 'npb' | 'spb' | 'sppb';

export type BarcodeType = 'barcode' | 'qrcode' | 'libre';

export type BarcodeSize = 'size-5x2' | 'size-3x15';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

export interface PenerimaanItem {
  id?: string;
  no: string | number;
  tanggalRaw: string;
  tanggal: string;
  dari: string;
  spk: string;
  nomorDok: string;
  tglDok: string;
  vol: number;
  satuan: string;
  namaBarang: string;
  hargaSatuan: number;
  total: number;
  bukti: string;
  ket: string;
}

export interface PengeluaranItem {
  id?: string;
  no: string | number;
  tanggalRaw: string;
  tanggal: string;
  nomorBon: string;
  tglBon: string;
  untuk: string;
  vol: number;
  satuan: string;
  namaBarang: string;
  hargaSatuan: number;
  total: number;
  tglSerah: string;
  ket: string;
  nusp?: string;
}

export interface KodeBarangItem {
  no: string | number;
  kodeBarang: string;
  namaBarang: string;
  satuan: string;
  ket: string;
}

export interface PemohonItem {
  id: number;
  nama: string;
  nip: string;
}

export interface SchoolProfile {
  kepsekNama: string;
  kepsekNip: string;
  pengurusNama: string;
  pengurusNip: string;
  namaSekolah?: string;
  kecamatan?: string;
  kabupaten?: string;
  alamat?: string;
  tahunAnggaran?: string;
}

export interface BarcodeLabelItem {
  id: string;
  name: string;
  code: string;
  type: BarcodeType;
  size: BarcodeSize;
}

export interface InventorySummaryItem {
  kodeBarang: string;
  namaBarang: string;
  satuan: string;
  totalMasuk: number;
  totalKeluar: number;
  sisaStok: number;
  hargaSatuan: number;
  nilaiAset: number;
  status: 'habis' | 'menipis' | 'aman';
}

export interface ActivityEntry {
  id: string;
  type: 'IN' | 'OUT';
  namaBarang: string;
  vol: number;
  satuan: string;
  tanggalDisplay: string;
  timestamp: number;
  pihak: string;
}

export interface DashboardMetrics {
  totalMasukRupiah: number;
  totalKeluarRupiah: number;
  saldoAsetRupiah: number;
  varianBarangCount: number;
  totalTransaksiCount: number;
  criticalCount: number;
}
