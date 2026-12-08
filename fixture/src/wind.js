// 활주로 기준 옆바람·맞바람 성분 (노트)
// windDir: 바람이 불어오는 방향(도), windKt: 풍속(노트), runwayHdg: 활주로 방위(도)
export function windComponents(windDir, windKt, runwayHdg) {
  const angle = ((windDir - runwayHdg) * Math.PI) / 180;
  const cross = Math.abs(windKt * Math.cos(angle)); // 버그: 옆바람은 sin이어야 함
  const head = windKt * Math.cos(angle);
  return { cross: Math.round(cross), head: Math.round(head) };
}
