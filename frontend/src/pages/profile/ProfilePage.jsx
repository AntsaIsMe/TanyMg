import { useAuth } from "../../auth/authContext";
import AdminVerificationList from "./AdminVerificationList";
import ProfileIdentityCard from "./ProfileIdentityCard";
import VerificationCard from "./VerificationCard";

export default function ProfilePage() {
  const { compte } = useAuth();

  if (!compte) return null;

  return (
    <div className="mx-auto w-full px-4 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-5 lg:px-6 lg:gap-10">
        <ProfileIdentityCard compte={compte} />
        <VerificationCard compte={compte} />
      </div>

      {compte.code_role === "ADMIN" && <AdminVerificationList />}
    </div>
  );
}
