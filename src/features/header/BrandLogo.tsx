import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({ onPhoto = false, homeLabel = "Luxury Trip — bosh sahifa" }: { onPhoto?: boolean; homeLabel?: string }) {
  return (
    <Link href="/home" aria-label={homeLabel} className="flex shrink-0 items-center">
      <Image
        src="/images/logo dark mode.png"
        alt=""
        width={2172}
        height={724}
        priority
        className={onPhoto ? "h-[52px] w-auto" : "brand-logo-dark h-[52px] w-auto"}
      />
      {!onPhoto && (
        <Image
          src="/images/logo light mode.png"
          alt=""
          width={2172}
          height={724}
          priority
          className="brand-logo-light h-[52px] w-auto"
        />
      )}
    </Link>
  );
}
