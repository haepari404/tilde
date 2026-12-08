import type { Product } from "@/lib/types";

/** 잘라낸 사진을 보여주고, 잘림이 틀리면 원본 캡처 썸네일로 대신한다 */
export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  const thumbnail = product.useThumbnail || !product.image;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 브라우저에 저장한 data URL
    <img
      src={thumbnail ? product.sourceImage : product.image!}
      alt={product.name}
      className={`rounded-xl bg-soft ${thumbnail ? "object-contain" : "object-cover"} ${className}`}
    />
  );
}
