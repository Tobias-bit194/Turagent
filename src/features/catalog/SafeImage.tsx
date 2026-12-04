"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export default function SafeImage(props: ImageProps) {
  const [failedSource, setFailedSource] = useState<ImageProps["src"] | null>(null);
  const source = !props.src || failedSource === props.src ? "/images/tour-placeholder.svg" : props.src;
  // External providers are not sent through the image optimizer. No wildcard remote access is needed.
  return <Image {...props} alt={props.alt} src={source} unoptimized={typeof source === "string" && source.startsWith("https:") || props.unoptimized} onError={() => setFailedSource(props.src)} />;
}
