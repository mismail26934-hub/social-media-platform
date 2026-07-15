import { FollowListPage } from "@/components/pages/FollowListPage";

type PageProps = {
  params: Promise<{ username: string }>;
};

export default async function UserFollowersPage({ params }: PageProps) {
  const { username } = await params;
  return <FollowListPage type="followers" username={username} />;
}
