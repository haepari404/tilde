// 홈/목록에서 고른 파일을 "읽는 중" 화면으로 넘기기 위한 메모리 저장소.
// 새로고침하면 비워진다.
let files: File[] = [];
let batch: { ids: string[]; mock: boolean } | null = null;

export const setQueue = (next: File[]) => {
  files = next;
  batch = null;
};
export const getQueue = () => files;
export const clearQueue = () => {
  files = [];
};
export const addToBatch = (ids: string[], mock: boolean) => {
  batch = { ids: [...(batch?.ids ?? []), ...ids], mock: mock || (batch?.mock ?? false) };
};
export const getBatch = () => batch;
