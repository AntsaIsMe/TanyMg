export default function Textarea({
  invalid = false,
  className = '',
  rows = 3,
  ...props
}) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={`w-full rounded-lg border px-3 py-2 text-primary-strong placeholder:text-primary focus:outline-none focus:ring-2 focus:ring-primary ${invalid ? 'border-danger bg-danger-soft' : 'border-primary bg-bg'} ${className}`}
      {...props}
    />
  );
}
