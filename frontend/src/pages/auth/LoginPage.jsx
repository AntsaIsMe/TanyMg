/**
 * Connexion.
 *
 * Le numéro de téléphone est mis en forme à la saisie mais envoyé en dix
 * chiffres. En cas d'inscription réussie, un message est affiché via
 * `location.state.notice`.
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/authContext';
import AuthLayout from '../../components/auth/AuthLayout';
import FormAlert from '../../components/auth/FormAlert';
import FormField from '../../components/auth/FormField';
import PasswordField from '../../components/auth/PasswordField';
import { formatPhone, isValidPhone, normalizePhone } from '../../services/phoneService';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const notice = location.state?.notice ?? '';
  const [numero, setNumero] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!isValidPhone(normalizePhone(numero))) {
      next.numero = 'Entrez un numéro valide (ex. 034 12 345 67).';
    }
    if (password.length < 6) {
      next.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const next = validate();
    setErrors(next);
    setSubmitError('');
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await signIn({ numero: normalizePhone(numero), password });
      navigate('/', { replace: true });
    } catch (error) {
      setSubmitError(
        error.status === 401
          ? 'Numéro ou mot de passe incorrect.'
          : error.message || 'Connexion impossible. Réessayez.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout asideTitle="Content de vous revoir.">
      <h1 className="text-3xl font-semibold text-primary-strong lg:text-4xl">
        Connexion
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Utilisez votre numéro de téléphone et votre mot de passe.
      </p>

      <FormAlert tone="success">{notice}</FormAlert>
      <FormAlert>{submitError}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <FormField
          id="numero"
          type="tel"
          inputMode="tel"
          label="Numéro de téléphone"
          value={numero}
          onChange={(event) => setNumero(formatPhone(event.target.value))}
          error={errors.numero}
          autoComplete="tel-national"
          spellCheck={false}
          placeholder="034 12 345 67"
        />

        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          autoComplete="current-password"
          placeholder="mot de passe"
        />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="w-full cursor-pointer rounded-lg bg-primary-strong px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Pas encore de compte ?{' '}
        <Link
          to="/register"
          className="rounded font-medium text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
}
