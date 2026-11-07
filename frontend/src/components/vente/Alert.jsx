const TONES = {
  danger: 'border-danger bg-danger-soft text-danger',
  success: 'border-primary bg-secondary text-primary-strong',
};

export default function Alert({ tone = 'danger', title, children }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-lg border p-4 ${TONES[tone]}`}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <p className="text-sm">{children}</p>}
    </div>
  );
}
