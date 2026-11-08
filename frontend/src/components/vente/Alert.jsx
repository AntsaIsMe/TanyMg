import { CircleAlert, CircleCheck } from 'lucide-react';

const TONES = {
  danger: {
    box: 'border-danger/40 bg-danger-soft text-danger',
    icon: CircleAlert,
  },
  success: {
    box: 'border-primary/40 bg-secondary text-primary-strong',
    icon: CircleCheck,
  },
};

export default function Alert({ tone = 'danger', title, children }) {
  const config = TONES[tone] ?? TONES.danger;
  const Icon = config.icon;

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`rise-in flex gap-3 rounded-lg border p-4 ${config.box}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <p className="text-sm">{children}</p>}
      </div>
    </div>
  );
}
