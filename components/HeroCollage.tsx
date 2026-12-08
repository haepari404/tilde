// 홈 상단의 오려 붙인 상품 실루엣. 외부 이미지 없이 SVG로만 그린다.
const BERRY = "#9c1749";
const CREAM = "#f6eedc";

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

const SPARKLE = "M0 -10C1 -3 3 -1 8 0C3 1 1 3 0 10C-1 3 -3 1 -8 0C-3 -1 -1 -3 0 -10Z";
const SPARKLES: [number, number, number][] = [
  [30, 36, 0.9], [164, 124, 1.2], [260, 30, 0.7], [370, 190, 1], [135, 304, 0.8], [250, 178, 0.6], [26, 292, 1.1], [238, 312, 0.7],
];

const place = (x: number, y: number, rotate: number, scale: number) =>
  `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`;

export function HeroCollage() {
  return (
    <div className="h-[40dvh] max-h-[400px] min-h-60 w-full shrink-0" style={{ background: BERRY }}>
      <svg
        viewBox="0 0 390 338"
        className="h-full w-full"
        role="img"
        aria-label="티셔츠, 가방, 가디건, 신발, 니트, 스커트 실루엣. 가디건에는 59,000원 가격표"
      >
        <g fill={CREAM}>
          <path d={TEE} transform={place(88, 82, -9, 1.2)} />
          <g transform={place(204, 66, 10, 0.86)}>
            <path d={BAG_HANDLE} />
            <path d={BAG_BODY} />
          </g>
          <path d={SHOE} transform={place(72, 232, -13, 1.04)} />
          <path d={KNIT} transform={place(188, 226, 6, 1.18)} />
          <g transform={place(318, 264, -10, 0.98)}>
            <path d={SKIRT} />
          </g>
          <path d={CARDIGAN} transform={place(309, 99, 8, 1.18)} />
          {SPARKLES.map(([x, y, s]) => (
            <path key={`${x}-${y}`} d={SPARKLE} transform={place(x, y, 0, s)} />
          ))}
        </g>

        {/* 배경색으로 오려낸 틈 */}
        <g fill={BERRY}>
          <g transform={place(72, 232, -13, 1.04)}>
            <path d={SHOE_SOLE_GAP} />
            <path d="M-9-17 3-22 5-19-7-14ZM-1-10 11-15 13-12 1-7ZM8-4 19-9 21-6 10-1Z" />
          </g>
          <path d={SKIRT_BAND_GAP} transform={place(318, 264, -10, 0.98)} />
          <g transform={place(309, 99, 8, 1.18)}>
            <circle cx="-5" cy="2" r="2.2" />
            <circle cx="-5" cy="15" r="2.2" />
            <circle cx="-5" cy="28" r="2.2" />
          </g>
        </g>

        {/* 가격 스티커는 가디건에만 */}
        <g transform="translate(322 150) rotate(-7)">
          <rect x="-39" y="-14" width="78" height="28" rx="14" fill="#d12265" stroke="#fff" strokeWidth="2.5" />
          <text y="4.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">
            59,000원
          </text>
        </g>
      </svg>
    </div>
  );
}
