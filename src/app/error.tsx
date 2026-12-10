"use client";

import CustomerError from "@/features/layout/CustomerError";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <CustomerError retry={reset} />;
}
