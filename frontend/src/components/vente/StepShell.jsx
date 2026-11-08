/**
 * En-tête d'une étape : un titre et une phrase qui dit à quoi sert la saisie.
 * Le titre reçoit le focus au changement d'étape pour les lecteurs d'écran.
 */
export default function StepShell({ title, intent, headingRef, children }) {
  return (
    <section className="space-y-5" aria-labelledby="etape-courante">
      <div className="space-y-1">
        <h2
          id="etape-courante"
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-semibold text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-strong"
        >
          {title}
        </h2>
        {intent && <p className="text-sm text-gray-600">{intent}</p>}
      </div>
      {children}
    </section>
  );
}
