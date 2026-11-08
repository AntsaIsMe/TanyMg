export default function VenteInfoRow({
  label,
  children,
  mono = false,
  truncate = false,
}) {
  return (
    <div className="flex justify-between gap-3 text-gray-700">
      <dt className="font-medium text-gray-900">{label}</dt>
      <dd
        className={`text-right ${mono ? 'font-mono text-gray-900' : ''} ${
          truncate ? 'truncate' : ''
        }`}
      >
        {children}
      </dd>
    </div>
  );
}
