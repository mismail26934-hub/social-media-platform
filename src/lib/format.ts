import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export function timeAgo(date: string) {
  const diff = dayjs().diff(dayjs(date), "minute");
  if (diff < 1) return "Just now";
  if (diff === 1) return "1 Minute Ago";
  if (diff < 60) return `${diff} Minutes Ago`;
  return dayjs(date).fromNow();
}

export function validationMap(
  validation: Record<string, string[]>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(validation).map(([key, messages]) => [key, messages[0]]),
  );
}

export function avatarFallback(name?: string | null) {
  const value = name?.trim();
  if (!value) return "?";
  return value
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
