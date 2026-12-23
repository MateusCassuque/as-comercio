"use client";

import Image from "next/image";
import { useState } from "react";

// Se a foto falhar, mostra o fundo (gradiente) em vez de imagem partida.
export function SafeImage({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes ?? "100vw"}
      priority={priority}
      onError={() => setOk(false)}
      className={"object-cover " + className}
    />
  );
}
