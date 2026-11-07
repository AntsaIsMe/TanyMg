export default function StepIndicator({ steps, current }) {
  return (
    <ol className="flex gap-2" aria-label="Progression du formulaire">
      {steps.map((title, i) => (
        <li key={title} className="flex-1 space-y-1" aria-current={i === current ? 'step' : undefined}>
          <span className={`block h-2 rounded-full border border-primary ${i <= current ? 'bg-primary' : 'bg-bg'}`} />
          <span className={`block text-xs ${i === current ? 'font-semibold text-primary-strong' : 'text-primary'}`}>
            {i + 1}. {title}
          </span>
        </li>
      ))}
    </ol>
  );
}
