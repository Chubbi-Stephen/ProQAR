export function BottomSheet({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      {/* Sheet */}
      <div className="relative bg-white dark:bg-[#1C1F26] rounded-t-3xl shadow-xl w-full max-w-lg mx-auto safe-bottom animate-[slideUp_0.25s_ease]">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#2D3139]" />
        </div>
        {title && (
          <div className="px-6 pb-2 pt-1 border-b border-[#E5E7EB] dark:border-[#2D3139]">
            <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6]">{title}</h2>
          </div>
        )}
        <div className="px-6 py-4 pb-6 max-h-[80svh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
