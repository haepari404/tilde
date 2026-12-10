"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { QUESTIONS, WHEN_TEXT, type Answers, type Item } from "@/lib/types";
import { loadSaved } from "@/lib/saved";
import { formatPrice } from "@/lib/format";
import { goHome } from "@/lib/nav";
import { guessKind } from "@/lib/kind";
import { Silhouette } from "./HeroCollage";
import { ItemForm } from "./ItemForm";
import { ResultView } from "./ResultView";
import { Logo } from "./ui";

// 단계는 주소의 ?step= 에 둔다 (휴대폰의 뒤로 가기가 이전 단계로 가도록)
// 0=입력, 1~3=질문, 4=결론
const RESULT = QUESTIONS.length + 1;

export function TryFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const waitingId = params.get("id");
  const [item, setItem] = useState<Item | null>(null);
  const [answers, setAnswers] = useState<Partial<Answers>>({});

  // 단계를 바꿀 때 방문 기록을 쌓지 않는다(replace). 입력·질문·결과 화면이 기록에 남지 않는다
  const go = (step: number) => window.history.replaceState(null, "", `/try?step=${step}`);

  // 기다리던 상품을 다시 판단할 때는 질문부터
  useEffect(() => {
    if (!waitingId) return;
    const found = loadSaved().find((w) => w.id === waitingId);
    if (found) setItem({ id: found.id, name: found.name, price: found.price, mall: found.mall });
    window.history.replaceState(null, "", found ? "/try?step=1" : "/try");
  }, [waitingId]);

  const complete = QUESTIONS.every((q) => answers[q.key]);
  let step = Number(params.get("step") ?? 0);
  if (!item || !Number.isInteger(step) || step < 0 || step > RESULT) step = 0;
  if (step === RESULT && !complete) step = 1;

  function restart() {
    setItem(null);
    setAnswers({});
    window.history.replaceState(null, "", "/try");
  }

  if (waitingId) return null;

  const question = step >= 1 && step < RESULT ? QUESTIONS[step - 1] : null;

  return (
    <>
      <header className="flex items-center gap-1 px-3 pb-1 pt-[calc(env(safe-area-inset-top)+0.25rem)]">
        <button type="button" aria-label="뒤로 가기" onClick={() => {
            if (step === RESULT) goHome(router);
            else if (step >= 1) go(step - 1);
            else router.back();
          }} className="h-11 w-11 text-2xl">
          ‹
        </button>
        <Logo />
      </header>

      {step === 0 && (
        <ItemForm
          key={item?.id ?? "new"}
          initial={item}
          onSubmit={(next) => {
            setItem(next);
            go(1);
          }}
        />
      )}

      {question && (
        <div className="px-5 pt-2">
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
            {step}/{QUESTIONS.length}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold">{question.title}</h1>
          <div className="mt-6 space-y-3">
            {question.options.map((option) => (
              <button
                key={`${question.key}-${option}`}
                type="button"
                aria-pressed={answers[question.key] === option}
                onClick={() => {
                  setAnswers((a) => ({ ...a, [question.key]: option }));
                  go(step + 1);
                }}
                className={`h-16 w-full rounded-2xl border text-base font-bold ${
                  answers[question.key] === option ? "border-ink bg-soft text-ink" : "border-line"
                }`}
              >
                {question.key === "when" ? WHEN_TEXT[option as Answers["when"]] : option}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === RESULT && item && complete && (
        <ResultView item={item} answers={answers as Answers} onRestart={restart} />
      )}
    </>
  );
}
