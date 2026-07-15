import { FollowListPage } from "@/components/pages/FollowListPage";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function MyFollowingPage() {
  return (
    <AuthGuard>
      <FollowListPage type="following" />
    </AuthGuard>
  );
}
