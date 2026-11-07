export default function Select({
  invalid = false,
  className = '',
  children,
  ...props
}) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={`w-full rounded-lg border px-3 py-2 text-primary-strong focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-secondary disabled:text-primary ${invalid ? 'border-danger bg-danger-soft' : 'border-primary bg-bg'} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
