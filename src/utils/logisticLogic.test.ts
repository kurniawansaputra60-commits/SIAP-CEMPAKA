import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cariKodeBarang,
  computeDashboardMetrics,
  computeDocumentRowSpans,
  computeInventorySummary,
  formatDateIndo,
  formatDateISO,
  generateDocNumber,
  getDocumentNumberPair,
  getStokSisa,
  groupDocumentItemsForPrint,
  parseKatalogRows,
  parsePemohonRows,
  parsePenerimaanRows,
  parsePengeluaranRows,
} from './logisticLogic';
import {
  SEED_KODE_BARANG,
  SEED_PENERIMAAN,
  SEED_PENGELUARAN,
  hasSeedTransactions,
  stripSeedTransactions,
} from './seedData';

test('formatDateIndo & formatDateISO handle ISO and Indonesian dates cleanly', () => {
  assert.equal(formatDateIndo('2026-05-30'), '30 Mei 2026');
  assert.equal(formatDateIndo('12 Januari 2026'), '12 Januari 2026');
  assert.equal(formatDateIndo('-'), '-');
  assert.equal(formatDateISO('30 Mei 2026'), '2026-05-30');
  assert.equal(formatDateISO('2026-01-12'), '2026-01-12');
});

test('cariKodeBarang matches exact and partial normalized item names', () => {
  assert.equal(
    cariKodeBarang('Kertas HVS A4 80gr', SEED_KODE_BARANG),
    '1.1.7.01.03.01.001.0001',
  );
  assert.equal(
    cariKodeBarang('kertas hvs a4', SEED_KODE_BARANG),
    '1.1.7.01.03.01.001.0001',
  );
  assert.equal(cariKodeBarang('Barang Tidak Ada', SEED_KODE_BARANG), '-');
});

test('getStokSisa and computeInventorySummary calculate remaining stock and status', () => {
  assert.equal(
    getStokSisa('Kertas HVS A4 80gr', SEED_PENERIMAAN, SEED_PENGELUARAN),
    17,
  );
  assert.equal(
    getStokSisa('Spidol Whiteboard Snowman', SEED_PENERIMAAN, SEED_PENGELUARAN),
    4,
  );

  const summary = computeInventorySummary(
    SEED_PENERIMAAN,
    SEED_PENGELUARAN,
    SEED_KODE_BARANG,
  );
  const spidol = summary.find((s) => s.namaBarang === 'Spidol Whiteboard Snowman');
  assert.ok(spidol);
  assert.equal(spidol.sisaStok, 4);
  assert.equal(spidol.status, 'menipis');

  const kertas = summary.find((s) => s.namaBarang === 'Kertas HVS A4 80gr');
  assert.ok(kertas);
  assert.equal(kertas.sisaStok, 17);
  assert.equal(kertas.status, 'aman');
});

test('computeDashboardMetrics totals inflow, outflow, and remaining asset value', () => {
  const metrics = computeDashboardMetrics(
    SEED_PENERIMAAN,
    SEED_PENGELUARAN,
    SEED_KODE_BARANG,
  );
  assert.equal(metrics.totalMasukRupiah, 4360000);
  assert.equal(metrics.totalKeluarRupiah, 1799000);
  assert.equal(metrics.saldoAsetRupiah, 2561000);
  assert.equal(metrics.varianBarangCount, 6);
  assert.equal(metrics.criticalCount, 3); // Spidol (4), Tinta (3), Sapu (4)
});

test('generateDocNumber and getDocumentNumberPair build linked NPB/SPB/SPPB numbers', () => {
  const dateJan = new Date(2026, 0, 20);
  const num = generateDocNumber('npb', new Date(2026, 4, 30), 1);
  assert.equal(num, '000.2.3.1/001-NPB/SDN.1.CMPK/V/2026');

  const npbPair = getDocumentNumberPair('npb', dateJan, 1);
  assert.equal(npbPair.docNumber, '000.2.3.1/001-NPB/SDN.1.CMPK/I/2026');
  assert.equal(npbPair.baseDocNumber, null);

  const spbPair = getDocumentNumberPair('spb', dateJan, 1);
  assert.equal(spbPair.docNumber, '000.2.3.1/001-SPB/SDN.1.CMPK/I/2026');
  assert.equal(spbPair.baseDocNumber, '000.2.3.1/001-NPB/SDN.1.CMPK/I/2026');

  const sppbPair = getDocumentNumberPair('sppb', dateJan, 1);
  assert.equal(sppbPair.docNumber, '000.2.3.1/001-SPPB/SDN.1.CMPK/I/2026');
  assert.equal(sppbPair.baseDocNumber, '000.2.3.1/001-SPB/SDN.1.CMPK/I/2026');
});

test('computeDocumentRowSpans merges consecutive identical item names and notes', () => {
  const items = [
    { ...SEED_PENGELUARAN[0], ket: 'KBM' },
    { ...SEED_PENGELUARAN[0], vol: 2, ket: 'KBM' },
    { ...SEED_PENGELUARAN[1], ket: 'KBM' },
  ];
  const spans = computeDocumentRowSpans(
    items,
    SEED_PENERIMAAN,
    SEED_PENGELUARAN,
    SEED_KODE_BARANG,
  );
  assert.equal(spans[0].namaSpan, 2);
  assert.equal(spans[1].namaSpan, 0);
  assert.equal(spans[2].namaSpan, 1);
  assert.equal(spans[0].keperluanSpan, 3);
  assert.equal(spans[1].keperluanSpan, 0);
});

test('groupDocumentItemsForPrint separates MAJALAH items into dedicated print groups', () => {
  const mixed = [
    { ...SEED_PENGELUARAN[0], namaBarang: 'Kertas HVS A4 80gr' },
    { ...SEED_PENGELUARAN[1], namaBarang: 'MAJALAH BOBO EDISI 1' },
    { ...SEED_PENGELUARAN[2], namaBarang: 'MAJALAH EDUKASI' },
  ];
  const groups = groupDocumentItemsForPrint(mixed);
  assert.equal(groups.length, 3);
  assert.equal(groups[0][0].namaBarang, 'Kertas HVS A4 80gr');
});

test('Excel row parsers extract Penerimaan, Pengeluaran, Katalog, and Pemohon rows', () => {
  const pRows = parsePenerimaanRows([
    ['No', 'Tanggal', 'Dari', 'SPK', 'No Dok', 'Tgl Dok', 'Vol', 'Satuan', 'Nama Barang', 'Harga', 'Total', 'Bukti', 'Ket'],
    [1, '2026-03-01', 'Toko A', 'SPK-1', 'DOC-1', '2026-03-01', 10, 'Rim', 'Kertas A4', 50000, 500000, 'Kwitansi', 'BOS'],
  ]);
  assert.equal(pRows.length, 1);
  assert.equal(pRows[0].total, 500000);

  const kRows = parsePengeluaranRows([
    ['No', 'Tanggal', 'No Bon', 'Tgl Bon', 'Untuk', 'Vol', 'Satuan', 'Nama Barang', 'Harga', 'Total', 'Tgl Serah', 'Ket'],
    [1, '2026-03-05', 'BON-1', '2026-03-05', 'TU', 3, 'Rim', 'Kertas A4', 50000, 150000, '2026-03-05', 'Rutin'],
  ]);
  assert.equal(kRows.length, 1);
  assert.equal(kRows[0].total, 150000);

  const kbRows = parseKatalogRows([
    ['No', 'Kode Barang', 'Nama Barang', 'Satuan', 'Keterangan'],
    [1, '1.1.7.01', 'Kertas A4', 'Rim', 'ATK'],
  ]);
  assert.equal(kbRows.length, 1);
  assert.equal(kbRows[0].kodeBarang, '1.1.7.01');

  const pemRows = parsePemohonRows([
    ['Nama', 'NIP'],
    ['Budi Santoso', '19800101'],
  ]);
  assert.equal(pemRows.length, 1);
  assert.equal(pemRows[0].id, 1);
});

test('hasSeedTransactions and stripSeedTransactions remove dummy seed rows while keeping real data', () => {
  const customP = [
    {
      ...SEED_PENERIMAAN[0],
      nomorDok: '009/FAK/REAL/2026',
      namaBarang: 'Majalah Suara Guru Lebak',
      tanggalRaw: '20 Januari 2026',
    },
  ];
  const customK = [
    {
      ...SEED_PENGELUARAN[3],
      nomorBon: 'BON-REAL-003/2026',
      namaBarang: 'Majalah Suara Guru Lebak',
      tanggalRaw: '24 Januari 2026',
    },
  ];

  const mixedP = [...SEED_PENERIMAAN, ...customP];
  const mixedK = [...SEED_PENGELUARAN, ...customK];

  assert.equal(hasSeedTransactions(mixedP, mixedK), true);

  const { cleanP, cleanK } = stripSeedTransactions(mixedP, mixedK);
  assert.equal(cleanP.length, 1);
  assert.equal(cleanP[0].namaBarang, 'Majalah Suara Guru Lebak');
  assert.equal(cleanK.length, 1);
  assert.equal(cleanK[0].namaBarang, 'Majalah Suara Guru Lebak');
  assert.equal(hasSeedTransactions(cleanP, cleanK), false);
});

