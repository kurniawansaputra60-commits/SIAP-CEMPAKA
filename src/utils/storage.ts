import type {
  BarcodeLabelItem,
  KodeBarangItem,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
  SchoolProfile,
} from '../types/logistic';
import {
  SEED_BARCODES,
  SEED_KODE_BARANG,
  SEED_PEMOHON,
  SEED_PENERIMAAN,
  SEED_PENGELUARAN,
  SEED_PROFILE,
} from './seedData';

export const STORAGE_KEYS = {
  SEEDED: 'siap_seeded_v1',
  LOGGED_IN: 'isLoggedIn',
  USERNAME: 'username',
  DATA_P: 'logistic_dataP',
  DATA_K: 'logistic_dataK',
  DATA_KODE: 'logistic_dataKode',
  PEMOHON: 'logistic_pemohon_list',
  PROFILE: 'logistic_profile_fixed',
  LOGO_DINAS: 'logo_dinas',
  LOGO_SEKOLAH: 'logo_sekolah',
  BARCODES: 'siap_barcodes',
  CLOUD_URL: 'logistic_cloud_url',
} as const;

export function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function initializeSeedDataIfNeeded(): void {
  const alreadySeeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
  const hasExisting =
    localStorage.getItem(STORAGE_KEYS.DATA_P) !== null ||
    localStorage.getItem(STORAGE_KEYS.DATA_KODE) !== null;

  if (!alreadySeeded && !hasExisting) {
    safeWriteJson(STORAGE_KEYS.DATA_P, SEED_PENERIMAAN);
    safeWriteJson(STORAGE_KEYS.DATA_K, SEED_PENGELUARAN);
    safeWriteJson(STORAGE_KEYS.DATA_KODE, SEED_KODE_BARANG);
    safeWriteJson(STORAGE_KEYS.PEMOHON, SEED_PEMOHON);
    safeWriteJson(STORAGE_KEYS.PROFILE, SEED_PROFILE);
    safeWriteJson(STORAGE_KEYS.BARCODES, SEED_BARCODES);
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  }
}

export function loadInitialState(): {
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  daftarPemohon: PemohonItem[];
  profile: SchoolProfile;
  barcodes: BarcodeLabelItem[];
  logoDinas: string;
  logoSekolah: string;
  cloudUrl: string;
} {
  initializeSeedDataIfNeeded();
  return {
    dataP: safeReadJson<PenerimaanItem[]>(STORAGE_KEYS.DATA_P, []),
    dataK: safeReadJson<PengeluaranItem[]>(STORAGE_KEYS.DATA_K, []),
    dataKode: safeReadJson<KodeBarangItem[]>(STORAGE_KEYS.DATA_KODE, []),
    daftarPemohon: safeReadJson<PemohonItem[]>(STORAGE_KEYS.PEMOHON, []),
    profile: safeReadJson<SchoolProfile>(STORAGE_KEYS.PROFILE, SEED_PROFILE),
    barcodes: safeReadJson<BarcodeLabelItem[]>(STORAGE_KEYS.BARCODES, []),
    logoDinas: localStorage.getItem(STORAGE_KEYS.LOGO_DINAS) || '',
    logoSekolah: localStorage.getItem(STORAGE_KEYS.LOGO_SEKOLAH) || '',
    cloudUrl: localStorage.getItem(STORAGE_KEYS.CLOUD_URL) || '',
  };
}
