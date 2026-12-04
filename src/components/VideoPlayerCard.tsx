"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CalendarClock, Clapperboard, Film, Sparkles } from "lucide-react";
import type { VideoItem } from "@/types/cms";
import { videoGate } from "@/lib/videoRelease";

function buildVideoEmbedSrc(
  embedUrl: string,
  options?: { autoplay?: boolean }
): string {
  try {
    const url = new URL(embedUrl);
    const host = url.hostname.toLowerCase();
    const shouldAutoplay = Boolean(options?.autoplay);

    if (host === "player.mediadelivery.net") {
      if (shouldAutoplay) {
        url.searchParams.set("autoplay", "true");
        url.searchParams.set("muted", "true");
      }
      return url.toString();
    }

    if (shouldAutoplay) url.searchParams.set("autoplay", "1");
    else url.searchParams.delete("autoplay");
    if (host.includes("youtube") && !url.searchParams.has("rel")) {
      url.searchParams.set("rel", "0");
    }
    return url.toString();
  } catch {
    return embedUrl;
  }
}

function useCountdown(targetIso: string) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const diff = Math.max(0, new Date(targetIso).getTime() - now);
  const totalSec = Math.floor(diff / 1000);
  return {
    done: diff <= 0,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

function CountdownGrid({ unlockAt }: { unlockAt: string }) {
  const [mounted, setMounted] = useState(false);
  const parts = useCountdown(unlockAt);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cells = [
    { label: "Días", value: parts.days },
    { label: "Horas", value: parts.hours },
    { label: "Min", value: parts.minutes },
    { label: "Seg", value: parts.seconds },
  ];

  return (
    <div className="mt-3 grid w-full max-w-[420px] grid-cols-4 gap-1.5 sm:gap-2">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="rounded-lg border border-[#D9B875]/45 bg-[#0E1E38]/80 px-1 py-2 text-center shadow-[0_8px_20px_rgba(0,0,0,0.35)] backdrop-blur-sm"
        >
          <div className="font-serif text-xl sm:text-3xl font-bold tabular-nums leading-none text-[#FCFBF7]">
            {mounted ? String(cell.value).padStart(2, "0") : "--"}
          </div>
          <div className="mt-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#D9B875]">
            {cell.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function VideoPlayerCard({
  video,
  compact = false,
  autoplay = false,
}: {
  video: VideoItem;
  compact?: boolean;
  /** Muted autoplay only after the commemorative film is unlocked. */
  autoplay?: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const gate = videoGate(video, now ?? 0);
  const canPlay = gate.kind === "playable" && Boolean(video.embed_url);
  const embedSrc =
    canPlay && video.embed_url
      ? buildVideoEmbedSrc(video.embed_url, { autoplay })
      : null;

  const posterSrc =
    video.slug === "reencuentro"
      ? "/images/video-thumb-reencuentro.png"
      : video.poster_url || "/images/video-thumb-historia.png";

  const statusLabel =
    gate.kind === "playable"
      ? video.duration_label
      : gate.kind === "countdown"
        ? "19 Dic. · 12:00"
        : "Después del evento";

  return (
    <div className="group overflow-hidden rounded-xl border-[3px] border-[#FCFBF7] bg-[#142B53] shadow-[0_18px_38px_-12px_rgba(13,30,58,0.45)] transition-all duration-300 hover:shadow-[0_24px_48px_-12px_rgba(13,30,58,0.6)]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0E1F3D]">
        {embedSrc ? (
          <iframe
            src={embedSrc}
            title={video.title}
            loading={autoplay ? "eager" : "lazy"}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <div className="absolute inset-0" aria-hidden={false}>
            <Image
              src={posterSrc}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 680px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B172E]/92 via-[#0E1E38]/62 to-[#0E1E38]/40" />

            {gate.kind === "countdown" ? (
              <>
                <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between bg-gradient-to-r from-[#142B53] via-[#A52728] to-[#142B53] px-3 sm:px-4 py-2 text-white shadow-md border-b border-[#D9B875]/30">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-3.5 w-3.5 text-[#D9B875] shrink-0" />
                    <span className="truncate text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em]">
                      Estreno el 19 de diciembre, 12:00 del día
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#F6F2E9]">
                    19 Dic. 2026
                  </span>
                </div>

                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pt-8 text-center">
                  <CalendarClock className="h-6 w-6 text-[#D9B875]" />
                  <p className="mt-2 max-w-sm font-serif text-base sm:text-xl font-bold leading-tight text-[#FCFBF7]">
                    Este video estará disponible el sábado 19 de diciembre al mediodía
                  </p>
                  <CountdownGrid unlockAt={gate.unlockAt} />
                  <p className="mt-2 text-[11px] sm:text-xs font-medium text-[#F6F2E9]/85">
                    La cuenta llega a cero el sábado 19 de diciembre de 2026, a las 12:00 del día
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between bg-gradient-to-r from-[#A52728] via-[#8B1E1F] to-[#142B53]/95 px-3 sm:px-4 py-2 text-white shadow-md border-b border-white/20">
                  <div className="flex items-center gap-2 min-w-0">
                    <Clapperboard className="h-3.5 w-3.5 text-[#D9B875] shrink-0" />
                    <span className="truncate text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em]">
                      Después del evento
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#F6F2E9]">
                    Tras el 19 Dic.
                  </span>
                </div>

                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-5 pt-8 text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#D9B875]/70 bg-[#0E1E38]/75 text-[#D9B875] shadow-lg">
                    <Film className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-serif text-lg sm:text-2xl font-bold text-[#FCFBF7]">
                    El video del encuentro
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs sm:text-sm leading-relaxed text-[#F6F2E9]/90">
                    Este aftermovie se publica después del 19 de diciembre,
                    cuando ya hayamos vivido la reunión.
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {!compact && (
        <div className="bg-[#FCFBF7] p-4 sm:p-5 text-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#142B53]">
                {video.title}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-[#111827]/75">
                {video.subtitle}
              </p>
            </div>
            <span className="rounded-md bg-[#A52728] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {statusLabel}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#111827]/80 leading-relaxed">
            {video.description}
          </p>
        </div>
      )}
    </div>
  );
}
