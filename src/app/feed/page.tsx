import { Suspense } from "react";
import { TimelinePage } from "@/components/pages/TimelinePage";

export default function FeedPage() {
  return (
    <Suspense fallback={null}>
      <TimelinePage />
    </Suspense>
  );
}
