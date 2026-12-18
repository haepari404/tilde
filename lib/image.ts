const MAX_SIDE = 1568;
const QUALITY = 0.85;

/** 사진을 긴 변 1568px 이하의 JPEG data URL로 줄인다. 읽을 수 없는 파일이면 null */
export async function shrinkImage(file: Blob): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.fillStyle = "#fff"; // 투명한 PNG가 검게 되지 않게
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const url = canvas.toDataURL("image/jpeg", QUALITY);
    return url.startsWith("data:image/jpeg;base64,") ? url : null;
  } catch {
    return null;
  }
}
