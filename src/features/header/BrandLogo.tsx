import Image from "next/image";
import Link from "next/link";

export default function BrandLogo() {
  return (
    <Link href="/home" aria-label="Luxury Travel — bosh sahifa" className="flex shrink-0 items-center gap-1.5 text-[#e7b94f]">
      <Image
        src="/images/luxury-travel-emblem.png"
        alt=""
        width={1061}
        height={683}
        priority
        className="h-[48px] w-auto shrink-0"
      />
      <span className="flex flex-col items-center font-serif leading-none">
        <span className="text-[23px] font-bold tracking-[0.02em]">LUXURY</span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.44em]">TRAVEL</span>
      </span>
    </Link>
  );
}
