import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const files = ["app", "components", "lib"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => `${dir}/${f}`),
);

/** 주석과, 예전 상품에 저장돼 있어 바꿀 수 없는 답 값("좀 비싸요")을 빼고 본다. 화면에는 다른 문장으로 보여 준다 */
const copy = (file: string) =>
  readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1")
    .replaceAll('"좀 비싸요"', '""')
    .replaceAll("꺼짐", "");

test("화면 문구에 금지어, 글자 화살표, '질문 n개'가 없다", () => {
  assert.ok(files.length > 20);
  for (const file of files) assert.doesNotMatch(copy(file), /손해|짐|아까|비싸|불편|넘었|큰 금액|[‹›←→▴▾▲▼]|질문 ?\d+ ?개/, file);
});
