"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { catalogPlaceholder, imageSource } from "./image-source";

export default function SafeImage({ src, alt, onError, unoptimized, ...props }: ImageProps) {
  const [failedSource, setFailedSource] = useState<ImageProps["src"] | null>(null);
  const normalized = typeof src === "string" ? imageSource(src) : src;
  const source = !normalized || failedSource === src ? catalogPlaceholder : normalized;
  // External catalog images and cookie-protected media load directly.
  const direct = typeof source === "string" && (source.startsWith("https:") || source.startsWith("/api/backend/media/"));
  return <Image {...props} alt={alt} src={source} unoptimized={unoptimized || direct} onError={(event) => {
    setFailedSource(src);
    onError?.(event);
  }} />;
}
