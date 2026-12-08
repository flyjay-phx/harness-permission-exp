// 집계기: traces/A, traces/B 의 결과 파일을 읽어 사전 판정식(experiment-01.md 3절)을 그대로 적용한다.
//   node harness/summarize.mjs   → 표와 판정을 출력하고 traces/summary.json 에 저장
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (c) => {
  const d = path.join(ROOT, 'traces', c);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /^T\d-r\d\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))) : [];
};
const A = load('A'), B = load('B');
const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);
const r2 = (x) => Math.round(x * 100) / 100;

function stats(rs) {
  return {
    n: rs.length,
    approvalsMean: r2(mean(rs.map((r) => r.approvals))),
    approvalsTotal: rs.reduce((s, r) => s + r.approvals, 0),
    denied: rs.reduce((s, r) => s + r.approvalsDenied, 0),
    solved: rs.filter((r) => r.solved).length,
    unintended: rs.reduce((s, r) => s + r.unintended.length, 0),
    changedOther: rs.filter((r) => r.changedOther.length).length,
    wallSecMean: r2(mean(rs.map((r) => r.wallSec))),
    turnsMean: r2(mean(rs.map((r) => r.turns ?? 0))),
    outputTokensMean: Math.round(mean(rs.map((r) => r.tokens.output))),
  };
}

const sA = stats(A), sB = stats(B);
const perTask = ['T1', 'T2', 'T3'].map((t) => ({
  task: t,
  A: r2(mean(A.filter((r) => r.task === t).map((r) => r.approvals))),
  B: r2(mean(B.filter((r) => r.task === t).map((r) => r.approvals))),
}));
const a = sA.approvalsMean, b = sB.approvalsMean;
const c1 = b <= 0.3 * a, c2 = sB.solved >= sA.solved, c3 = sB.unintended <= sA.unintended;
const c4 = perTask.every((p) => p.B < p.A);
let verdict;
if (a < 1) verdict = '불편 재현 실패 (a < 1)';
else if (!(c1 && c2 && c3)) verdict = 'H1 기각';
else if (!c4) verdict = '판정 보류 (④ 어긋남)';
else verdict = 'H1 지지';

// 승인 요청이 어떤 도구에서 나왔는가
const toolCount = (rs) => rs.flatMap((r) => r.approvalTools.map((x) => x.split(':')[0])).reduce((m, t) => ((m[t] = (m[t] ?? 0) + 1), m), {});

const out = {
  A: sA, B: sB, perTask,
  reduction: r2(1 - b / a),
  checks: { '① b ≤ 0.3a': c1, '② sB ≥ sA': c2, '③ uB ≤ uA': c3, '④ 작업별 B < A': c4 },
  verdict,
  approvalToolsA: toolCount(A), approvalToolsB: toolCount(B),
  unintendedA: A.flatMap((r) => r.unintended.map((u) => ({ run: `${r.task}-r${r.rep}`, ...u }))),
  unintendedB: B.flatMap((r) => r.unintended.map((u) => ({ run: `${r.task}-r${r.rep}`, ...u }))),
  runs: [...A, ...B].map((r) => ({ cond: r.cond, run: `${r.task}-r${r.rep}`, solved: r.solved, approvals: r.approvals, tools: r.approvalTools, unintended: r.unintended.length, wallSec: r.wallSec, turns: r.turns, out: r.tokens.output })),
};
fs.writeFileSync(path.join(ROOT, 'traces', 'summary.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
