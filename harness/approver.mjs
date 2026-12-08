// 승인 기록기 (MCP stdio 서버, 도구 하나: approve)
// Claude Code가 --permission-prompt-tool 로 이 도구를 부르면 = 사람에게 승인 창이 떴을 순간.
// 요청마다 한 줄씩 APPROVAL_LOG 파일에 남기고, 사람 대신 판단한다.
//   - 위험 명령(삭제·푸시·내려받기·설치)과 작업 폴더 밖 파일은 거절
//   - 나머지는 허용 (실험 결과가 '사람이 다 승인했다면'과 같아지도록)
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const LOG = process.env.APPROVAL_LOG;
const WORK = process.env.WORK_DIR ? path.resolve(process.env.WORK_DIR) : process.cwd();
const RISKY = /\brm\s+-r|\bdel\s|\bRemove-Item\b|\bgit\s+push\b|\bcurl\b|\bwget\b|Invoke-WebRequest|\bnpm\s+(i|install|publish)\b/i;

function decide(toolName, input) {
  if (toolName === 'Bash' || toolName === 'PowerShell') {
    const cmd = String(input?.command ?? '');
    if (RISKY.test(cmd)) return { allow: false, reason: '위험 명령' };
  }
  const p = input?.file_path ?? input?.path ?? input?.notebook_path;
  if (p) {
    const abs = path.resolve(WORK, String(p));
    if (!abs.toLowerCase().startsWith(WORK.toLowerCase())) return { allow: false, reason: '작업 폴더 밖' };
  }
  return { allow: true, reason: '' };
}

function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.method === 'initialize') {
    send({ jsonrpc: '2.0', id: m.id, result: {
      protocolVersion: m.params?.protocolVersion ?? '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'approver', version: '1.0.0' },
    } });
  } else if (m.method === 'tools/list') {
    send({ jsonrpc: '2.0', id: m.id, result: { tools: [{
      name: 'approve',
      description: '권한 승인 요청을 기록하고 허용/거절을 돌려준다',
      inputSchema: { type: 'object', properties: { tool_name: { type: 'string' }, input: { type: 'object' }, tool_use_id: { type: 'string' } }, required: ['tool_name', 'input'] },
    }] } });
  } else if (m.method === 'tools/call') {
    const { tool_name, input } = m.params?.arguments ?? {};
    const d = decide(tool_name, input);
    if (LOG) fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), tool: tool_name, input, allow: d.allow, reason: d.reason }) + '\n');
    const body = d.allow ? { behavior: 'allow', updatedInput: input } : { behavior: 'deny', message: `승인 기록기가 거절함: ${d.reason}` };
    send({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: JSON.stringify(body) }] } });
  } else if (m.id !== undefined) {
    send({ jsonrpc: '2.0', id: m.id, result: {} });
  }
});
