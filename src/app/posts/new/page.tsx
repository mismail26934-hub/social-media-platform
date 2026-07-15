import { AddPostPage } from "@/components/pages/AddPostPage";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function AddPostRoute() {
  return (
    <AuthGuard>
      <AddPostPage />
    </AuthGuard>
  );
}
