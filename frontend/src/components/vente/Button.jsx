const VARIANTS = {
  primary: 'bg-primary text-bg hover:bg-primary-strong',
  outline: 'border border-primary bg-bg text-primary-strong hover:bg-secondary',
};

export default function Button({
  variant = 'primary',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`rounded-lg px-4 py-2 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-strong disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
