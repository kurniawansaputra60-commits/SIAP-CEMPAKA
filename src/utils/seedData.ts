import type {
  BarcodeLabelItem,
  KodeBarangItem,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
  SchoolProfile,
} from '../types/logistic';

export const SEED_KODE_BARANG: KodeBarangItem[] = [
  {
    no: 1,
    kodeBarang: '1.1.7.01.03.01.001.0001',
    namaBarang: 'Kertas HVS A4 80gr',
    satuan: 'Rim',
    ket: 'BOS Reguler Tahap 1',
  },
  {
    no: 2,
    kodeBarang: '1.1.7.01.03.01.002.0004',
    namaBarang: 'Spidol Whiteboard Snowman',
    satuan: 'Lusin',
    ket: 'BOS Reguler Tahap 1',
  },
  {
    no: 3,
    kodeBarang: '1.1.7.01.03.06.001.0002',
    namaBarang: 'Tinta Printer Epson 003 Hitam',
    satuan: 'Botol',
    ket: 'BOS Reguler Tahap 1',
  },
  {
    no: 4,
    kodeBarang: '1.1.7.01.03.01.003.0010',
    namaBarang: 'Buku Tulis Sinar Dunia 38 Lbr',
    satuan: 'Pak',
    ket: 'Perlengkapan Siswa',
  },
  {
    no: 5,
    kodeBarang: '1.1.7.01.03.05.001.0003',
    namaBarang: 'Sapu Ijuk Lantai',
    satuan: 'Buah',
    ket: 'Kebersihan Sekolah',
  },
  {
    no: 6,
    kodeBarang: '1.1.7.01.03.01.004.0008',
    namaBarang: 'Map Plastik Kancing',
    satuan: 'Buah',
    ket: 'Administrasi TU',
  },
];

export const SEED_PENERIMAAN: PenerimaanItem[] = [
  {
    no: 1,
    tanggalRaw: '12 Januari 2026',
    tanggal: '12 Januari 2026',
    dari: 'CV. Pustaka Mandiri',
    spk: 'SPK-01/BOS/2026',
    nomorDok: '001/FAK/PM/2026',
    tglDok: '12 Januari 2026',
    vol: 25,
    satuan: 'Rim',
    namaBarang: 'Kertas HVS A4 80gr',
    hargaSatuan: 56000,
    total: 1400000,
    bukti: 'Kwitansi #01',
    ket: 'Dana BOS Tahap 1',
  },
  {
    no: 1,
    tanggalRaw: '12 Januari 2026',
    tanggal: '12 Januari 2026',
    dari: 'CV. Pustaka Mandiri',
    spk: 'SPK-01/BOS/2026',
    nomorDok: '001/FAK/PM/2026',
    tglDok: '12 Januari 2026',
    vol: 10,
    satuan: 'Lusin',
    namaBarang: 'Spidol Whiteboard Snowman',
    hargaSatuan: 96000,
    total: 960000,
    bukti: 'Kwitansi #01',
    ket: 'Dana BOS Tahap 1',
  },
  {
    no: 2,
    tanggalRaw: '04 Februari 2026',
    tanggal: '04 Februari 2026',
    dari: 'Toko Jaya Komputer',
    spk: 'SPK-02/BOS/2026',
    nomorDok: '018/INV/JK/2026',
    tglDok: '04 Februari 2026',
    vol: 8,
    satuan: 'Botol',
    namaBarang: 'Tinta Printer Epson 003 Hitam',
    hargaSatuan: 115000,
    total: 920000,
    bukti: 'Kwitansi #02',
    ket: 'Dana BOS Tahap 1',
  },
  {
    no: 3,
    tanggalRaw: '18 Februari 2026',
    tanggal: '18 Februari 2026',
    dari: 'UD. Sinar Harapan',
    spk: 'SPK-03/BOS/2026',
    nomorDok: '042/NT/SH/2026',
    tglDok: '18 Februari 2026',
    vol: 15,
    satuan: 'Pak',
    namaBarang: 'Buku Tulis Sinar Dunia 38 Lbr',
    hargaSatuan: 42000,
    total: 630000,
    bukti: 'Kwitansi #03',
    ket: 'Dana BOS Tahap 1',
  },
  {
    no: 4,
    tanggalRaw: '03 Maret 2026',
    tanggal: '03 Maret 2026',
    dari: 'Koperasi Mekar',
    spk: 'SPK-04/BOS/2026',
    nomorDok: '009/KM/2026',
    tglDok: '03 Maret 2026',
    vol: 12,
    satuan: 'Buah',
    namaBarang: 'Sapu Ijuk Lantai',
    hargaSatuan: 25000,
    total: 300000,
    bukti: 'Kwitansi #04',
    ket: 'Dana BOS Tahap 1',
  },
  {
    no: 4,
    tanggalRaw: '03 Maret 2026',
    tanggal: '03 Maret 2026',
    dari: 'Koperasi Mekar',
    spk: 'SPK-04/BOS/2026',
    nomorDok: '009/KM/2026',
    tglDok: '03 Maret 2026',
    vol: 30,
    satuan: 'Buah',
    namaBarang: 'Map Plastik Kancing',
    hargaSatuan: 5000,
    total: 150000,
    bukti: 'Kwitansi #04',
    ket: 'Dana BOS Tahap 1',
  },
];

export const SEED_PENGELUARAN: PengeluaranItem[] = [
  {
    no: 1,
    tanggalRaw: '20 Januari 2026',
    tanggal: '20 Januari 2026',
    nomorBon: 'BON-001/2026',
    tglBon: '19 Januari 2026',
    untuk: 'Tata Usaha & Guru',
    vol: 8,
    satuan: 'Rim',
    namaBarang: 'Kertas HVS A4 80gr',
    hargaSatuan: 56000,
    total: 448000,
    tglSerah: '20 Januari 2026',
    ket: 'Administrasi Sekolah',
    nusp: 'ATK-01',
  },
  {
    no: 1,
    tanggalRaw: '20 Januari 2026',
    tanggal: '20 Januari 2026',
    nomorBon: 'BON-001/2026',
    tglBon: '19 Januari 2026',
    untuk: 'Kelas I - VI',
    vol: 6,
    satuan: 'Lusin',
    namaBarang: 'Spidol Whiteboard Snowman',
    hargaSatuan: 96000,
    total: 576000,
    tglSerah: '20 Januari 2026',
    ket: 'Kegiatan KBM',
    nusp: 'ATK-02',
  },
  {
    no: 2,
    tanggalRaw: '14 Februari 2026',
    tanggal: '14 Februari 2026',
    nomorBon: 'BON-002/2026',
    tglBon: '13 Februari 2026',
    untuk: 'Ruang Kepala Sekolah & TU',
    vol: 5,
    satuan: 'Botol',
    namaBarang: 'Tinta Printer Epson 003 Hitam',
    hargaSatuan: 115000,
    total: 575000,
    tglSerah: '14 Februari 2026',
    ket: 'Cetak Dokumen Evaluasi',
    nusp: 'CET-01',
  },
  {
    no: 3,
    tanggalRaw: '10 Maret 2026',
    tanggal: '10 Maret 2026',
    nomorBon: 'BON-003/2026',
    tglBon: '09 Maret 2026',
    untuk: 'Regu Kebersihan Kelas',
    vol: 8,
    satuan: 'Buah',
    namaBarang: 'Sapu Ijuk Lantai',
    hargaSatuan: 25000,
    total: 200000,
    tglSerah: '10 Maret 2026',
    ket: 'Kebersihan Ruang Kelas',
    nusp: 'KBR-01',
  },
];

export const SEED_PEMOHON: PemohonItem[] = [
  { id: 1, nama: 'Siti Aminah, S.Pd', nip: '19840512 201001 2 014' },
  { id: 2, nama: 'Ahmad Fauzi, S.Pd.SD', nip: '19870918 201402 1 003' },
  { id: 3, nama: 'Rina Rahmawati, S.Pd', nip: '19910324 201903 2 008' },
];

export const SEED_PROFILE: SchoolProfile = {
  kepsekNama: 'H. Endang Supriatna, S.Pd., M.Pd',
  kepsekNip: '19690415 199303 1 007',
  pengurusNama: 'Dede Kurniawan, S.Pd',
  pengurusNip: '19881102 201504 1 002',
  namaSekolah: 'UPTD SATUAN PENDIDIKAN SD NEGERI 1 CEMPAKA',
  kecamatan: 'KECAMATAN WARUNGGUNUNG',
  kabupaten: 'KABUPATEN LEBAK',
  alamat: 'Kp. Cemplang RT 006/RW 002 Ds. Cempaka Kecamatan Warunggunung Kab. Lebak',
  tahunAnggaran: '2026',
};

export const SEED_BARCODES: BarcodeLabelItem[] = [
  {
    id: 'bc-seed-1',
    name: 'Kertas HVS A4 80gr',
    code: '1.1.7.01.03.01.001.0001',
    type: 'barcode',
    size: 'size-5x2',
  },
  {
    id: 'bc-seed-2',
    name: 'Tinta Printer Epson 003 Hitam',
    code: '1.1.7.01.03.06.001.0002',
    type: 'qrcode',
    size: 'size-5x2',
  },
];

export const GAS_SCRIPT_TEMPLATE = `/**
 * GOOGLE APPS SCRIPT FOR SIAP SDN 1 CEMPAKA
 * Fungsi: Sinkronisasi data antara aplikasi SIAP dan Google Spreadsheet
 */

const SS = SpreadsheetApp.getActiveSpreadsheet();
const LOCK_TIMEOUT = 30000;

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'get') {
    try {
      const data = {
        p: getSheetData("Penerimaan"),
        k: getSheetData("Pengeluaran"),
        kode: getSheetData("KodeBarang"),
        pemohon: getSheetData("Pemohon"),
        profil: getProfilData(),
        barcodes: getSheetData("DataBarcode")
      };
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: data }))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ status: 'ok', service: 'SIAP SDN 1 CEMPAKA' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let acquired = false;
  try {
    acquired = lock.tryLock(LOCK_TIMEOUT);
    if (!acquired) {
      return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Sistem sibuk.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'backup') {
      const data = body.data;
      updateSheet("Penerimaan", data.p, ["no", "tanggalRaw", "tanggal", "dari", "spk", "nomorDok", "tglDok", "vol", "satuan", "namaBarang", "hargaSatuan", "total", "bukti", "ket"]);
      updateSheet("Pengeluaran", data.k, ["no", "tanggalRaw", "tanggal", "nomorBon", "tglBon", "untuk", "vol", "satuan", "namaBarang", "hargaSatuan", "total", "tglSerah", "ket"]);
      updateSheet("KodeBarang", data.kode, ["no", "kodeBarang", "namaBarang", "satuan", "ket"]);
      updateSheet("Pemohon", data.pemohon, ["id", "nama", "nip"]);
      updateProfilSheet(data.profil);
      updateSheet("DataBarcode", data.barcodes, ["name", "code", "type", "size"]);
      updateSheet("NPB", data.npb, ["noBukti", "noDokumen", "no", "nama", "vol", "sat", "ket", "info"]);
      updateSheet("SPB", data.spb, ["noBukti", "noDokumen", "no", "kode", "nama", "nusp", "volM", "satM", "sisa", "satS", "volS", "satS", "ket", "info"]);
      updateSheet("SPPB", data.sppb, ["noBukti", "noDokumen", "no", "kode", "nama", "spek", "vol", "sat", "ket"]);
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (acquired) lock.releaseLock();
  }
}

function getSheetData(sheetName) {
  const sheet = SS.getSheetByName(sheetName);
  if (!sheet) return [];
  const rows = sheet.getDataRange().getValues();
  if (rows.length === 0) return [];
  const headers = rows.shift();
  const tz = Session.getScriptTimeZone();
  return rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      if (val instanceof Date) val = Utilities.formatDate(val, tz, "yyyy-MM-dd");
      obj[h] = val;
    });
    return obj;
  });
}

function getProfilData() {
  const sheet = SS.getSheetByName("Profil");
  if (!sheet) return {};
  const data = sheet.getDataRange().getValues();
  const profil = {};
  data.forEach(row => { profil[row[0]] = row[1]; });
  return profil;
}

function updateSheet(sheetName, data, headers) {
  let sheet = SS.getSheetByName(sheetName);
  if (!sheet) sheet = SS.insertSheet(sheetName);
  sheet.clear();
  sheet.appendRow(headers);
  if (data && data.length > 0) {
    const rows = data.map(item => headers.map(h => item[h] || ""));
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function updateProfilSheet(profil) {
  let sheet = SS.getSheetByName("Profil");
  if (!sheet) sheet = SS.insertSheet("Profil");
  sheet.clear();
  if (!profil) return;
  const rows = Object.keys(profil).map(key => {
    let val = profil[key] || "";
    if (typeof val === 'string' && val.length > 49990) val = val.substring(0, 49990);
    return [key, val];
  });
  if (rows.length > 0) sheet.getRange(1, 1, rows.length, 2).setValues(rows);
}`;

export function isSeedPenerimaan(item: PenerimaanItem): boolean {
  return SEED_PENERIMAAN.some(
    (s) =>
      s.nomorDok === item.nomorDok &&
      s.namaBarang === item.namaBarang &&
      s.tanggalRaw === item.tanggalRaw,
  );
}

export function isSeedPengeluaran(item: PengeluaranItem): boolean {
  return SEED_PENGELUARAN.some(
    (s) =>
      s.nomorBon === item.nomorBon &&
      s.namaBarang === item.namaBarang &&
      s.tanggalRaw === item.tanggalRaw,
  );
}

export function hasSeedTransactions(
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
): boolean {
  return dataP.some(isSeedPenerimaan) || dataK.some(isSeedPengeluaran);
}

export function stripSeedTransactions(
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
): { cleanP: PenerimaanItem[]; cleanK: PengeluaranItem[] } {
  return {
    cleanP: dataP.filter((item) => !isSeedPenerimaan(item)),
    cleanK: dataK.filter((item) => !isSeedPengeluaran(item)),
  };
}
