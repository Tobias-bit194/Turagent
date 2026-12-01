import Image from "next/image";
import Link from "next/link";

export default function BrandLogo() {
  return (
    <Link href="/home" aria-label="Luxury Trip — bosh sahifa" className="flex shrink-0 items-center">
      <Image
        src="/images/logo dark mode.png"
        alt=""
        width={2172}
        height={724}
        priority
        className="brand-logo-dark h-[52px] w-auto"
      />
      <Image
        src="/images/logo light mode.png"
        alt=""
        width={2172}
        height={724}
        priority
        className="brand-logo-light h-[52px] w-auto"
      />
    </Link>
  );
}
