"use client";

import Image from "next/image";
import { usePicture } from "@/lib/picture";
import { useAuth } from "./AuthProvider";

export default function Avatar({ large = false }: { large?: boolean }) {
  const { user } = useAuth();
  const picture = usePicture(user?.id ?? 0);
  const name = user?.profile?.first_name || user?.email || "";
  const letter = name.match(/(?![เแโใไ])\p{L}/u)?.[0].toUpperCase() ?? "";
  const size = large ? "size-24 text-4xl" : "size-9 text-base";

  return (
    <span
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy font-semibold text-white`}
    >
      {picture ? (
        <Image src={picture} alt="" width={96} height={96} unoptimized className="size-full object-cover" />
      ) : (
        letter
      )}
    </span>
  );
}