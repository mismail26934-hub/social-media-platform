import { EditProfilePage } from "@/components/pages/EditProfilePage";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function EditProfileRoute() {
  return (
    <AuthGuard>
      <EditProfilePage />
    </AuthGuard>
  );
}
