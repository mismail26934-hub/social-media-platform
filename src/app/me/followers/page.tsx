import { FollowListPage } from "@/components/pages/FollowListPage";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function MyFollowersPage() {
  return (
    <AuthGuard>
      <FollowListPage type="followers" />
    </AuthGuard>
  );
}
