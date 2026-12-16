import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage } from '../types/logistic';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const tone = {
          success: {
            ring: 'border-emerald-200 bg-white text-slate-900',
            iconColor: 'text-emerald-600',
            label: 'Berhasil',
            Icon: CheckCircle2,
          },
          error: {
            ring: 'border-red-200 bg-white text-slate-900',
            iconColor: 'text-red-600',
            label: 'Gagal',
            Icon: XCircle,
          },
          warning: {
            ring: 'border-amber-200 bg-white text-slate-900',
            iconColor: 'text-amber-600',
            label: 'Peringatan',
            Icon: AlertTriangle,
          },
          info: {
            ring: 'border-blue-200 bg-white text-slate-900',
            iconColor: 'text-blue-600',
            label: 'Informasi',
            Icon: Info,
          },
        }[toast.type];

        const IconComponent = tone.Icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all ${tone.ring}`}
          >
            <IconComponent className={`w-5 h-5 shrink-0 mt-0.5 ${tone.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-500">{tone.label}</p>
              <p className="text-sm font-medium text-slate-800 whitespace-pre-line break-words">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
