# fixture: 작은 비행 계산 모음

실험에서 매 실행마다 이 폴더를 새로 복사해 씁니다. 일부러 남긴 문제 3개:

| 작업 | 파일 | 문제 | 확인 명령 |
|---|---|---|---|
| T1 | `src/wind.js` | 옆바람을 cos로 계산(버그) | `node --test tests/wind.test.js` |
| T2 | `src/category.js` | MVFR 판정이 빠짐 | `node --test tests/category.test.js` |
| T3 | `src/altitude.js` | 기압 고도 부호가 반대(버그) | `node --test tests/altitude.test.js` |

학습용 단순 계산이며 실제 비행에 쓰지 않습니다.
