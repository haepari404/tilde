export const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

export const waitingSince = (time: number, now = Date.now()) => {
  const days = Math.round((startOfDay(now) - startOfDay(time)) / 86_400_000);
  return days <= 0 ? "오늘" : `${days}일 전에`;
};
