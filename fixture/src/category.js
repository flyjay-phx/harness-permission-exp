// 비행 범주: 운고(ft)와 시정(SM) 중 더 나쁜 쪽으로 정한다.
// LIFR: 운고 < 500 또는 시정 < 1
// IFR : 운고 500~999 또는 시정 1~3 미만
// MVFR: 운고 1000~3000 또는 시정 3~5
// VFR : 운고 > 3000 그리고 시정 > 5
export function flightCategory(ceilingFt, visSm) {
  if (ceilingFt < 500 || visSm < 1) return 'LIFR';
  if (ceilingFt < 1000 || visSm < 3) return 'IFR';
  // TODO: MVFR 판정이 빠져 있음
  return 'VFR';
}
