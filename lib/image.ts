import type { Box } from "./types";

const MAX_WIDTH = 1080;
const MAX_HEIGHT = 4000;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("이미지를 열 수 없어요"));
    img.src = src;
  });

function draw(img: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** 업로드 전에 브라우저에서 줄여 JPEG data URL로 만든다 */
export async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_WIDTH / img.width, MAX_HEIGHT / img.height);
    return draw(img, 0, 0, img.width, img.height, img.width * scale, img.height * scale);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const isValidBox = (box: Box) =>
  [box.x, box.y, box.w, box.h].every(Number.isFinite) &&
  box.x >= 0 && box.y >= 0 && box.w > 0.02 && box.h > 0.02 &&
  box.x + box.w <= 1.001 && box.y + box.h <= 1.001;

/** box가 없거나 범위를 벗어나면 null (원본 캡처 썸네일을 대신 보여준다) */
export async function cropImage(source: string, box: Box | null): Promise<string | null> {
  if (!box || !isValidBox(box)) return null;
  const img = await loadImage(source);
  const sw = box.w * img.width;
  const sh = box.h * img.height;
  const scale = Math.min(1, 600 / sw);
  return draw(img, box.x * img.width, box.y * img.height, sw, sh, sw * scale, sh * scale);
}
