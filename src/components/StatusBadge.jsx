export function StatusBadge({ status }) {
  const map = {
    open: { label: 'Open', classes: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
    resolved: { label: 'Resolved', classes: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
    closed: { label: 'Closed', classes: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
  };
  const { label, classes } = map[status] || map.open;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
}
