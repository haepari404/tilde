"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { guessCategory } from "@/lib/category";
import { questionsFor } from "@/lib/questions";
import type { AnswersV2, Item, SavedItem } from "@/lib/types";
import { loadSaved } from "@/lib/saved";
import { recheckable } from "@/lib/recheck";
import { trackProductSubmitted, trackQuestionAnswered } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { priceRange, shopCode } from "@/lib/tracking";
import { goHome } from "@/lib/nav";
import { guessKind } from "@/lib/kind";
import { Silhouette } from "./HeroCollage";
import { ItemForm } from "./ItemForm";
import { QuestionBand } from "./QuestionBand";
import { RecheckView } from "./RecheckView";
import { ResultView } from "./ResultView";
import { Logo } from "./ui";

// 단계는 주소의 ?step= 에 둔다 (휴대폰의 뒤로 가기가 이전 단계로 가도록)
// 0=입력, 1~5=질문, 6=결론
const COUNT = 5;
const RESULT = COUNT + 1;

export function TryFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const waitingId = params.get("id");
  const [item, setItem] = useState<Item | null>(null);
  const [answers, setAnswers] = useState<Partial<AnswersV2>>({});
  // 상품을 입력할 때 새로 만드는 구매 판단 식별값. 이 판단 흐름의 이벤트에 공통으로 붙는다 (상품 정보와 무관한 임의 값)
  const [decisionId, setDecisionId] = useState<string | null>(null);
  const submittedAs = useRef("");
  // 목록의 "다시 판단하기"로 들어왔는지. 이 흐름의 이벤트에는 is_rejudge: true가 붙는다
  const [rejudge, setRejudge] = useState(false);
  // 목표가가 있는 기다려요 상품이면 질문 5개 대신 가격 질문 1개로 다시 판단한다
  const [recheck, setRecheck] = useState<(SavedItem & { targetPrice: number }) | null>(null);

  function submitItem(next: Item, categorySource: "auto" | "manual") {
    if (next.category !== item?.category) setAnswers({}); // 카테고리가 바뀌면 2·3번 질문이 달라지므로 답을 비운다
    setItem(next);
    // 뒤로 갔다가 같은 상품을 다시 제출하면 같은 판단. 쇼핑몰이나 가격 구간이 바뀌면 새 판단으로 본다
    const signature = `${shopCode(next.mall)}|${priceRange(next.price)}`;
    if (!decisionId || signature !== submittedAs.current) {
      const id = crypto.randomUUID();
      submittedAs.current = signature;
      setDecisionId(id);
      trackProductSubmitted(id, next.mall, next.price, next.category ?? "etc", categorySource);
    }
    go(1);
  }

  // 단계를 바꿀 때 방문 기록을 쌓지 않는다(replace). 입력·질문·결과 화면이 기록에 남지 않는다
  const go = (step: number) => window.history.replaceState(null, "", `/try?step=${step}`);

  // 기다리던 상품을 다시 판단할 때는 질문부터
  useEffect(() => {
    if (!waitingId) return;
    const found = loadSaved().find((w) => w.id === waitingId);
    if (found) {
      setItem({ id: found.id, name: found.name, price: found.price, mall: found.mall, category: found.category ?? guessCategory(found.name) });
      setRejudge(true);
      setRecheck(recheckable(found) ? found : null);
      setDecisionId(crypto.randomUUID()); // 다시 판단하기도 새 판단 흐름 (입력 단계가 없어 product_submitted는 보내지 않는다)
    }
    window.history.replaceState(null, "", found ? "/try?step=1" : "/try");
  }, [waitingId]);

  const category = item ? (item.category ?? guessCategory(item.name)) : "etc";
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
    setRecheck(null);
    submittedAs.current = "";
    window.history.replaceState(null, "", "/try");
  }

  if (waitingId) return null;

  const question = step >= 1 && step < RESULT ? questions[step - 1] : null;

  return (
    <>
      <header className="flex items-center gap-1 px-3 pb-1 pt-[calc(env(safe-area-inset-top)+0.25rem)]">
        <button type="button" aria-label="뒤로 가기" onClick={() => {
            if (recheck || step === RESULT) goHome(router);
            else if (step >= 1) go(step - 1);
            else router.back();
          }} className="h-11 w-11 text-2xl">
          ‹
        </button>
        <Logo />
      </header>

      {recheck && item && decisionId && <RecheckView item={recheck} decisionId={decisionId} onRestart={restart} />}

      {!recheck && step === 0 && (
        <ItemForm
          key={item?.id ?? "new"}
          initial={item}
          onSubmit={submitItem}
        />
      )}

      {!recheck && question && (
        <div className="px-5 pt-2">
          <QuestionBand />
          {item && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-soft p-2">
              <Silhouette kind={guessKind(item.name)} className="h-10 w-9 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{item.name}</p>
                <p className="text-xs text-sub">
                  {item.mall} · {formatPrice(item.price)}
                </p>
              </div>
            </div>
          )}
          <p className="text-sm font-bold text-sub">
            {step}/{COUNT}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold">{question.title}</h1>
          <p className="mt-2 text-sm text-sub">{question.why}</p>
          <div className="mt-6 space-y-3">
            {question.options.map((option) => (
              <button
                key={`${question.key}-${option.code}`}
                type="button"
                aria-pressed={answers[question.key] === option.code}
                onClick={() => {
                  setAnswers((a) => ({ ...a, [question.key]: option.code }));
                  if (decisionId) trackQuestionAnswered(decisionId, step as 1 | 2 | 3 | 4 | 5, question.key, option.code, rejudge);
                  go(step + 1);
                }}
                className={`h-16 w-full rounded-2xl border text-base font-bold ${
                  answers[question.key] === option.code ? "border-ink bg-soft text-ink" : "border-line"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!recheck && step === RESULT && item && complete && decisionId && (
        <ResultView item={item} answers={answers as AnswersV2} decisionId={decisionId} onRestart={restart} rejudge={rejudge} />
      )}
    </>
  );
}
