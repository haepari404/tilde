import type { Kind } from "@/lib/kind";

// 결론 카드와 예시 카드의 오려 붙인 상품 실루엣. 외부 이미지 없이 SVG로만 그린다.
// 색은 토큰을 따른다
export const CREAM = "var(--art-bg, var(--color-surface-2))";
export const INK = "var(--art-ink, var(--color-sub))";

type Point = [number, number];

/** 직선을 잘게 나눠 조금씩 어긋나게 해서 가위로 오린 느낌을 낸다. 난수가 아니라 항상 같은 모양 */
function cut(points: Point[], seed: number) {
  const out: string[] = [];
  let n = seed;
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.round(length / 9));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const wobble = s === 0 ? 0 : Math.sin(n++ * 12.9898) * 0.9;
      const x = x1 + (x2 - x1) * t - ((y2 - y1) / length) * wobble;
      const y = y1 + (y2 - y1) * t + ((x2 - x1) / length) * wobble;
      out.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
  });
  return `M${out.join("L")}Z`;
}

const PANTS = cut(
  [[-25, -45], [25, -46], [27, -34], [34, 46], [12, 47], [1, -8], [-1, -8], [-12, 47], [-34, 45], [-27, -34]],
  440,
);
const COAT = cut(
  [[-15, -48], [0, -28], [15, -48], [30, -42], [40, -24], [49, 28], [36, 32], [27, -6], [34, 49], [-34, 48], [-27, -6], [-36, 32], [-49, 27], [-40, -25], [-30, -42]],
  490,
);
const TAG = cut([[-4, -46], [26, -30], [28, 44], [-30, 46], [-31, -29]], 560);

// 각 실루엣은 (0,0)을 중심으로 약 100x100 크기
const TEE = cut(
  [[-17, -42], [-9, -35], [0, -33], [9, -35], [17, -42], [37, -35], [51, -12], [35, -2], [28, -11], [30, 42], [-29, 43], [-28, -11], [-35, -2], [-51, -13], [-37, -35]],
  1,
);

const CARDIGAN = cut(
  [[-16, -43], [0, -14], [16, -43], [31, -36], [41, -20], [50, 34], [36, 38], [26, -4], [27, 44], [2, 45], [0, 36], [-2, 45], [-27, 43], [-26, -4], [-36, 38], [-50, 33], [-41, -21], [-31, -36]],
  40,
);

const KNIT = cut(
  [[-14, -47], [14, -47], [13, -36], [31, -31], [42, -14], [50, 33], [49, 43], [36, 45], [34, 35], [27, 2], [28, 34], [31, 36], [30, 47], [-30, 47], [-31, 36], [-28, 34], [-27, 2], [-34, 35], [-36, 45], [-49, 42], [-50, 32], [-42, -15], [-31, -31], [-13, -36]],
  90,
);

const BAG_BODY = cut([[-34, -10], [34, -11], [45, 40], [39, 45], [-40, 44], [-45, 39]], 150);
const BAG_HANDLE = cut(
  [[-23, -8], [-22, -30], [-13, -43], [1, -46], [14, -42], [22, -30], [23, -8], [13, -8], [12, -28], [6, -35], [-5, -35], [-12, -28], [-13, -8]],
  200,
);

const SHOE = cut(
  [[-47, -27], [-37, -30], [-31, -19], [-20, -17], [-12, -29], [-3, -27], [5, -13], [18, -4], [36, 0], [47, 7], [51, 17], [47, 25], [-45, 26], [-51, 18], [-49, 0]],
  260,
);
const SHOE_SOLE_GAP = cut([[-51, 12], [50, 14], [50, 17], [-51, 15]], 300);

const SKIRT = cut(
  [[-23, -40], [23, -41], [23, -31], [44, 38], [30, 43], [16, 39], [1, 45], [-15, 40], [-30, 44], [-45, 37], [-24, -31]],
  340,
);
const SKIRT_BAND_GAP = cut([[-24, -32], [24, -33], [24, -29], [-24, -28]], 400);

export const SPARKLE = "M0 -10C1 -3 3 -1 8 0C3 1 1 3 0 10C-1 3 -3 1 -8 0C-3 -1 -1 -3 0 -10Z";
const SHAPES: Record<Kind, string[]> = {
  tee: [TEE],
  bag: [BAG_HANDLE, BAG_BODY],
  cardigan: [CARDIGAN],
  shoe: [SHOE],
  knit: [KNIT],
  skirt: [SKIRT],
  pants: [PANTS],
  coat: [COAT],
  tag: [TAG],
};
export type SilhouetteKind = Kind;

/** 배경색으로 오려낸 틈 (단추, 신발 끈, 허리선) */
function Gaps({ kind }: { kind: SilhouetteKind }) {
  if (kind === "cardigan") {
    return [2, 15, 28].map((cy) => <circle key={cy} cx="-5" cy={cy} r="2.2" />);
  }
  if (kind === "shoe") {
    return (
      <>
        <path d={SHOE_SOLE_GAP} />
        <path d="M-9-17 3-22 5-19-7-14ZM-1-10 11-15 13-12 1-7ZM8-4 19-9 21-6 10-1Z" />
      </>
    );
  }
  if (kind === "coat") {
    return (
      <>
        <rect x="-1.5" y="-24" width="3" height="72" />
        <circle cx="8" cy="-6" r="2.4" />
        <circle cx="8" cy="12" r="2.4" />
      </>
    );
  }
  if (kind === "tag") return <circle cx="-2" cy="-28" r="5" />;
  return kind === "skirt" ? <path d={SKIRT_BAND_GAP} /> : null;
}

/** 종이를 거칠게 오린 가장자리. 히어로 일러스트와 같은 느낌을 낸다 */
export function RoughFilter() {
  return (
    <filter id="paper-rough" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
    </filter>
  );
}

export function Piece({ kind, transform }: { kind: SilhouetteKind; transform?: string }) {
  return (
    <g transform={transform} filter="url(#paper-rough)">
      <g style={{ fill: INK }}>
        {SHAPES[kind].map((d) => <path key={d} d={d} />)}
      </g>
      <g style={{ fill: CREAM }}>
        <Gaps kind={kind} />
      </g>
    </g>
  );
}

export function Silhouette({ kind, className = "" }: { kind: SilhouetteKind; className?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden className={className} style={{ background: CREAM }}>
      <defs>
        <RoughFilter />
      </defs>
      <Piece kind={kind} transform="rotate(-6)" />
    </svg>
  );
}
