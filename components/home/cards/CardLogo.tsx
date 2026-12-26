"use client";

import { useState } from "react";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";

/** A company logo at card size, or its initials when there is no logo or it fails to load. */
export function CardLogo({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  // A logo can fail before this code runs, when onError is not listening yet.
  const checkEarlyFailure = (img: HTMLImageElement | null) => {
    if (img?.complete && !img.naturalWidth) setFailed(true);
  };
  if (failed || !src) return <IpoLogo name={name} size="lg" />;
  // /api/logo sends it at double the size shown, which "2x" halves. The name is right under it, so the alt text stays empty.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={checkEarlyFailure} srcSet={`${src} 2x`} alt="" loading="lazy" onError={() => setFailed(true)} className="max-h-14 min-w-0 max-w-[180px] object-contain" />;
}
