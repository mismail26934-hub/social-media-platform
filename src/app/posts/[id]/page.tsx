import { PostDetailPage } from "@/components/pages/PostDetailPage";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PostPage({ params }: PageProps) {
  const { id } = await params;
  return <PostDetailPage postId={Number(id)} />;
}
