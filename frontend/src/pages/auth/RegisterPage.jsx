/**
 * Inscription publique.
 *
 * Le visiteur crée un compte utilisateur (acheteur ou vendeur) ou géomètre.
 * Le compte est créé sans jeton : on redirige vers la connexion.
 */
import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FileField from '../../components/auth/FileField';
import FormAlert from '../../components/auth/FormAlert';
import FormField from '../../components/auth/FormField';
import PasswordField from '../../components/auth/PasswordField';
import RoleChoice from '../../components/auth/RoleChoice';
import { useSignupForm } from '../../hooks/useSignupForm';
import { formatPhone } from '../../services/phoneService';

export default function RegisterPage() {
  const navigate = useNavigate();

  const handleSuccess = useCallback(() => {
    navigate('/login', {
      replace: true,
      state: { notice: 'Votre compte est créé. Connectez-vous pour continuer.' },
    });
  }, [navigate]);

  const { values, errors, submitError, submitting, setField, setFile, handleSubmit } =
    useSignupForm({ onSuccess: handleSuccess });

  return (
    <AuthLayout asideTitle="Un compte pour acheter, vendre ou relever.">
      <h1 className="text-3xl font-semibold text-primary-strong lg:text-4xl">
        Créer un compte
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Choisissez votre profil, puis renseignez vos coordonnées.
      </p>

      <FormAlert>{submitError}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <RoleChoice
          value={values.role}
          onChange={(role) => setField('role', role)}
          error={errors.role}
        />

        <FormField
          id="nom"
          label="Nom complet"
          required
          value={values.nom}
          onChange={(event) => setField('nom', event.target.value)}
          error={errors.nom}
          autoComplete="name"
          placeholder="Nom et prénoms"
          maxLength={100}
        />

        <FormField
          id="telephone"
          type="tel"
          inputMode="tel"
          label="Numéro de téléphone"
          required
          value={values.telephone}
          onChange={(event) => setField('telephone', formatPhone(event.target.value))}
          error={errors.telephone}
          hint="Format mobile malgache, ex. 034 12 345 67."
          autoComplete="tel-national"
          spellCheck={false}
          placeholder="034 12 345 67"
        />

        <FormField
          id="adresse"
          label="Adresse"
          value={values.adresse}
          onChange={(event) => setField('adresse', event.target.value)}
          error={errors.adresse}
          hint="Facultatif. Commune ou quartier suffit."
          autoComplete="street-address"
          maxLength={255}
        />

        <PasswordField
          id="password"
          label="Mot de passe"
          required
          value={values.password}
          onChange={(event) => setField('password', event.target.value)}
          error={errors.password}
          hint="8 caractères minimum."
          autoComplete="new-password"
        />

        <PasswordField
          id="confirmPassword"
          label="Confirmer le mot de passe"
          required
          value={values.confirmPassword}
          onChange={(event) => setField('confirmPassword', event.target.value)}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <fieldset className="space-y-4 border-t border-primary/15 pt-4">
          <legend className="text-sm font-medium text-gray-800">
            Pièce d'identité
            <span className="ml-1 font-normal text-gray-600">(facultatif)</span>
          </legend>
          <FileField
            id="cinRecto"
            label="Recto"
            file={values.cinRecto}
            onChange={(file) => setFile('cinRecto', file)}
            error={errors.cinRecto}
          />
          <FileField
            id="cinVerso"
            label="Verso"
            file={values.cinVerso}
            onChange={(file) => setFile('cinVerso', file)}
            error={errors.cinVerso}
            hint="JPEG, PNG, WebP ou PDF, 10 Mo maximum par fichier."
          />
        </fieldset>

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="w-full cursor-pointer rounded-lg bg-primary-strong px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? 'Création du compte…' : 'Créer mon compte'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Déjà un compte ?{' '}
        <Link
          to="/login"
          className="rounded font-medium text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
}
