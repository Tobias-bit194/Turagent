import Image from "@/features/catalog/SafeImage";
import { homeImages } from "@/data/home-images";
import BrandLogo from "@/features/header/BrandLogo";

export default function MobileAuthHeader() {
  return <div className="mobile-auth-header">
    <Image src={homeImages.hero} alt="" fill sizes="(max-width: 640px) 100vw, 640px" />
    <div className="mobile-auth-brand"><BrandLogo onPhoto compact /></div>
  </div>;
}
