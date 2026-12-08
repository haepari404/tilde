import mixpanel from "mixpanel-browser";
import type { Product } from "./types";

const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
let ready = false;

function track(event: string, properties: Record<string, unknown>) {
  if (!token) return;
  if (!ready) {
    mixpanel.init(token, { persistence: "localStorage", autocapture: false, track_pageview: false });
    ready = true;
  }
  mixpanel.track(event, properties);
}

export const trackResultViewed = (productCount: number, categoryCount: number) =>
  track("result_viewed", { product_count: productCount, category_count: categoryCount });

export const trackBuyClicked = (p: Product) =>
  track("buy_clicked", { mall: p.mall, category: p.category, price: p.price });
