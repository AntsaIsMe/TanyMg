/**
 * Fond commun de l'application : blanc et bulles `secondary` qui dérivent
 * lentement. Purement décoratif, il reste derrière toutes les pages et ne
 * capte aucun clic. Le mouvement est coupé par `prefers-reduced-motion`.
 */
const BUBBLES = [
  { className: 'size-72 -left-24 -top-24', delay: '0s', duration: '14s' },
  { className: 'size-96 right-[-6rem] top-1/4', delay: '2s', duration: '17s' },
  { className: 'size-56 bottom-[-4rem] left-1/4', delay: '4s', duration: '12s' },
  { className: 'size-40 right-1/4 top-[-3rem]', delay: '1s', duration: '10s' },
  { className: 'size-64 right-[-4rem] bottom-[-5rem]', delay: '3s', duration: '15s' },
  { className: 'size-32 left-[12%] top-[45%]', delay: '5s', duration: '11s' },
];

export default function AppBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg"
    >
      {BUBBLES.map((bubble) => (
        <span
          key={bubble.className}
          className={`bubble-drift absolute rounded-full bg-secondary ${bubble.className}`}
          style={{ animationDelay: bubble.delay, animationDuration: bubble.duration }}
        />
      ))}
    </div>
  );
}
