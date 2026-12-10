import type { Metadata } from "next";

import "./editorial.css";
import { CustomerHeader, CustomerFooter } from "@/features/layout/CustomerShell";
import HomeExperience from "@/features/home/HomeExperience";
import { getPageCopy, pageMetadata } from "@/services/api/pageCopy";

const metadata: Metadata = {
  title: "Bosh sahifa",
  description:
    "Luxury Trip bilan dunyo bo‘ylab eng yaxshi sayohatlarni toping.",
};
export function generateMetadata() { return pageMetadata("/home", metadata); }

type Props = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function HomePage({
  searchParams,
}: Props) {
  const [{ q }, copy] = await Promise.all([searchParams, getPageCopy("/home")]);

  return (
    <div className="editorial-home">
      <CustomerHeader section="home" />
      <HomeExperience query={typeof q === "string" ? q : ""} copy={copy} />
      <CustomerFooter section="home" />
    </div>
  );
}
