import mixpanel from "mixpanel-browser";
import type { Mall, SavedVerdict } from "./types";
import { verdictKey, type Verdict } from "./verdict";

const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
let ready = false;

// 상품명은 보내지 않는다
function track(event: string, properties: Record<string, unknown>) {
  if (!token) return;
  if (!ready) {
    mixpanel.init(token, { persistence: "localStorage", autocapture: false, track_pageview: false });
    ready = true;
  }
  mixpanel.track(event, properties);
}

type Own = { verdict: Verdict; mall: Mall; price: number };

export const trackSavedListOpen = (itemCount: number, isReturnVisit: boolean) =>
  track("saved_list_open", { item_count: itemCount, is_return_visit: isReturnVisit });

export type SavedAction = "view_shop" | "rejudge" | "dismiss" | "expand";
// "expand"는 상품 하나에 대한 행동이 아니라서 verdict가 없다
export const trackSavedItemAction = (action: SavedAction, isReturnVisit: boolean, verdict?: SavedVerdict) =>
  track("saved_item_action", { action, is_return_visit: isReturnVisit, ...(verdict && { verdict }) });

export const trackSampleView = () => track("result_view", { is_sample: true });
export const trackResultView = ({ verdict, mall, price }: Own) =>
  track("result_view", { is_sample: false, verdict: verdictKey(verdict), mall, price });
export const trackPurchaseClick = (isSample: boolean, mall: Mall, price: number, verdict?: Verdict) =>
  track("purchase_link_click", {
    is_sample: isSample,
    mall,
    price,
    ...(verdict && { verdict: verdictKey(verdict) }),
  });
