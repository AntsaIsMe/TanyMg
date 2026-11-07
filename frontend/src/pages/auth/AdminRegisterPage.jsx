/**
 * Inscription administrateur, accessible uniquement par un lien d'invitation.
 *
 * Le lien porte l'administrateur émetteur (`idadmin`) et un jeton à usage
 * unique (`token`). Le jeton est vérifié côté serveur avant d'afficher le
 * formulaire ; un lien expiré, consommé ou incomplet n'affiche jamais le
 * formulaire.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { validateAdminInvite } from '../../api/authApi';
import AuthLayout from '../../components/auth/AuthLayout';
import FormAlert from '../../components/auth/FormAlert';
import SignupForm from '../../components/auth/SignupForm';

const INVALID_MESSAGE = "Ce lien d'invitation n'est plus valide.";
const NETWORK_MESSAGE = 'Impossible de vérifier le lien. Réessayez.';

export default function AdminRegisterPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const idAdmin = searchParams.get('idadmin') ?? '';
  const incomplete = !token || !idAdmin;
  const [status, setStatus] = useState(incomplete ? 'invalid' : 'checking');
  const [message, setMessage] = useState(
    incomplete ? "Ce lien d'invitation est incomplet." : ''
  );
  const [canRetry, setCanRetry] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (incomplete) return undefined;

    let cancelled = false;

    validateAdminInvite(token)
      .then((invite) => {
        if (cancelled) return;

        if (invite.idAdmin !== idAdmin) {
          setStatus('invalid');
          setMessage(INVALID_MESSAGE);
          return;
        }

        setStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;

        const rejected = error?.status === 401 || error?.status === 404;
        setStatus('invalid');
        setMessage(rejected ? INVALID_MESSAGE : NETWORK_MESSAGE);
        setCanRetry(!rejected);
      });

    return () => {
      cancelled = true;
    };
  }, [token, idAdmin, incomplete, attempt]);

  const retry = () => {
    setStatus('checking');
    setMessage('');
    setCanRetry(false);
    setAttempt((current) => current + 1);
  };

  return (
    <AuthLayout asideTitle="Tany MG">
      {status === 'checking' && (
        <>
          <h1 className="text-3xl font-semibold text-primary-strong lg:text-4xl">
            Créer un compte administrateur
          </h1>
          <p
            aria-live="polite"
            aria-busy="true"
            className="mt-6 inline-flex items-center gap-2 text-sm text-gray-600"
          >
            <Loader2
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Vérification du lien…
          </p>
        </>
      )}

      {status === 'invalid' && (
        <>
          <h1 className="text-3xl font-semibold text-primary-strong lg:text-4xl">
            Lien d'invitation
          </h1>
          <FormAlert>{message}</FormAlert>

          <div className="mt-6 flex flex-col gap-3">
            {canRetry && (
              <button
                type="button"
                onClick={retry}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary-strong px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
              >
                Réessayer
              </button>
            )}

            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg border border-primary/30 px-4 py-3.5 text-base font-semibold text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            >
              Retour à la connexion
            </Link>
          </div>
        </>
      )}

      {status === 'ready' && (
        <SignupForm variant="admin" inviteToken={token} />
      )}
    </AuthLayout>
  );
}
