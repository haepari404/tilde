import { trackPurchaseClick } from "@/lib/analytics";
import { mallLabel, searchUrl } from "@/lib/search";
import type { Mall } from "@/lib/types";
import type { Verdict } from "@/lib/verdict";

type Props = {
  name: string;
  mall: Mall;
  price: number;
  isSample?: boolean;
  verdict?: Verdict;
  label?: string;
  className?: string;
  onClick?: () => void;
};

export function BuyLink({ name, mall, price, isSample = false, verdict, label, className, onClick }: Props) {
  return (
    <a
      href={searchUrl(mall, name)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        trackPurchaseClick(isSample, mall, price, verdict);
        onClick?.();
      }}
      className={className ?? "inline-block py-2 text-sm font-bold text-ink underline"}
    >
      {label ?? `${mallLabel(mall)}에서 보기`}
    </a>
  );
}
