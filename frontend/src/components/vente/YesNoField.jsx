export default function YesNoField({ name, label, value, onChange, error }) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium text-primary-strong">
        {label} <span className="text-danger" aria-hidden="true">*</span>
      </legend>
      <div className="flex gap-3">
        {['oui', 'non'].map((v) => (
          <label
            key={v}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-primary-strong ${value === v ? 'border-primary-strong bg-secondary font-medium' : 'border-primary bg-bg'}`}
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              onChange={() => onChange(name, v)}
              className="accent-primary"
            />
            {v === 'oui' ? 'Oui' : 'Non'}
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
