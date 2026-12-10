// 저장 후 홈으로 갈 때 한 번만 보여 주는 안내. 새로고침하면 다시 뜨지 않는다
const KEY = "dasibom.toast";

export function queueToast(message: string) {
  try {
    sessionStorage.setItem(KEY, message);
  } catch {
    // 저장소를 못 쓰면 안내만 건너뛴다
  }
}

export function takeToast(): string | null {
  try {
    const message = sessionStorage.getItem(KEY);
    if (message) sessionStorage.removeItem(KEY);
    return message;
  } catch {
    return null;
  }
}
