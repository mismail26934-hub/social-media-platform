export type ShareResult = "shared" | "copied" | "cancelled";

/** Public site origin for share links. Prefer NEXT_PUBLIC_APP_URL over localhost. */
export function getAppOrigin() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function getPostShareUrl(postId: number) {
  return `${getAppOrigin()}/posts/${postId}`;
}

export async function sharePostLink(
  url: string,
  title?: string,
): Promise<ShareResult> {
  if (typeof navigator === "undefined") {
    throw new Error("Sharing is not available");
  }

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, url });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall through to clipboard if share sheet fails
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return "copied";
    }
  } catch {
    // try legacy copy below
  }

  // Legacy fallback for browsers without clipboard API permissions
  const input = document.createElement("textarea");
  input.value = url;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  document.body.appendChild(input);
  input.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(input);
  if (ok) return "copied";

  throw new Error("Unable to share or copy link");
}
