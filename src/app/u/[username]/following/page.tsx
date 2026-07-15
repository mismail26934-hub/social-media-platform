import { FollowListPage } from "@/components/pages/FollowListPage";

type PageProps = {
  params: Promise<{ username: string }>;
};

export default async function UserFollowingPage({ params }: PageProps) {
  const { username } = await params;
  return <FollowListPage type="following" username={username} />;
}
