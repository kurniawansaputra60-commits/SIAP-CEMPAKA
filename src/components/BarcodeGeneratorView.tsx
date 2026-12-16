import { useEffect, useRef, useState, type FormEvent } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { Plus, Printer, Trash2, X } from 'lucide-react';
import type {
  BarcodeLabelItem,
  BarcodeSize,
  BarcodeType,
  KodeBarangItem,
  ToastType,
} from '../types/logistic';

interface BarcodeCardProps {
  label: BarcodeLabelItem;
  onRemove: (id: string) => void;
}

function BarcodeCard({ label, onRemove }: BarcodeCardProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (label.type === 'barcode' && svgRef.current) {
      let optimalWidth = 1.3;
      if (label.code.length > 20) optimalWidth = 0.85;
      else if (label.code.length > 15) optimalWidth = 1.05;
      if (label.size === 'size-3x15') optimalWidth = 0.75;

      try {
        JsBarcode(svgRef.current, label.code, {
          format: 'CODE128',
          width: optimalWidth,
          height: label.size === 'size-3x15' ? 28 : 42,
          displayValue: false,
          margin: 4,
          background: '#ffffff',
        });
      } catch {
        // Ignore invalid characters gracefully
      }
    } else if (label.type === 'qrcode') {
      const px = label.size === 'size-3x15' ? 48 : 68;
      QRCode.toDataURL(label.code, {
        width: px,
        margin: 1,
        errorCorrectionLevel: 'H',
      })
        .then((url) => setQrUrl(url))
        .catch(() => setQrUrl(''));
    }
  }, [label]);

  return (
    <div className={`barcode-card ${label.size}`}>
      <span className="label-header text-[7px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 w-full text-center pb-0.5">
        SDN 1 CEMPAKA - LOGISTIK
      </span>

      <span className="barcode-name text-[9px] font-bold uppercase text-center my-0.5 leading-tight text-slate-800 line-clamp-1">
        {label.name}
      </span>

      <div className="flex justify-center w-full flex-1 items-center overflow-hidden">
        {label.type === 'barcode' && (
          <svg ref={svgRef} className="max-w-full max-h-full" />
        )}
        {label.type === 'qrcode' && qrUrl && (
          <img
            src={qrUrl}
            alt={`QR ${label.name}`}
            className="max-h-full w-auto object-contain"
          />
        )}
        {label.type === 'libre' && (
          <span className="font-barcode text-4xl text-black leading-none text-center w-full">
            {label.code}
          </span>
        )}
      </div>

      <span className="barcode-code-text text-[7.5px] font-semibold font-mono-num text-slate-500 bg-slate-50 px-1.5 rounded">
        {label.code}
      </span>

      <button
        type="button"
        onClick={() => onRemove(label.id)}
        aria-label={`Hapus label ${label.name}`}
        className="no-print absolute top-0 right-0 bg-red-500 hover:bg-red-600 text-white w-4 h-4 rounded-bl flex items-center justify-center transition-colors"
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </div>
  );
}

interface BarcodeGeneratorViewProps {
  dataKode: KodeBarangItem[];
  barcodes: BarcodeLabelItem[];
  onSetBarcodes: (next: BarcodeLabelItem[]) => void;
  onToast: (message: string, type: ToastType) => void;
}

export function BarcodeGeneratorView({
  dataKode,
  barcodes,
  onSetBarcodes,
  onToast,
}: BarcodeGeneratorViewProps) {
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [itemName, setItemName] = useState('');
  const [itemCode, setItemCode] = useState('');
  const [labelType, setLabelType] = useState<BarcodeType>('barcode');
  const [labelSize, setLabelSize] = useState<BarcodeSize>('size-5x2');
  const [masterSearch, setMasterSearch] = useState('');

  const sortedMaster = [...dataKode]
    .sort((a, b) => (a.namaBarang || '').localeCompare(b.namaBarang || ''))
    .filter((item) => {
      const q = masterSearch.toLowerCase().trim();
      if (!q) return true;
      return (
        item.namaBarang.toLowerCase().includes(q) ||
        item.kodeBarang.toLowerCase().includes(q)
      );
    });

  const toggleMasterCode = (kode: string) => {
    setSelectedCodes((prev) =>
      prev.includes(kode) ? prev.filter((k) => k !== kode) : [...prev, kode],
    );
  };

  const handleAddSelectedMaster = () => {
    if (selectedCodes.length === 0) {
      onToast('Pilih minimal satu barang dari Master Barang.', 'warning');
      return;
    }

    const added: BarcodeLabelItem[] = selectedCodes.map((kode, idx) => {
      const item = dataKode.find((d) => d.kodeBarang === kode);
      return {
        id: `bc-${Date.now()}-${idx}`,
        name: item?.namaBarang || kode,
        code: kode,
        type: labelType,
        size: labelSize,
      };
    });

    onSetBarcodes([...barcodes, ...added]);
    setSelectedCodes([]);
    onToast(`${added.length} label barcode berhasil ditambahkan.`, 'success');
  };

  const handleAddManual = (e: FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !itemCode.trim()) {
      onToast('Mohon isi Nama Barang dan Kode Barang.', 'warning');
      return;
    }
    const nextItem: BarcodeLabelItem = {
      id: `bc-${Date.now()}`,
      name: itemName.trim(),
      code: itemCode.trim(),
      type: labelType,
      size: labelSize,
    };
    onSetBarcodes([...barcodes, nextItem]);
    setItemName('');
    setItemCode('');
    onToast('Label barcode ditambahkan ke pratinjau cetak.', 'success');
  };

  const handleClearAll = () => {
    if (barcodes.length === 0) return;
    onSetBarcodes([]);
    onToast('Semua daftar label barcode telah dikosongkan.', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 no-print">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pembuat Label Barcode & QR Code SIAP
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih dari Master Katalog Barang atau masukkan kode manual untuk dicetak.
          </p>
        </div>

        {/* Master Barang Selection */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label
              htmlFor="masterBarcodeSearch"
              className="text-xs font-bold text-slate-800"
            >
              Pilih dari Master Barang ({dataKode.length} item)
            </label>
            <input
              id="masterBarcodeSearch"
              type="text"
              value={masterSearch}
              onChange={(e) => setMasterSearch(e.target.value)}
              placeholder="Filter katalog..."
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="max-h-44 overflow-y-auto bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {sortedMaster.length === 0 ? (
              <p className="text-xs text-slate-400 italic p-3">
                Data katalog barang belum tersedia.
              </p>
            ) : (
              sortedMaster.map((item) => {
                const checked = selectedCodes.includes(item.kodeBarang);
                return (
                  <label
                    key={`${item.kodeBarang}-${item.namaBarang}`}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMasterCode(item.kodeBarang)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {item.namaBarang}
                      </p>
                      <p className="text-[11px] font-mono-num text-slate-500">
                        {item.kodeBarang}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={handleAddSelectedMaster}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Tambahkan Barcode yang Dipilih ({selectedCodes.length})
          </button>
        </div>

        {/* Manual Form */}
        <form onSubmit={handleAddManual} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="manualBarcodeName"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Barang (Label)
              </label>
              <input
                id="manualBarcodeName"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Contoh: Kertas A4 80gr"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="manualBarcodeCode"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kode Barang
              </label>
              <input
                id="manualBarcodeCode"
                type="text"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                placeholder="1.1.7.01.03.01.003.0001"
                className="w-full px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="barcodeTypeSelect"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Tipe Kode
              </label>
              <select
                id="barcodeTypeSelect"
                value={labelType}
                onChange={(e) => setLabelType(e.target.value as BarcodeType)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="barcode">Barcode (CODE128)</option>
                <option value="qrcode">QR Code</option>
                <option value="libre">Libre Barcode 128 (Font)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="barcodeSizeSelect"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Ukuran Label
              </label>
              <select
                id="barcodeSizeSelect"
                value={labelSize}
                onChange={(e) => setLabelSize(e.target.value as BarcodeSize)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="size-5x2">5 x 2 cm (Standar)</option>
                <option value="size-3x15">3 x 1.5 cm (Kecil)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambahkan</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Semua</span>
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>Kosongkan</span>
            </button>
          </div>
        </form>
      </div>

      {/* Preview Cetak */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 no-print">
          <div className="h-px bg-slate-200 flex-1" />
          <span className="text-xs font-semibold text-slate-500">
            Pratinjau Cetak ({barcodes.length} label)
          </span>
          <div className="h-px bg-slate-200 flex-1" />
        </div>

        <div className="barcode-print-area bg-slate-100 border border-slate-200 rounded-xl p-6 min-h-[200px] flex flex-wrap gap-3 justify-center">
          {barcodes.length === 0 ? (
            <p className="text-sm text-slate-500 self-center">
              Belum ada label barcode. Tambahkan dari Master Barang atau form manual.
            </p>
          ) : (
            barcodes.map((label) => (
              <BarcodeCard
                key={label.id}
                label={label}
                onRemove={(id) =>
                  onSetBarcodes(barcodes.filter((item) => item.id !== id))
                }
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
