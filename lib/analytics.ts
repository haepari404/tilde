import mixpanel from "mixpanel-browser";
import { msRange, priceRange, recordingOffFrom, rejudgeProps, shopCode, sizeKbRange, sourceFrom, verdictCode } from "./tracking";
import type { CaptureFailure, CaptureItem, EditedField } from "./capture";
import type { Category } from "./category";
import type { QuestionKey } from "./questions";
import type { Mall, SavedVerdict } from "./types";
import type { Verdict } from "./verdict";

const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";
const SRC_KEY = "dasibom.src";
/** 질문 세트 이름. 질문·판정이 바뀐 데이터와 섞어 보지 않도록 이벤트에 붙인다 */
const QUESTION_SET = "v3";
const HOME_VIEWED_KEY = "dasibom.homeViewed";
let ready = false;

/** 접속 경로(?src=ut)를 이 탭의 세션 동안 기억한다. 앱 어느 화면에서 열어도 맨 먼저 부른다 */
export function captureSource(): "ut" | "general" {
  try {
    const src = sourceFrom(window.location.search, sessionStorage.getItem(SRC_KEY));
    if (src === "ut") sessionStorage.setItem(SRC_KEY, "ut");
    return src;
  } catch {
    return "general";
  }
}

// 이벤트마다 붙는 공통 속성: src, is_sample, app_version (+ 판단 흐름이면 decision_id)
// 상품명·상품 URL·자유 입력은 보내지 않는다. 같은 브라우저는 믹스패널의 익명 id(localStorage)로 이어진다
type Common = { isSample: boolean; decisionId?: string; rejudge?: boolean };

const ME_KEY = "dasibom.me";

/** 이 브라우저의 기록이 꺼져 있는지 (?me=1 로 끔, ?me=0 으로 켬) */
export function isRecordingOff(): boolean {
  try {
    return recordingOffFrom(window.location.search, localStorage.getItem(ME_KEY));
  } catch {
    return false;
  }
}

function init() {
  if (!token) return false;
  if (!ready) {
    mixpanel.init(token, {
      persistence: "localStorage", // 익명 사용자 id를 브라우저에 유지한다 (reset·identify는 쓰지 않는다)
      autocapture: false,
      track_pageview: false,
      record_sessions_percent: 0, // 세션 리플레이 사용 안 함
    });
    ready = true;
  }
  return true;
}

/** ?me=1 이면 이 브라우저를 기록에서 빼고(localStorage 표시 + opt out), ?me=0 이면 되돌린다. 기록이 꺼져 있으면 true */
export function applyRecordingSwitch(): boolean {
  try {
    const me = new URLSearchParams(window.location.search).get("me");
    if (me === "1") localStorage.setItem(ME_KEY, "1");
    else if (me === "0") localStorage.removeItem(ME_KEY);
    const off = localStorage.getItem(ME_KEY) === "1";
    if (init()) {
      if (off) mixpanel.opt_out_tracking();
      else if (me === "0") mixpanel.clear_opt_in_out_tracking(); // opt_in_tracking은 $opt_in 이벤트를 따로 보내서 쓰지 않는다
    }
    return off;
  } catch {
    return false;
  }
}

function track(event: string, common: Common, properties: Record<string, unknown> = {}) {
  if (isRecordingOff() || !init()) return;
  mixpanel.track(event, {
    ...properties,
    src: captureSource(),
    is_sample: common.isSample,
    app_version: APP_VERSION,
    ...(common.decisionId && { decision_id: common.decisionId }),
    ...rejudgeProps(common.rejudge), // 다시 판단 흐름에서만 is_rejudge: true. 첫 판정 흐름의 이벤트는 그대로
  });
}

// 의도하지 않은 중복(리렌더링, 새로고침 뒤 복귀, 결과 재진입)을 막는다
const sent = new Set<string>();
const once = (key: string) => (sent.has(key) ? false : (sent.add(key), true));
const lastClick = new Map<string, number>();
const notDoubleTap = (key: string, ms = 1000) => {
  const now = Date.now();
  if (now - (lastClick.get(key) ?? 0) < ms) return false;
  lastClick.set(key, now);
  return true;
};

const real = (decisionId: string, rejudge?: boolean): Common => ({ isSample: false, decisionId, rejudge });

/** 상품 입력을 마침. 이 판단 흐름의 decision_id가 여기서 시작된다 */
export const trackProductSubmitted = (decisionId: string, mall: Mall, price: number, category: Category, categorySource: "auto" | "manual" | "capture") =>
  track("product_submitted", real(decisionId), { shop: shopCode(mall), price_range: priceRange(price), category, category_source: categorySource });

/** 1번 질문의 "바꾸기" 시트에서 카테고리를 바꿈 */
export const trackCategoryChanged = (decisionId: string, from: Category, to: Category, rejudge?: boolean) =>
  track("category_changed", real(decisionId, rejudge), { from, to });

/** 질문에 답함(질문 4개). answer는 질문 코드값. 답을 바꾸면 같은 step의 이벤트가 또 온다 → 집계는 decision_id+step의 마지막 이벤트를 최종 답으로 본다 */
export const trackQuestionAnswered = (decisionId: string, step: 1 | 2 | 3 | 4, question: QuestionKey, answer: string, rejudge?: boolean) =>
  track("question_answered", real(decisionId, rejudge), { step, question, answer, question_set: QUESTION_SET });

/** 판정의 측정 값. 원 단위 값은 보내지 않는다 */
export type ViewDetail = { category: Category };

const detailProps = (d?: ViewDetail) =>
  d && {
    category: d.category,
    question_set: QUESTION_SET,
  };

/** 결과를 봄. 같은 판단·같은 답이면 한 번만 */
export function trackDecisionViewed(verdict: Verdict, ctx: { decisionId: string; answers: object; rejudge?: boolean }, detail?: ViewDetail) {
  if (once(`view|${ctx.decisionId}|${JSON.stringify(ctx.answers)}`)) {
    track("decision_viewed", real(ctx.decisionId, ctx.rejudge), { verdict: verdictCode(verdict), ...detailProps(detail) });
  }
}

export type ResultAction = "shop" | "save" | "retry" | "home" | "expand";
export const trackResultAction = (action: ResultAction, verdict: Verdict, decisionId: string, rejudge?: boolean) => {
  // 펼쳐 보기는 같은 판단에서 한 번만
  const key = `action|${decisionId}|${action}`;
  if (action === "expand" ? once(key) : notDoubleTap(key)) {
    track("result_action_clicked", real(decisionId, rejudge), { action, verdict: verdictCode(verdict) });
  }
};

/** 홈의 "다시 볼 상품" 목록을 봄 (페이지를 한 번 열 때 한 번) */
export const trackSavedListViewed = (count: number) => {
  if (once("saved-list")) track("saved_list_viewed", { isSample: false }, { count });
};

/** 실제로 저장에 성공했을 때만 */
export const trackDecisionSaved = (verdict: SavedVerdict, decisionId: string, rejudge?: boolean) => {
  if (once(`saved|${decisionId}|${verdict}`)) track("decision_saved", real(decisionId, rejudge), { verdict });
};

/** 홈을 봄. 같은 탭에서 한 번 (새로고침하거나 홈에 다시 와도 안 보낸다) */
export function trackHomeViewed() {
  if (isRecordingOff() || !once("home-viewed")) return;
  try {
    if (sessionStorage.getItem(HOME_VIEWED_KEY)) return;
    sessionStorage.setItem(HOME_VIEWED_KEY, "1");
  } catch {
    // sessionStorage를 못 쓰면 페이지를 연 동안 한 번만
  }
  track("home_viewed", { isSample: false });
}

// 캡처 흐름. 상품명·가격 숫자·이미지는 보내지 않는다

/** 홈에서 사진을 골랐을 때. bytes는 줄인 사진의 크기 (줄이지 못했으면 없음) */
export const trackCaptureStarted = (bytes?: number) =>
  track("capture_started", { isSample: false }, bytes === undefined ? {} : { size_kb_range: sizeKbRange(bytes) });

type Parsed = { items: CaptureItem[] } | { failure: CaptureFailure };

/** 읽기가 끝났을 때, 읽기 한 번에 한 번. ms는 서버에 보냈을 때만, byDevice는 기기 한도로 안 보낸 경우 */
export function trackCaptureParsed(readId: string, parsed: Parsed, { ms, byDevice }: { ms?: number; byDevice?: boolean } = {}) {
  if (!once(`parsed|${readId}`)) return;
  track("capture_parsed", { isSample: false }, {
    ...("items" in parsed
      ? {
          result: "success",
          item_count: parsed.items.length,
          price_found: parsed.items[0].price !== null,
          mall: shopCode(parsed.items[0].mall),
          category: parsed.items[0].category,
        }
      : { result: parsed.failure, price_found: false }),
    ...(ms !== undefined && { ms_range: msRange(ms) }),
    ...(byDevice && { limit_by: "device" }),
  });
}

export const trackCaptureConfirmed = (edited: EditedField[], pickedIndex: number, itemCount: number) => {
  if (notDoubleTap("capture-confirmed")) {
    track("capture_confirmed", { isSample: false }, { edited_fields: edited, edited_count: edited.length, picked_index: pickedIndex, item_count: itemCount });
  }
};

/** 확인 화면이나 읽는 중 화면에서 나감 */
export const trackCaptureAbandoned = (at: "reading" | "confirm") => {
  if (notDoubleTap(`abandon|${at}`)) track("capture_abandoned", { isSample: false }, { at });
};

/** 홈에서 "직접 입력하기"를 누름 */
export const trackCtaClicked = () => {
  if (notDoubleTap("cta")) track("cta_clicked", { isSample: false });
};

// 홈 목록 안 버튼 (신규 사양에 없는 기존 이벤트라 그대로 두고 공통 속성만 붙인다)
export type SavedAction = "view_shop" | "rejudge" | "dismiss" | "expand" | "view_result" | "undo_dismiss";
/** isDue: "다시 물어볼 때예요" 배지가 붙은 상품의 다시 판단에만 is_due: true를 보낸다 */
export const trackSavedItemAction = (action: SavedAction, isReturnVisit: boolean, verdict?: SavedVerdict, isDue?: boolean) => {
  if (notDoubleTap(`saved-item|${action}`, 500)) {
    track("saved_item_action", { isSample: false }, { action, is_return_visit: isReturnVisit, ...(verdict && { verdict }), ...(isDue && { is_due: true }) });
  }
};
