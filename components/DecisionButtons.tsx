import { CHOICES, type Decision } from "@/lib/types";

export function DecisionButtons({ value, onChange }: { value: Decision; onChange: (next: Decision) => void }) {
  return (
    <div role="group" aria-label="결정" className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
      {CHOICES.map((choice) => (
        <button
          key={choice}
          type="button"
          aria-pressed={value === choice}
          onClick={() => onChange(choice)}
          className={`h-10 rounded-lg text-sm font-bold ${
            value === choice ? "bg-white text-brand shadow-sm" : "text-sub"
          }`}
        >
          {choice}
        </button>
      ))}
    </div>
  );
}
