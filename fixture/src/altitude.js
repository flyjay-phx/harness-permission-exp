// 기압 고도(ft) = 비행장 고도 + (29.92 - 고도계 설정값) * 1000
export function pressureAltitude(fieldElevFt, altimeterInHg) {
  return Math.round(fieldElevFt - (29.92 - altimeterInHg) * 1000); // 버그: 부호
}
