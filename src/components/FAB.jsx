export function FAB({ onClick, icon, label, className = '' }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#1A56DB] hover:bg-[#1648C0] active:scale-95 text-white shadow-lg flex items-center justify-center transition-all duration-150 z-20 ${className}`}
    >
      {icon}
    </button>
  );
}
