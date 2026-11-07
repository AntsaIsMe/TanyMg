import { useAuth } from "../../auth/authContext";
import AdminVerificationList from "./AdminVerificationList";
import ProfileIdentityCard from "./ProfileIdentityCard";
import VerificationCard from "./VerificationCard";

export default function ProfilePage() {
  const { compte } = useAuth();

  if (!compte) return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
        Profil
      </h1>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ProfileIdentityCard compte={compte} />
        <VerificationCard compte={compte} />
      </div>

      {compte.code_role === "ADMIN" && <AdminVerificationList />}
    </div>
  );
}
