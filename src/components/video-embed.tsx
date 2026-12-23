"use client";

import { useState } from "react";
import { Play } from "lucide-react";

function parse(url: string) {
  const yt = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
  );
  if (yt) return { t: "yt" as const, id: yt[1] };

  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return { t: "vimeo" as const, id: vm[1] };

  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url))
    return { t: "file" as const, id: "" };
  return null;
}

export function VideoEmbed({
  url,
  title = "Vídeo de depoimentos",
}: {
  url: string;
  title?: string;
}) {
  const [play, setPlay] = useState(false);
  const v = url ? parse(url) : null;
  const box =
    "relative mx-auto aspect-video w-full max-w-4xl overflow-hidden rounded-3xl bg-navy shadow-2xl";

  if (!v) return null;

  if (v.t === "file") {
    return (
      <div className={box}>
        <video
          src={url}
          controls
          preload="metadata"
          className="h-full w-full"
        />
      </div>
    );
  }

  if (v.t === "vimeo") {
    return (
      <div className={box}>
        <iframe
          title={title}
          src={`https://player.vimeo.com/video/${v.id}`}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className={box}>
      {play ? (
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
          className="h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          onClick={() => setPlay(true)}
          aria-label={`Reproduzir: ${title}`}
          className="group absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
            alt=""
            className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-ember text-navy-deep shadow-xl transition-transform group-hover:scale-110">
              <Play className="ml-1 h-9 w-9 fill-current" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
