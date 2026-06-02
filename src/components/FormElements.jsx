export function FormField({ label, required, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full px-4 py-3 min-h-[48px] rounded-xl border border-[#E5E7EB] dark:border-[#2D3139] bg-[#F9FAFB] dark:bg-[#0F1117] text-[#111827] dark:text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-[#1A56DB] focus:ring-2 focus:ring-[#1A56DB]/20 transition-all duration-150 text-base ${className}`}
      {...props}
    />
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full px-4 py-3 rounded-xl border border-[#E5E7EB] dark:border-[#2D3139] bg-[#F9FAFB] dark:bg-[#0F1117] text-[#111827] dark:text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-[#1A56DB] focus:ring-2 focus:ring-[#1A56DB]/20 transition-all duration-150 resize-none text-base leading-relaxed ${className}`}
      {...props}
    />
  );
}

export function Button({ children, variant = 'primary', className = '', disabled, ...props }) {
  const base = 'min-h-[48px] px-5 rounded-xl font-semibold text-base transition-all duration-150 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-[#1A56DB] hover:bg-[#1648C0] text-white',
    ghost: 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#0F1117]',
    outline: 'border border-[#E5E7EB] dark:border-[#2D3139] text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F9FAFB] dark:hover:bg-[#0F1117]',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={disabled} {...props}>
      {children}
    </button>
  );
}
