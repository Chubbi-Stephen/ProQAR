import { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../stores/toastStore';

const icons = {
  success: <CheckCircle size={18} className="text-emerald-500 shrink-0" />,
  error: <AlertCircle size={18} className="text-red-500 shrink-0" />,
  info: <Info size={18} className="text-blue-500 shrink-0" />,
};

function Toast({ id, message, type }) {
  const removeToast = useToastStore((s) => s.removeToast);
  return (
    <div
      className="flex items-center gap-3 bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-xl px-4 py-3 shadow-sm animate-[slideUp_0.2s_ease] max-w-sm w-full"
      role="alert"
    >
      {icons[type] || icons.info}
      <p className="text-sm text-[#111827] dark:text-[#F3F4F6] flex-1 leading-snug">{message}</p>
      <button
        onClick={() => removeToast(id)}
        className="text-[#9CA3AF] hover:text-[#6B7280] transition-colors p-1 rounded-lg -mr-1"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[999] flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-md">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto w-full">
          <Toast {...t} />
        </div>
      ))}
    </div>
  );
}
