// 홈을 연 적이 있는지. 페이지를 한 번 열 때 한 번만 읽고, 읽은 뒤 방문을 기록한다
const KEY = "dasibom.visited";
let cached: boolean | null = null;

export function isReturnVisit(): boolean {
  if (cached !== null) return cached;
  try {
    cached = localStorage.getItem(KEY) !== null;
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    cached = false;
  }
  return cached;
}
