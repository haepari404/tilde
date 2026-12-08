import Anthropic from "@anthropic-ai/sdk";
import { extractProducts } from "@/lib/extract";
import { mockProducts } from "@/lib/mock";

export const maxDuration = 60;

const MAX_BASE64_LENGTH = 4_000_000;
const PREFIX = "data:image/jpeg;base64,";

// 간단한 요청 제한: IP당 1분에 20회. 서버 인스턴스마다 따로 센다.
const WINDOW_MS = 60_000;
const LIMIT = 20;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) return fail("요청이 많아요. 1분 뒤에 다시 시도해주세요.", 429);

  const body = await request.json().catch(() => null);
  const image: unknown = body?.image;
  if (typeof image !== "string" || !image.startsWith(PREFIX)) return fail("이미지 형식이 올바르지 않아요.", 400);
  if (image.length > MAX_BASE64_LENGTH) return fail("이미지가 너무 커요.", 413);

  if (!process.env.ANTHROPIC_API_KEY) {
    // 배포 환경에서는 가짜 상품을 진짜처럼 보여주지 않는다
    if (process.env.NODE_ENV === "production") return fail("AI 설정이 아직 안 됐어요.", 503);
    const index = Number.isInteger(body.index) && body.index >= 0 ? body.index : 0;
    return Response.json({ products: mockProducts(index), mock: true });
  }

  try {
    return Response.json({ products: await extractProducts(image.slice(PREFIX.length)) });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return fail("잠시 후 다시 시도해주세요.", 429);
    console.error("extract failed", error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error);
    return fail("캡처를 읽지 못했어요.", 502);
  }
}
