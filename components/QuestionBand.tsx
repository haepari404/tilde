/** 질문 화면 위의 띠. 홈의 그래픽(배경 마젠타 + 크림 실루엣)을 자르지 않고 가운데에 작게 둔다. 장식이다 */
export function QuestionBand() {
  return (
    <div aria-hidden="true" className="-mx-5 mb-4 h-[120px] bg-[#AD2758]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/hero-top.svg" alt="" className="h-full w-full object-contain" />
    </div>
  );
}
