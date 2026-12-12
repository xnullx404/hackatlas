/**
 * Only allow internal redirect targets ("/bookmarks", "/tools/nmap", …).
 * Anything else — absolute URLs, protocol-relative "//evil.com", backslash
 * tricks — falls back, so ?next= can never become an open redirect.
 */
export function safeNextPath(
  next: string | null | undefined,
  fallback = "/bookmarks",
): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback;
  }
  return next;
}
