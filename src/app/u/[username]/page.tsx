import { ProfilePage } from "@/components/pages/ProfilePage";

type PageProps = {
  params: Promise<{ username: string }>;
};

export default async function UserProfilePage({ params }: PageProps) {
  const { username } = await params;
  return <ProfilePage username={username} />;
}
