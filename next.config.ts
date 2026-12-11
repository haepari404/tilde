import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

// 측정 이벤트의 app_version: package.json의 version (12/15 출시 1.0.0, 12/22 개선 버전은 1.1.0처럼 올린다)
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_VERSION: version },
};

export default nextConfig;
