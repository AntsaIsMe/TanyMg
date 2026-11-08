import { CARD } from '../../../pages/profile/profileStyles';

export default function VenteSection({
  title,
  children,
  className = '',
  borderedTitle = true,
}) {
  return (
    <section className={`${CARD} ${className}`}>
      <h2
        className={`mb-3 text-base font-semibold text-primary-strong ${
          borderedTitle ? 'border-b border-primary/10 pb-1' : ''
        }`}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
