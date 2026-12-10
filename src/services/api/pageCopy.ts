import "server-only";

import type { Metadata } from "next";
import { cache } from "react";
import { getJson } from "./http";

type PagePath = "/home" | "/destinations" | "/special-offers" | "/help";
export type PageCopy = Partial<Record<"hero" | "description" | "buttonText" | "seoTitle" | "seoDescription" | "contact", string>>;

export const getPageCopy = cache(async (path: PagePath): Promise<PageCopy> => {
  const base = process.env.BACKEND_API_BASE_URL?.trim();
  if (!base) return {};
  try {
    return await getJson(base.replace(/\/+$/, "") + "/page-copy?path=" + encodeURIComponent(path)) as PageCopy;
  } catch {
    return {};
  }
});

export async function pageMetadata(path: PagePath, fallback: Metadata): Promise<Metadata> {
  const copy = await getPageCopy(path);
  const { seoTitle, seoDescription } = copy;
  if (!seoTitle && !seoDescription) return fallback;
  return {
    ...fallback,
    title: seoTitle ?? fallback.title,
    description: seoDescription ?? fallback.description,
    openGraph: fallback.openGraph ? {
      ...fallback.openGraph,
      title: seoTitle ?? fallback.openGraph.title,
      description: seoDescription ?? fallback.openGraph.description,
    } : undefined,
  };
}
