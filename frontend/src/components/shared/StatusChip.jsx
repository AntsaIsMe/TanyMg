const TONES = {
  success: 'border-primary/30 bg-secondary text-primary-strong',
  neutral: 'border-gray-200 bg-gray-50 text-gray-700',
  danger: 'border-danger/30 bg-danger-soft text-danger',
};

/** Pastille de statut réelle : elle ne sert que lorsqu'il y a un état à nommer. */
export default function StatusChip({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
