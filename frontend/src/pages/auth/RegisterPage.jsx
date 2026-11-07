/**
 * Inscription publique : le visiteur choisit son rôle (acheteur/vendeur ou
 * géomètre) puis remplit le formulaire en carrousel. Le compte est créé sans
 * jeton, on redirige ensuite vers la connexion.
 */
import AuthLayout from '../../components/auth/AuthLayout';
import SignupForm from '../../components/auth/SignupForm';

export default function RegisterPage() {
  return (
    <AuthLayout asideTitle="Tany MG">
      <SignupForm variant="public" />
    </AuthLayout>
  );
}
