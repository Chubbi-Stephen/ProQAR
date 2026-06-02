import { ArrowLeft } from 'lucide-react';

export function Header({ title, onBack, right, subtitle }) {
  return (
    <header className="flex items-center gap-3 px-4 py-4 bg-white dark:bg-[#1C1F26] border-b border-[#E5E7EB] dark:border-[#2D3139] sticky top-0 z-10">
      {onBack && (
        <button
          onClick={onBack}
          className="min-w-[48px] min-h-[48px] flex items-center justify-center -ml-2 rounded-xl text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F9FAFB] dark:hover:bg-[#0F1117] transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft size={22} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6] truncate leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] truncate">{subtitle}</p>
        )}
      </div>
      {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
    </header>
  );
}
