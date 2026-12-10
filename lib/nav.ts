// 홈에서 들어온 흐름인지 기억해서, 나갈 때 방문 기록에 홈이 두 번 남지 않게 한다
const KEY = "fromHome";

// 입력·질문·결과 단계는 주소만 바꾸므로(replace) 홈에서 들어온 흐름이 쌓는 기록은 /try 한 칸뿐이다
export const FLOW_ENTRIES = 1;

const safe = (run: () => void) => {
  try {
    run();
  } catch {
    // 저장소를 못 쓰면 표시 없이 동작한다 (링크로 들어온 경우와 같다)
  }
};

export const markFromHome = () => safe(() => sessionStorage.setItem(KEY, "1"));
export const clearFromHome = () => safe(() => sessionStorage.removeItem(KEY));

function hasFromHome() {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * 홈으로 돌아간다.
 * 홈에서 들어왔으면 지나온 기록만큼 되감아 원래 홈으로 돌아가고(기록에 홈이 또 쌓이지 않는다),
 * 링크로 바로 들어왔으면 지금 기록을 홈으로 바꾼다. 표시는 홈에 도착하면 지운다.
 */
export function goHome(router: { replace: (href: string) => void }) {
  if (!hasFromHome()) {
    router.replace("/");
    return;
  }
  window.history.go(-FLOW_ENTRIES);
  // 되감기가 먹지 않은 경우를 위한 안전장치
  setTimeout(() => {
    if (window.location.pathname !== "/") router.replace("/");
  }, 800);
}
