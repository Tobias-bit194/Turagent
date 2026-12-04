"use client";
import { Plane } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
export default function AirlineLogo({ src }: { src: string }) {
  const [failed, setFailed] = useState("");
  return src && failed !== src ? <Image src={src} alt="" width={24} height={24} unoptimized onError={() => setFailed(src)} /> : <Plane size={20} />;
}
