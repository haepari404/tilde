"use client";

import { useEffect } from "react";
import { trackCtaClicked, trackHomeViewed } from "@/lib/analytics";
import { FromHomeLink } from "./FromHomeLink";
import { primaryClass } from "./ui";

/** 홈의 주 버튼. 홈을 본 것(home_viewed)과 누른 것(cta_clicked)을 여기서 보낸다 */
export function HomeCta() {
  useEffect(() => trackHomeViewed(), []);
  return (
    <FromHomeLink href="/try" className={primaryClass} onClick={trackCtaClicked}>
      살까 말까 묻기
    </FromHomeLink>
  );
}
