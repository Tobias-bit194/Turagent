"use client";

import { useRouter } from "next/navigation";
import { ResourceStatus } from "./CatalogStatus";

export default function ApiFailure() {
  const router = useRouter();
  return <ResourceStatus loading={false} error retry={() => router.refresh()} />;
}
