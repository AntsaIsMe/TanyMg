import { Link } from 'react-router-dom';
import { CARD, PRIMARY_BUTTON } from '../../pages/profile/profileStyles';

export default function AccessRestreint({ message }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <section className={CARD}>
        <h1 className="text-xl font-semibold text-primary-strong">
          Accès restreint
        </h1>
        <p className="mt-2 text-sm text-gray-700">{message}</p>
        <Link to="/" className={`${PRIMARY_BUTTON} mt-4`}>
          Retour à l'accueil
        </Link>
      </section>
    </div>
  );
}
