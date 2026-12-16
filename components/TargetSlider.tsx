"use client";

import { formatPrice } from "@/lib/format";
import { MAX_PERCENT, MIN_PERCENT, PERCENT_STEP } from "@/lib/target";
import styles from "./TargetSlider.module.css";

type Props = {
  percent: number;
  target: number;
  savings: number;
  status: string;
  onChange: (percent: number) => void;
};

/** 기다려요 결과의 목표 가격 영역. 내림 폭 슬라이더 하나로 목표가를 정한다 */
export function TargetSlider({ percent, target, savings, status, onChange }: Props) {
  const fill = ((percent - MIN_PERCENT) / (MAX_PERCENT - MIN_PERCENT)) * 100;
  return (
    <div className="mt-5 text-left">
      <p aria-live="polite">
        <span className="block text-sm font-bold">
          목표 가격 <span className="text-2xl font-black text-brand">{formatPrice(target)}</span>
        </span>
        <span className="mt-1 block text-xs text-sub">
          지금보다 {percent}%{savings > 0 && ` · ${formatPrice(savings)} 아껴요`}
        </span>
      </p>
      <input
        type="range"
        aria-label="목표 가격 내림 폭"
        aria-valuetext={`${percent}% 내려가면 목표 가격 ${formatPrice(target)}`}
        min={MIN_PERCENT}
        max={MAX_PERCENT}
        step={PERCENT_STEP}
        value={percent}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`${styles.slider} mt-2`}
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
      <div className="flex justify-between text-xs font-bold text-sub">
        <span>{MIN_PERCENT}%</span>
        <span>{MAX_PERCENT}%</span>
      </div>
      <p role="status" className="mt-3 text-xs text-sub">
        {status}
      </p>
    </div>
  );
}
