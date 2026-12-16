import type {
  ActivityEntry,
  DashboardMetrics,
  DocType,
  InventorySummaryItem,
  KodeBarangItem,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
} from '../types/logistic';

export const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const ROMAN_MONTHS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
];

export function normalizeItemName(str: unknown): string {
  return String(str ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function normalizeSpace(str: unknown): string {
  return String(str ?? '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

export function safeNumber(val: unknown): number {
  const num = typeof val === 'number' ? val : parseFloat(String(val ?? ''));
  return Number.isFinite(num) ? num : 0;
}

export function parseIndoOrIsoDate(input: unknown): Date | null {
  if (!input || input === '-') return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }

  const raw = String(input).trim();
  if (!raw || raw.toLowerCase().includes('invalid')) return null;

  // Handle "DD NamaBulan YYYY"
  const parts = raw.split(/\s+/);
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const monthIndex = MONTHS_ID.findIndex(
      (m) => m.toLowerCase() === parts[1].toLowerCase(),
    );
    const year = parseInt(parts[2], 10);
    if (!Number.isNaN(day) && monthIndex >= 0 && !Number.isNaN(year)) {
      return new Date(year, monthIndex, day);
    }
  }

  // Handle "YYYY-MM-DD" without UTC shift
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    return new Date(y, m, d);
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDateIndo(dateInput: unknown): string {
  if (!dateInput || dateInput === '-' || String(dateInput).toLowerCase().includes('invalid')) {
    return '-';
  }
  const str = String(dateInput).trim();
  if (MONTHS_ID.some((m) => str.includes(m))) {
    return str;
  }
  const d = parseIndoOrIsoDate(dateInput);
  if (!d) return '-';
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateISO(dateInput: unknown): string {
  const d = parseIndoOrIsoDate(dateInput);
  if (!d) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function excelDateToDate(serial: unknown): Date | null {
  if (serial === null || serial === undefined || serial === '') return null;
  if (serial instanceof Date) return Number.isNaN(serial.getTime()) ? null : serial;
  if (typeof serial === 'number' || (!Number.isNaN(Number(serial)) && String(serial).trim() !== '')) {
    const num = Number(serial);
    if (num > 20000 && num < 80000) {
      return new Date(Math.round((num - 25569) * 86400 * 1000));
    }
  }
  return parseIndoOrIsoDate(serial);
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export function cariKodeBarang(namaBarangCari: string, dataKode: KodeBarangItem[]): string {
  if (!namaBarangCari) return '-';
  const target = normalizeItemName(namaBarangCari);
  if (!target) return '-';

  const exact = dataKode.find((k) => normalizeItemName(k.namaBarang) === target);
  if (exact) return exact.kodeBarang;

  const partial = dataKode.find((k) => {
    const candidate = normalizeItemName(k.namaBarang);
    return candidate && (target.includes(candidate) || candidate.includes(target));
  });
  return partial ? partial.kodeBarang : '-';
}

export function getStokSisa(
  namaBarang: string,
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
): number {
  const target = normalizeSpace(namaBarang);
  const totalIn = dataP
    .filter((p) => normalizeSpace(p.namaBarang) === target)
    .reduce((acc, curr) => acc + safeNumber(curr.vol), 0);
  const totalOut = dataK
    .filter((k) => normalizeSpace(k.namaBarang) === target)
    .reduce((acc, curr) => acc + safeNumber(curr.vol), 0);
  return totalIn - totalOut;
}

export function computeInventorySummary(
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
  dataKode: KodeBarangItem[],
): InventorySummaryItem[] {
  const map = new Map<
    string,
    {
      kodeBarang: string;
      namaBarang: string;
      satuan: string;
      totalMasuk: number;
      totalKeluar: number;
      hargaSatuan: number;
    }
  >();

  for (const item of dataP) {
    if (!item.namaBarang) continue;
    const key = normalizeSpace(item.namaBarang);
    const existing = map.get(key);
    const vol = safeNumber(item.vol);
    const harga = safeNumber(item.hargaSatuan);
    if (!existing) {
      map.set(key, {
        kodeBarang: cariKodeBarang(item.namaBarang, dataKode),
        namaBarang: item.namaBarang,
        satuan: item.satuan || '-',
        totalMasuk: vol,
        totalKeluar: 0,
        hargaSatuan: harga,
      });
    } else {
      existing.totalMasuk += vol;
      if (harga > 0) existing.hargaSatuan = harga;
    }
  }

  for (const item of dataK) {
    if (!item.namaBarang) continue;
    const key = normalizeSpace(item.namaBarang);
    const existing = map.get(key);
    const vol = safeNumber(item.vol);
    if (!existing) {
      map.set(key, {
        kodeBarang: cariKodeBarang(item.namaBarang, dataKode),
        namaBarang: item.namaBarang,
        satuan: item.satuan || '-',
        totalMasuk: 0,
        totalKeluar: vol,
        hargaSatuan: safeNumber(item.hargaSatuan),
      });
    } else {
      existing.totalKeluar += vol;
    }
  }

  return Array.from(map.values())
    .map((entry) => {
      const sisaStok = entry.totalMasuk - entry.totalKeluar;
      const nilaiAset = sisaStok * entry.hargaSatuan;
      const status: InventorySummaryItem['status'] =
        sisaStok <= 0 ? 'habis' : sisaStok <= 5 ? 'menipis' : 'aman';
      return {
        ...entry,
        sisaStok,
        nilaiAset,
        status,
      };
    })
    .sort((a, b) => a.namaBarang.localeCompare(b.namaBarang));
}

export function computeDashboardMetrics(
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
  dataKode: KodeBarangItem[],
): DashboardMetrics {
  const totalMasukRupiah = dataP.reduce(
    (sum, item) => sum + safeNumber(item.vol) * safeNumber(item.hargaSatuan),
    0,
  );
  const totalKeluarRupiah = dataK.reduce(
    (sum, item) => sum + safeNumber(item.vol) * safeNumber(item.hargaSatuan),
    0,
  );
  const inventory = computeInventorySummary(dataP, dataK, dataKode);
  const criticalCount = inventory.filter((i) => i.status !== 'aman').length;

  return {
    totalMasukRupiah,
    totalKeluarRupiah,
    saldoAsetRupiah: totalMasukRupiah - totalKeluarRupiah,
    varianBarangCount: inventory.length,
    totalTransaksiCount: dataP.length + dataK.length,
    criticalCount,
  };
}

export function getRecentActivities(
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
  limit = 8,
): ActivityEntry[] {
  const entries: ActivityEntry[] = [];

  dataP.forEach((item, idx) => {
    const dt = parseIndoOrIsoDate(item.tanggalRaw || item.tanggal);
    entries.push({
      id: `in-${idx}-${item.no}`,
      type: 'IN',
      namaBarang: item.namaBarang,
      vol: safeNumber(item.vol),
      satuan: item.satuan || '-',
      tanggalDisplay: formatDateIndo(item.tanggalRaw || item.tanggal),
      timestamp: dt ? dt.getTime() : 0,
      pihak: item.dari || '-',
    });
  });

  dataK.forEach((item, idx) => {
    const dt = parseIndoOrIsoDate(item.tanggalRaw || item.tanggal);
    entries.push({
      id: `out-${idx}-${item.no}`,
      type: 'OUT',
      namaBarang: item.namaBarang,
      vol: safeNumber(item.vol),
      satuan: item.satuan || '-',
      tanggalDisplay: formatDateIndo(item.tanggalRaw || item.tanggal),
      timestamp: dt ? dt.getTime() : 0,
      pihak: item.untuk || '-',
    });
  });

  return entries.sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
}

export function generateDocNumber(
  type: DocType | string,
  targetDate: Date | null,
  noBukti: string | number,
): string {
  const d = targetDate && !Number.isNaN(targetDate.getTime()) ? targetDate : new Date();
  const y = d.getFullYear();
  const m = d.getMonth();
  const romanMonth = ROMAN_MONTHS[m] || 'I';
  let angkaUrut = String(noBukti || 1).replace(/\D/g, '');
  if (!angkaUrut) angkaUrut = '1';
  const urutStr = angkaUrut.padStart(3, '0');
  return `000.2.3.1/${urutStr}-${String(type).toUpperCase()}/SDN.1.CMPK/${romanMonth}/${y}`;
}

export function getDocumentNumberPair(
  type: DocType,
  targetDate: Date | null,
  noBukti: string | number,
): { docNumber: string; baseDocNumber: string | null } {
  const docNumber = generateDocNumber(type, targetDate, noBukti);
  if (type === 'spb') {
    return { docNumber, baseDocNumber: generateDocNumber('npb', targetDate, noBukti) };
  }
  if (type === 'sppb') {
    return { docNumber, baseDocNumber: generateDocNumber('spb', targetDate, noBukti) };
  }
  return { docNumber, baseDocNumber: null };
}

export interface DocumentRowWithSpans {
  item: PengeluaranItem;
  index: number;
  kodeBarang: string;
  sisaStok: number;
  keperluan: string;
  keterangan: string;
  namaSpan: number; // 0 means merged into previous row
  keperluanSpan: number;
  keteranganSpan: number;
}

export function computeDocumentRowSpans(
  items: PengeluaranItem[],
  dataP: PenerimaanItem[],
  dataK: PengeluaranItem[],
  dataKode: KodeBarangItem[],
): DocumentRowWithSpans[] {
  const getKeterangan = (namaBarang: string): string => {
    const target = normalizeSpace(namaBarang);
    const match = dataP.find((p) => normalizeSpace(p.namaBarang) === target);
    const raw = match?.ket ? String(match.ket).trim() : '';
    return raw === '-' ? '' : raw;
  };

  const getKeperluan = (item: PengeluaranItem): string => {
    const raw = item.ket ? String(item.ket).trim() : '';
    return raw === '-' ? '' : raw;
  };

  const rows: DocumentRowWithSpans[] = [];
  let remNama = 0;
  let remKeperluan = 0;
  let remKeterangan = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const normNama = normalizeSpace(item.namaBarang);
    const keperluan = getKeperluan(item);
    const keterangan = getKeterangan(item.namaBarang);

    let namaSpan = 0;
    if (remNama === 0) {
      let span = 0;
      for (let j = i; j < items.length; j++) {
        if (normalizeSpace(items[j].namaBarang) === normNama) span++;
        else break;
      }
      namaSpan = span;
      remNama = span;
    }

    let keperluanSpan = 0;
    if (remKeperluan === 0) {
      let span = 0;
      for (let j = i; j < items.length; j++) {
        if (getKeperluan(items[j]) === keperluan) span++;
        else break;
      }
      keperluanSpan = span;
      remKeperluan = span;
    }

    let keteranganSpan = 0;
    if (remKeterangan === 0) {
      let span = 0;
      for (let j = i; j < items.length; j++) {
        if (getKeterangan(items[j].namaBarang) === keterangan) span++;
        else break;
      }
      keteranganSpan = span;
      remKeterangan = span;
    }

    rows.push({
      item,
      index: i + 1,
      kodeBarang: cariKodeBarang(item.namaBarang, dataKode),
      sisaStok: getStokSisa(item.namaBarang, dataP, dataK),
      keperluan,
      keterangan,
      namaSpan,
      keperluanSpan,
      keteranganSpan,
    });

    remNama--;
    remKeperluan--;
    remKeterangan--;
  }

  return rows;
}

export function groupDocumentItemsForPrint(items: PengeluaranItem[]): PengeluaranItem[][] {
  const normalItems: PengeluaranItem[] = [];
  const magazineGroups: Record<string, PengeluaranItem[]> = {};

  for (const item of items) {
    const namaUpper = (item.namaBarang || '').toUpperCase();
    if (namaUpper.includes('MAJALAH')) {
      if (!magazineGroups[item.namaBarang]) magazineGroups[item.namaBarang] = [];
      magazineGroups[item.namaBarang].push(item);
    } else {
      normalItems.push(item);
    }
  }

  const groups: PengeluaranItem[][] = [];
  if (normalItems.length > 0) groups.push(normalItems);
  Object.values(magazineGroups).forEach((grp) => groups.push(grp));
  return groups;
}

export function parsePenerimaanRows(rows: unknown[][]): PenerimaanItem[] {
  const newData: PenerimaanItem[] = [];
  let lastNo: string | number = '';
  let lastTglRaw: Date | null = null;
  let lastDari = '';
  let lastNoDok = '';

  rows.forEach((r) => {
    if (!Array.isArray(r) || r.length === 0) return;
    const namaB = r[8] || r[4];
    if (
      typeof namaB === 'string' &&
      namaB.trim() !== '' &&
      !namaB.toLowerCase().includes('nama')
    ) {
      const isFormal = Boolean(r[8]);
      const rawCandidate = excelDateToDate(isFormal ? r[1] : r[0]);
      if (rawCandidate && !Number.isNaN(rawCandidate.getTime())) lastTglRaw = rawCandidate;

      const currentDari = r[2];
      if (currentDari && String(currentDari).trim() !== '') lastDari = String(currentDari);

      const currentNoDok = isFormal ? r[4] : r[1];
      if (currentNoDok && String(currentNoDok).trim() !== '') lastNoDok = String(currentNoDok);

      if (r[0] !== undefined && r[0] !== null && String(r[0]).trim() !== '') {
        lastNo = r[0] as string | number;
      }

      const vol = safeNumber(r[6]);
      const hrg = safeNumber(isFormal ? r[9] : r[7]);

      if (vol > 0 && namaB.toLowerCase().trim() !== 'jumlah') {
        const formattedDate = formatDateIndo(lastTglRaw);
        newData.push({
          no: lastNo || newData.length + 1,
          tanggalRaw: formattedDate,
          tanggal: formattedDate,
          dari: lastDari || '-',
          spk: isFormal ? String(r[3] || '-') : '-',
          nomorDok: lastNoDok || '-',
          tglDok: isFormal ? formatDateIndo(excelDateToDate(r[5])) : '-',
          vol,
          satuan: isFormal ? String(r[7] || '-') : '-',
          namaBarang: namaB.trim(),
          hargaSatuan: hrg,
          total: vol * hrg,
          bukti: isFormal ? String(r[11] || '-') : '-',
          ket: isFormal ? String(r[12] || '-') : '-',
        });
      }
    }
  });

  return newData;
}

export function parsePengeluaranRows(rows: unknown[][]): PengeluaranItem[] {
  const newData: PengeluaranItem[] = [];
  let lastNo: string | number = '';
  let lastTglRaw: Date | null = null;
  let lastUntuk = '';
  let lastNoDok = '';

  rows.forEach((r) => {
    if (!Array.isArray(r) || r.length === 0) return;
    const namaB = r[7] || r[4];
    if (
      typeof namaB === 'string' &&
      namaB.trim() !== '' &&
      !namaB.toLowerCase().includes('nama')
    ) {
      const isFormal = Boolean(r[7]);
      const rawCandidate = excelDateToDate(isFormal ? r[1] : r[0]);
      if (rawCandidate && !Number.isNaN(rawCandidate.getTime())) lastTglRaw = rawCandidate;

      const currentUntuk = isFormal ? r[4] : r[2];
      if (currentUntuk && String(currentUntuk).trim() !== '') lastUntuk = String(currentUntuk);

      const currentNoDok = isFormal ? r[2] : r[1];
      if (currentNoDok && String(currentNoDok).trim() !== '') lastNoDok = String(currentNoDok);

      if (r[0] !== undefined && r[0] !== null && String(r[0]).trim() !== '') {
        lastNo = r[0] as string | number;
      }

      const vol = safeNumber(isFormal ? r[5] : r[6]);
      const hrg = safeNumber(isFormal ? r[8] : r[7]);

      if (vol > 0 && namaB.toLowerCase().trim() !== 'jumlah') {
        const formattedDate = formatDateIndo(lastTglRaw);
        newData.push({
          no: lastNo || newData.length + 1,
          tanggalRaw: formattedDate,
          tanggal: formattedDate,
          nomorBon: lastNoDok || '-',
          tglBon: isFormal ? formatDateIndo(excelDateToDate(r[3])) : '-',
          untuk: lastUntuk || '-',
          vol,
          satuan: isFormal ? String(r[6] || '-') : '-',
          namaBarang: namaB.trim(),
          hargaSatuan: hrg,
          total: vol * hrg,
          tglSerah: isFormal
            ? formatDateIndo(excelDateToDate(r[10])) || formattedDate
            : formattedDate,
          ket: isFormal ? String(r[11] || '-') : '-',
        });
      }
    }
  });

  return newData;
}

export function parseKatalogRows(rows: unknown[][]): KodeBarangItem[] {
  const cleanKB: KodeBarangItem[] = [];
  rows.forEach((r) => {
    if (!Array.isArray(r) || r.length < 2) return;
    const c1 = String(r[1] || '').toUpperCase();
    const c2 = String(r[2] || '').toUpperCase();
    if (c1.includes('KODE') || c2.includes('NAMA')) return;
    if (r[1] && r[2]) {
      cleanKB.push({
        no: (r[0] as string | number) || cleanKB.length + 1,
        kodeBarang: String(r[1] || '-').trim(),
        namaBarang: String(r[2] || '-').trim(),
        satuan: String(r[3] || '-').trim(),
        ket: String(r[4] || '-').trim(),
      });
    }
  });
  return cleanKB;
}

export function parsePemohonRows(
  rows: unknown[][],
  existingList: PemohonItem[] = [],
): PemohonItem[] {
  const newBatch: PemohonItem[] = [];
  let maxId =
    existingList.length > 0 ? Math.max(...existingList.map((p) => Number(p.id) || 0)) : 0;

  rows.forEach((r, idx) => {
    if (idx === 0 || !Array.isArray(r) || !r[0]) return;
    const nama = String(r[0] || '').trim();
    const nip = String(r[1] || '').trim();
    if (nama && !nama.toUpperCase().includes('NAMA')) {
      maxId++;
      newBatch.push({ id: maxId, nama, nip });
    }
  });

  return newBatch;
}

export function generateCaptchaCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function sha256Hex(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
