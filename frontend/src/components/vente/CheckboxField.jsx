export default function CheckboxField({ id, label, checked, onChange, ...props }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-primary-strong">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
