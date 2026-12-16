import { useMemo, useState } from 'react';
import { Printer, Sparkles } from 'lucide-react';
import type {
  DocType,
  KodeBarangItem,
  PemohonItem,
  PenerimaanItem,
  PengeluaranItem,
  SchoolProfile,
} from '../types/logistic';
import {
  computeDocumentRowSpans,
  formatDateIndo,
  getDocumentNumberPair,
  groupDocumentItemsForPrint,
  parseIndoOrIsoDate,
} from '../utils/logisticLogic';

interface FormalDocsViewProps {
  dataP: PenerimaanItem[];
  dataK: PengeluaranItem[];
  dataKode: KodeBarangItem[];
  daftarPemohon: PemohonItem[];
  profile: SchoolProfile;
  logoDinas: string;
  logoSekolah: string;
  hasSeedData?: boolean;
  onStripSeedData?: () => void;
}

export function FormalDocsView({
  dataP,
  dataK,
  dataKode,
  daftarPemohon,
  profile,
  logoDinas,
  logoSekolah,
  hasSeedData = false,
  onStripSeedData,
}: FormalDocsViewProps) {
  const uniqueNoOptions = useMemo(() => {
    const map = new Map<string, { dates: Set<string>; count: number }>();
    for (const k of dataK) {
      const no = String(k.no || '').trim();
      if (!no) continue;
      if (!map.has(no)) {
        map.set(no, { dates: new Set(), count: 0 });
      }
      const entry = map.get(no)!;
      entry.count += 1;
      const tgl = formatDateIndo(k.tanggalRaw || k.tanggal);
      if (tgl && tgl !== '-') entry.dates.add(tgl);
    }
    return Array.from(map.entries())
      .map(([no, info]) => ({
        no,
        datesLabel: Array.from(info.dates).join(' & '),
        count: info.count,
      }))
      .sort((a, b) => (parseInt(a.no, 10) || 0) - (parseInt(b.no, 10) || 0));
  }, [dataK]);

  const uniqueNos = useMemo(() => uniqueNoOptions.map((o) => o.no), [uniqueNoOptions]);

  const [docType, setDocType] = useState<DocType>('npb');
  const [selectedNo, setSelectedNo] = useState<string>(() => uniqueNos[0] || '');
  const [separateMajalah, setSeparateMajalah] = useState<boolean>(true);
  const [selectedPemohonId, setSelectedPemohonId] = useState<string>(() =>
    daftarPemohon[0] ? String(daftarPemohon[0].id) : '',
  );

  const activePemohon = daftarPemohon.find(
    (p) => String(p.id) === String(selectedPemohonId),
  );
  const pemohonNama = activePemohon?.nama || '..........................................';
  const pemohonNip = activePemohon?.nip || '..........................................';

  const effectiveNo = uniqueNos.includes(selectedNo) ? selectedNo : uniqueNos[0] || '';

  const itemGroups = useMemo(() => {
    if (!effectiveNo) return [];
    const filtered = dataK
      .filter((item) => String(item.no) === String(effectiveNo))
      .sort((a, b) => (parseFloat(String(a.no)) || 0) - (parseFloat(String(b.no)) || 0));
    if (filtered.length === 0) return [];
    return separateMajalah ? groupDocumentItemsForPrint(filtered) : [filtered];
  }, [dataK, effectiveNo, separateMajalah]);

  const renderKop = () => (
    <div className="kop-surat">
      <div className="kop-logo-box">
        {logoDinas ? (
          <img src={logoDinas} alt="Logo Dinas" className="kop-logo-img" />
        ) : null}
      </div>
      <div className="kop-text-box">
        <p className="line1">P E M E R I N T A H &nbsp;&nbsp; K A B U P A T E N &nbsp;&nbsp; L E B A K</p>
        <p className="line2">D I N A S &nbsp;&nbsp; P E N D I D I K A N</p>
        <p className="line3">
          {profile.namaSekolah || 'UPTD SATUAN PENDIDIKAN SD NEGERI 1 CEMPAKA'}
        </p>
        <p className="line4">{profile.kecamatan || 'KECAMATAN WARUNGGUNUNG'}</p>
        <p className="akreditasi">Terakreditasi B</p>
        <p className="alamat">
          {profile.alamat ||
            'Kp. Cemplang RT 006/RW 002 Ds. Cempaka Kecamatan Warunggunung Kab. Lebak'}
        </p>
        <p className="kontak">
          NPSN: 20602495 | NSS : 101020304048 | Kode Pos: 42352
        </p>
      </div>
      <div className="kop-logo-box">
        {logoSekolah ? (
          <img src={logoSekolah} alt="Logo Sekolah" className="kop-logo-img" />
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setDocType('npb')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                docType === 'npb' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              NPB (II.I.6)
            </button>
            <button
              type="button"
              onClick={() => setDocType('spb')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                docType === 'spb' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              SPB (II.I.7)
            </button>
            <button
              type="button"
              onClick={() => setDocType('sppb')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                docType === 'sppb' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              SPPB (II.I.8)
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg inline-flex items-center gap-1.5 transition-colors self-start md:self-auto whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen A4</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label
              htmlFor="docNoBuktiSelect"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nomor Bukti Pengeluaran
            </label>
            <select
              id="docNoBuktiSelect"
              value={effectiveNo}
              onChange={(e) => setSelectedNo(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Pilih No. Bukti Pengeluaran --</option>
              {uniqueNoOptions.map((opt) => (
                <option key={opt.no} value={opt.no}>
                  No. Bukti: {opt.no}
                  {opt.datesLabel ? ` — ${opt.datesLabel}` : ''} ({opt.count} item)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="docPemohonSelect"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Pihak Yang Meminta / Pemohon
            </label>
            <select
              id="docPemohonSelect"
              value={selectedPemohonId}
              onChange={(e) => setSelectedPemohonId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Pilih Nama Pemohon --</option>
              {daftarPemohon.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} {p.nip ? `(${p.nip})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={separateMajalah}
              onChange={(e) => setSeparateMajalah(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Pisahkan item Majalah ke lembar cetak tersendiri</span>
          </label>
          {itemGroups.length > 1 && (
            <span className="text-xs text-slate-500 font-mono-num">
              Menampilkan {itemGroups.length} halaman cetak untuk No. Bukti {effectiveNo}
            </span>
          )}
        </div>

        {hasSeedData && onStripSeedData && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs text-amber-800">
              Data contoh awal (mis. <strong>Sapu Ijuk Lantai</strong>) masih aktif dan dapat tercampur dengan data Anda jika memiliki Nomor Bukti yang sama.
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
      </div>

      {/* A4 Preview Container */}
      <div className="overflow-x-auto print-shell">
        {!effectiveNo || itemGroups.length === 0 ? (
          <div className="a4-document flex items-center justify-center">
            <p className="text-slate-500 italic text-sm">
              Silakan pilih Nomor Bukti pengeluaran pada filter di atas.
            </p>
          </div>
        ) : (
          itemGroups.map((groupItems, groupIdx) => {
            const targetDate =
              parseIndoOrIsoDate(groupItems[0]?.tanggalRaw || groupItems[0]?.tanggal) ||
              new Date();
            const tglDoc = formatDateIndo(targetDate);
            const tglSPB = formatDateIndo(new Date(targetDate.getTime() - 86400000));
            const tglSerah =
              groupItems[0]?.tglSerah && groupItems[0].tglSerah !== '-'
                ? groupItems[0].tglSerah
                : tglDoc;
            const { docNumber: docNoStr, baseDocNumber: baseDocNoStr } =
              getDocumentNumberPair(docType, targetDate, effectiveNo);
            const rowSpans = computeDocumentRowSpans(
              groupItems,
              dataP,
              dataK,
              dataKode,
            );

            const kepsekNama =
              profile.kepsekNama || '(..........................................)';
            const kepsekNip =
              profile.kepsekNip || '..........................................';
            const pengurusNama =
              profile.pengurusNama || '(..........................................)';
            const pengurusNip =
              profile.pengurusNip || '..........................................';

            return (
              <div key={`${docType}-${effectiveNo}-${groupIdx}`} className="a4-document">
                <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '10pt' }}>
                  {docType === 'npb'
                    ? 'FORMAT II.I.6'
                    : docType === 'spb'
                      ? 'FORMAT II.I.7'
                      : 'FORMAT II.I.8'}
                </div>

                {renderKop()}

                <div className="doc-title">
                  {docType === 'npb'
                    ? 'NOTA PERMINTAAN BARANG'
                    : docType === 'spb'
                      ? 'SURAT PERMINTAAN BARANG (SPB)'
                      : 'SURAT PERINTAH PENYALURAN BARANG (SPPB)'}
                </div>
                <div className="doc-subtitle">Nomor : {docNoStr}</div>

                {docType === 'npb' ? (
                  <div style={{ marginTop: '16px', fontSize: '11pt', display: 'flex' }}>
                    <div style={{ width: '150px' }}>Pihak Yang meminta</div>
                    <div>: {pemohonNama}</div>
                  </div>
                ) : (
                  <div style={{ marginTop: '14px', fontSize: '11pt' }}>
                    <p>
                      {docType === 'spb'
                        ? 'Dasar Permintaan :'
                        : 'Dasar penyaluran pengeluaran barang :'}
                    </p>
                    <table style={{ border: 'none', width: '100%', marginTop: '4px', fontSize: '11pt' }}>
                      <tbody>
                        <tr>
                          <td width="20">a.</td>
                          <td width="160">Nomor</td>
                          <td>: {baseDocNoStr || docNoStr}</td>
                        </tr>
                        <tr>
                          <td>b.</td>
                          <td>Tanggal</td>
                          <td>: {tglSPB}</td>
                        </tr>
                        <tr>
                          <td>c.</td>
                          <td>Pihak yang meminta</td>
                          <td>: {pemohonNama}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {docType === 'npb' && (
                  <table className="formal-table" style={{ marginTop: '14px' }}>
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>No</th>
                        <th>Spesifikasi / Nama Barang</th>
                        <th style={{ width: '80px' }}>Jumlah</th>
                        <th style={{ width: '85px' }}>Satuan Barang</th>
                        <th style={{ width: '115px' }}>Keperluan</th>
                        <th style={{ width: '115px' }}>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowSpans.map((row) => (
                        <tr key={row.index}>
                          <td style={{ textAlign: 'center' }}>{row.index}</td>
                          {row.namaSpan > 0 && (
                            <td rowSpan={row.namaSpan} style={{ verticalAlign: 'middle' }}>
                              {row.item.namaBarang}
                            </td>
                          )}
                          <td style={{ textAlign: 'center' }}>{row.item.vol}</td>
                          <td style={{ textAlign: 'center' }}>{row.item.satuan}</td>
                          {row.keperluanSpan > 0 && (
                            <td
                              rowSpan={row.keperluanSpan}
                              style={{ verticalAlign: 'middle', textAlign: 'center' }}
                            >
                              {row.keperluan}
                            </td>
                          )}
                          {row.keteranganSpan > 0 && (
                            <td
                              rowSpan={row.keteranganSpan}
                              style={{ verticalAlign: 'middle', textAlign: 'center' }}
                            >
                              {row.keterangan}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {docType === 'spb' && (
                  <table
                    className="formal-table"
                    style={{ marginTop: '14px', fontSize: '8.5pt' }}
                  >
                    <thead>
                      <tr>
                        <th rowSpan={2} style={{ width: '25px' }}>No.</th>
                        <th rowSpan={2} style={{ width: '78px' }}>Kode Barang</th>
                        <th rowSpan={2}>Spesifikasi Nama Barang</th>
                        <th rowSpan={2} style={{ width: '55px' }}>NUSP</th>
                        <th colSpan={2}>Pengajuan Permintaan</th>
                        <th colSpan={2}>Informasi Sisa Persediaan</th>
                        <th colSpan={2}>Usulan Persetujuan</th>
                        <th rowSpan={2} style={{ width: '65px' }}>Keperluan</th>
                        <th rowSpan={2} style={{ width: '58px' }}>Ket.</th>
                      </tr>
                      <tr>
                        <th style={{ width: '36px' }}>Jml</th>
                        <th style={{ width: '40px' }}>Sat</th>
                        <th style={{ width: '36px' }}>Jml</th>
                        <th style={{ width: '40px' }}>Sat</th>
                        <th style={{ width: '36px' }}>Jml</th>
                        <th style={{ width: '40px' }}>Sat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowSpans.map((row) => (
                        <tr key={row.index}>
                          <td style={{ textAlign: 'center' }}>{row.index}</td>
                          {row.namaSpan > 0 && (
                            <>
                              <td
                                rowSpan={row.namaSpan}
                                style={{
                                  verticalAlign: 'middle',
                                  textAlign: 'center',
                                  fontWeight: 600,
                                }}
                              >
                                {row.kodeBarang}
                              </td>
                              <td rowSpan={row.namaSpan} style={{ verticalAlign: 'middle' }}>
                                {row.item.namaBarang}
                              </td>
                              <td
                                rowSpan={row.namaSpan}
                                style={{ verticalAlign: 'middle', textAlign: 'center' }}
                              >
                                {row.item.nusp || '-'}
                              </td>
                            </>
                          )}
                          <td style={{ textAlign: 'center' }}>{row.item.vol}</td>
                          <td style={{ textAlign: 'center' }}>{row.item.satuan}</td>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                            {row.sisaStok}
                          </td>
                          <td style={{ textAlign: 'center' }}>{row.item.satuan}</td>
                          <td style={{ textAlign: 'center' }}>{row.item.vol}</td>
                          <td style={{ textAlign: 'center' }}>{row.item.satuan}</td>
                          {row.keperluanSpan > 0 && (
                            <td
                              rowSpan={row.keperluanSpan}
                              style={{ verticalAlign: 'middle', textAlign: 'center' }}
                            >
                              {row.keperluan}
                            </td>
                          )}
                          {row.keteranganSpan > 0 && (
                            <td
                              rowSpan={row.keteranganSpan}
                              style={{ verticalAlign: 'middle', textAlign: 'center' }}
                            >
                              {row.keterangan}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {docType === 'sppb' && (
                  <table className="formal-table" style={{ marginTop: '14px' }}>
                    <thead>
                      <tr>
                        <th rowSpan={2} style={{ width: '35px' }}>No.</th>
                        <th rowSpan={2} style={{ width: '100px' }}>Kode Barang</th>
                        <th rowSpan={2}>Nama Barang</th>
                        <th rowSpan={2}>Spesifikasi Nama Barang</th>
                        <th colSpan={2}>Persetujuan Pengeluaran</th>
                        <th rowSpan={2} style={{ width: '95px' }}>Ket</th>
                      </tr>
                      <tr>
                        <th style={{ width: '60px' }}>Jumlah</th>
                        <th style={{ width: '75px' }}>Satuan Barang</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowSpans.map((row) => (
                        <tr key={row.index}>
                          <td style={{ textAlign: 'center' }}>{row.index}</td>
                          {row.namaSpan > 0 && (
                            <>
                              <td
                                rowSpan={row.namaSpan}
                                style={{
                                  verticalAlign: 'middle',
                                  textAlign: 'center',
                                  fontWeight: 600,
                                }}
                              >
                                {row.kodeBarang}
                              </td>
                              <td rowSpan={row.namaSpan} style={{ verticalAlign: 'middle' }}>
                                {row.item.namaBarang}
                              </td>
                              <td rowSpan={row.namaSpan} style={{ verticalAlign: 'middle' }}>
                                {row.item.namaBarang}
                              </td>
                            </>
                          )}
                          <td style={{ textAlign: 'center' }}>{row.item.vol}</td>
                          <td style={{ textAlign: 'center' }}>{row.item.satuan}</td>
                          {row.keperluanSpan > 0 && (
                            <td
                              rowSpan={row.keperluanSpan}
                              style={{ verticalAlign: 'middle', textAlign: 'center' }}
                            >
                              {row.keperluan}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div className="signature-section">
                  <div className="sig-grid">
                    <div>
                      <p>Mengetahui,</p>
                      <p>Kepala SDN 1 Cempaka</p>
                      <div className="sig-box" />
                      <p style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                        {kepsekNama}
                      </p>
                      <p>NIP. {kepsekNip}</p>
                    </div>
                    {docType === 'spb' ? (
                      <div>
                        <p>&nbsp;</p>
                        <p>Pemohon,</p>
                        <div className="sig-box" />
                        <p style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                          {pemohonNama}
                        </p>
                        <p>NIP. {pemohonNip}</p>
                      </div>
                    ) : (
                      <div>
                        <p>
                          Warunggunung, {docType === 'sppb' ? tglSerah : tglDoc}
                        </p>
                        <p>Pengurus Barang,</p>
                        <div className="sig-box" />
                        <p style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                          {pengurusNama}
                        </p>
                        <p>NIP. {pengurusNip}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
