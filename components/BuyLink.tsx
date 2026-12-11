import { mallLabel, searchUrl } from "@/lib/search";
import type { Mall } from "@/lib/types";

type Props = {
  name: string;
  mall: Mall;
  label?: string;
  className?: string;
  onClick?: () => void;
};

export function BuyLink({ name, mall, label, className, onClick }: Props) {
  return (
    <a
      href={searchUrl(mall, name)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={className ?? "inline-block py-2 text-sm font-bold text-ink underline"}
    >
      {label ?? `${mallLabel(mall)}에서 보기`}
    </a>
  );
}
