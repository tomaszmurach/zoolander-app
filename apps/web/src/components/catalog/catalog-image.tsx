import { cn } from "@zoolander/ui";
import Image from "next/image";
import type { ImageAsset } from "@/data/mockData";

interface CatalogImageProps {
  image: ImageAsset;
  sizes: string;
  className?: string;
  preload?: boolean;
}

/** Fills its (relatively positioned) parent. SVG illustrations are served as-is. */
export function CatalogImage({ image, sizes, className, preload = false }: CatalogImageProps) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={preload}
      unoptimized={image.src.endsWith(".svg")}
      className={cn("object-cover", className)}
    />
  );
}
