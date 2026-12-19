"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_LABEL, guessCategory, type Category } from "@/lib/category";
import { questionsFor } from "@/lib/questions";
import type { Answers4, Item } from "@/lib/types";
import { loadSaved } from "@/lib/saved";
import { trackCategoryChanged, trackProductSubmitted, trackQuestionAnswered } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { priceRange, shopCode } from "@/lib/tracking";
import { goHome } from "@/lib/nav";
import { FALLBACK_TEXT, isCaptureFailure, type CaptureItem, type CaptureResult } from "@/lib/capture";
import { CaptureConfirm } from "./CaptureConfirm";
import { CaptureReading } from "./CaptureReading";
import { CategorySheet } from "./CategorySheet";
import { ItemForm } from "./ItemForm";
import { ResultView } from "./ResultView";
import { CategoryIcon } from "./CategoryIcon";
import { Header } from "./ui";

// 단계는 주소의 ?step= 에 둔다. 0=직접 입력, 1~4=질문, 5=결과
const COUNT = 4;
const RESULT = COUNT + 1;
// 고른 답이 켜진 것을 보여 주는 시간, 결과 직전에 숨 고르는 시간
const PICK_MS = 180;
const BREATH_MS = 500;

export function TryFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const againId = params.get("id");
  const [item, setItem] = useState<Item | null>(null);
  const [answers, setAnswers] = useState<Partial<Answers4>>({});
  // 상품을 입력할 때 새로 만드는 구매 판단 식별값. 이 판단 흐름의 이벤트에 공통으로 붙는다 (상품 정보와 무관한 임의 값)
  const [decisionId, setDecisionId] = useState<string | null>(null);
  const submittedAs = useRef("");
  // "지금 다시 결정하기"로 들어왔는지. 이 흐름의 이벤트에는 is_rejudge: true가 붙는다
  const [rejudge, setRejudge] = useState(false);
  const [sheet, setSheet] = useState(false);
  // 캡처에서 읽은 상품들. 새로고침하면 사라지고 직접 입력으로 간다
  const [captured, setCaptured] = useState<CaptureItem[] | null>(null);

  // 답을 고르고 다음 화면으로 가기 전까지의 기다림. 그동안은 다른 답을 받지 않는다
  const pending = useRef<ReturnType<typeof setTimeout>>(null);
  const [breathing, setBreathing] = useState(false);
  function cancelNext() {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    setBreathing(false);
  }
  useEffect(() => cancelNext, []);

  function next(from: number) {
    const move = () => {
      pending.current = null;
      setBreathing(false);
      go(from + 1);
    };
    pending.current = setTimeout(() => {
      if (from < COUNT) return move();
      setBreathing(true);
      pending.current = setTimeout(move, BREATH_MS);
    }, PICK_MS);
  }

  // 단계를 바꿀 때 방문 기록을 쌓지 않는다(replace)
  const go = (step: number) => window.history.replaceState(null, "", `/try?step=${step}`);

  function submitItem(next: Item, source: "auto" | "manual" | "capture" = "auto") {
    if (next.category !== item?.category) setAnswers({});
    setItem(next);
    // 뒤로 갔다가 같은 상품을 다시 제출하면 같은 판단. 쇼핑몰이나 가격 구간이 바뀌면 새 판단으로 본다
    const signature = `${shopCode(next.mall)}|${priceRange(next.price)}`;
    if (!decisionId || signature !== submittedAs.current) {
      const id = crypto.randomUUID();
      submittedAs.current = signature;
      setDecisionId(id);
      trackProductSubmitted(id, next.mall, next.price, next.category ?? "living", source);
    }
    go(1);
  }

  // 저장한 상품을 다시 판단할 때는 1번 질문부터
  useEffect(() => {
    if (!againId) return;
    const found = loadSaved().find((s) => s.id === againId);
    if (found) {
      setItem({ id: found.id, name: found.name, price: found.price, mall: found.mall, category: found.category ?? guessCategory(found.name) });
      setRejudge(true);
      setDecisionId(crypto.randomUUID()); // 다시 판단도 새 판단 흐름 (입력 단계가 없어 product_submitted는 보내지 않는다)
    }
    window.history.replaceState(null, "", found ? "/try?step=1" : "/try");
  }, [againId]);

  const category = item?.category ?? "living";
  const questions = questionsFor(category, item?.name);
  const complete = questions.every((q) => answers[q.key]);
  let step = Number(params.get("step") ?? 0);
  if (!item || !Number.isInteger(step) || step < 0 || step > RESULT) step = 0;
  if (step === RESULT && !complete) step = 1;

  function restart() {
    setItem(null);
    setAnswers({});
    setDecisionId(null);
    setRejudge(false);
    submittedAs.current = "";
  }

  function pickCategory(next: Category) {
    setSheet(false);
    if (!item || next === category) return;
    if (decisionId) trackCategoryChanged(decisionId, category, next, rejudge);
    setItem({ ...item, category: next });
    setAnswers({});
  }

  if (againId) return null;

  // 사진 읽기와 확인은 숫자 단계와 따로 (/try?step=read, confirm)
  function onRead(result: CaptureResult | null) {
    if (!result) return go(0); // 넘겨받은 사진이 없으면 안내 없이 직접 입력
    // 주소에 이유를 남겨 새로고침해도 안내가 보이게. 직접 입력을 제출하면 주소가 바뀌어 사라진다
    if (!result.ok) return window.history.replaceState(null, "", `/try?step=0&capture=${isCaptureFailure(result.reason) ? result.reason : "fail"}`);
    setCaptured(result.items);
    window.history.replaceState(null, "", "/try?step=confirm");
  }
  if (params.get("step") === "read") return <CaptureReading onDone={onRead} />;
  if (params.get("step") === "confirm" && captured) return <CaptureConfirm items={captured} onSubmit={submitItem} />;

  const question = step >= 1 && step < RESULT ? questions[step - 1] : null;

  const failure = params.get("capture");

  const back = () => {
    cancelNext();
    if (step === 1) goHome(router);
    else go(step - 1);
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header onBack={question ? back : step === 0 ? () => goHome(router) : undefined} />

      {step === 0 && (
        <div className="space-y-4 px-[18px] pt-4 pb-10">
          {isCaptureFailure(failure) && (
            <p role="status" className="rounded-2xl bg-surface-2 px-3.5 py-3 text-xs">
              {FALLBACK_TEXT[failure]}
            </p>
          )}
          <ItemForm key={item?.id ?? "new"} initial={item} onSubmit={submitItem} />
        </div>
      )}

      {breathing && step === COUNT && (
        <div role="status" className="flex flex-1 flex-col items-center justify-center pb-24">
          <span className="m-pop verdict-card-buy flex h-24 w-32 flex-col items-center justify-center gap-3 rounded-2xl">
            <span className="text-xs font-bold">TILDA</span>
            <span aria-hidden className="flex gap-2">
              {[0, 150, 300].map((delay) => (
                <span key={delay} className="size-2 rounded-full bg-on-pink motion-safe:animate-bounce" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </span>
          </span>
          <span className="sr-only">답을 정리하고 있어요</span>
        </div>
      )}

      {question && item && !(breathing && step === COUNT) && (
        <div className="flex flex-1 flex-col px-[18px] pt-4">
          <div className="flex items-center gap-3 rounded-2xl bg-surface px-3.5 py-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2">
              <CategoryIcon category={category} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold">{item.name}</p>
              <p className="truncate text-xs text-sub">
                {step > 1 && `${CATEGORY_LABEL[category]} · `}
                {item.mall} · {formatPrice(item.price)}
              </p>
            </div>
            {step === 1 && (
              <button type="button" onClick={() => setSheet(true)} className="min-h-9 shrink-0 rounded-full border border-line px-2.5 text-xs text-sub">
                <b className="font-bold text-ink">{CATEGORY_LABEL[category]}</b> · <span className="underline">바꾸기</span>
              </button>
            )}
          </div>
          <div aria-hidden className="mt-5 h-1 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-pink motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${(step / COUNT) * 100}%` }} />
          </div>
          <div key={step} className="m-slide">
          <p className="mt-4 text-xs font-bold text-sub">
            {step}/{COUNT} · <span className="text-pink">{question.topic}</span>
          </p>
          <h1 className="mt-2 text-2xl font-bold whitespace-pre-line">{question.title}</h1>
          <p className="mt-1.5 text-base text-sub">{question.why}</p>
          <div className="mt-6 space-y-2.5">
            {question.options.map((option) => (
              <button
                key={`${question.key}-${option.code}`}
                type="button"
                data-answer={option.code}
                aria-pressed={answers[question.key] === option.code}
                onClick={() => {
                  if (pending.current) return;
                  setAnswers((a) => ({ ...a, [question.key]: option.code }));
                  if (decisionId) trackQuestionAnswered(decisionId, step as 1 | 2 | 3 | 4, question.key, option.code, rejudge);
                  next(step);
                }}
                className={`w-full rounded-2xl border p-[18px] text-left text-base font-bold ${answers[question.key] === option.code ? "border-[1.5px] border-pink bg-pink/15" : "border-line bg-surface"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          </div>
          <button type="button" onClick={back} className="mx-auto mt-auto min-h-11 px-4 py-6 text-xs text-sub underline">
            {step === 1 ? "처음으로" : "이전 질문"}
          </button>
          {sheet && <CategorySheet current={category} onPick={pickCategory} onClose={() => setSheet(false)} />}
        </div>
      )}

      {step === RESULT && item && complete && decisionId && (
        <ResultView item={item} answers={answers as Answers4} decisionId={decisionId} onRestart={restart} rejudge={rejudge} />
      )}
    </div>
  );
}
