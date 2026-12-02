import type { VideoItem } from "@/types/cms";

/** Colombia (UTC−5, sin horario de verano). El conmemorativo se abre ese día. */
export const COMMEMORATIVE_UNLOCK_AT = "2026-12-19T00:00:00-05:00";

export type VideoGate =
  | { kind: "playable" }
  | { kind: "countdown"; unlockAt: string }
  | { kind: "after-event" };

export function videoGate(
  video: Pick<VideoItem, "slug" | "embed_url" | "is_available">,
  now = Date.now()
): VideoGate {
  const unlockAt = COMMEMORATIVE_UNLOCK_AT;
  const unlocked = now >= new Date(unlockAt).getTime();

  if (video.slug === "reencuentro") {
    if (unlocked && video.is_available && video.embed_url) {
      return { kind: "playable" };
    }
    return { kind: "after-event" };
  }

  if (unlocked && video.embed_url) {
    return { kind: "playable" };
  }
  return { kind: "countdown", unlockAt };
}

/** Keeps the embed in the CMS, but does not send it to the public page until it can play. */
export function presentVideo<T extends VideoItem>(video: T, now = Date.now()): T {
  if (videoGate(video, now).kind === "playable") return video;
  return { ...video, embed_url: null };
}
