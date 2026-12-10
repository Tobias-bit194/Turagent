"use client";
import { Plane } from "lucide-react";
import Image from "next/image";
import { imageSource } from "@/features/catalog/image-source";
import { useState } from "react";
export default function AirlineLogo({ src }: { src: string }) {
  const [failed, setFailed] = useState("");
  const source = imageSource(src);
  return source && failed !== src ? <Image src={source} alt="" width={24} height={24} unoptimized onError={() => setFailed(src)} /> : <Plane size={20} />;
}
