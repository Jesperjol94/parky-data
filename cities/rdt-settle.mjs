// After the daily re-apply chain (reparse, overlay, temp, trim, tiny): keeps the commit to what really changed, and
// stops the job when the result looks wrong. Used by .github/workflows/roadworks.yml on main (runs without Claude).
//   node cities/rdt-settle.mjs cities/rdt        exit 0 = fine (also when nothing changed), 1 = do not publish
// 1. A municipality file whose only change is its "built" time goes back to the committed copy (phones would download it
//    again for nothing); so do the per-municipality reports under check/. Run rdt-index.mjs afterwards.
// 2. Stops: a file that cannot be read or lost its structure, more than 3 % of all lines gone, or a municipality with
//    30 lines or more that lost over a third of them. A day when many regulations end is far below that.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const git = (...a) => execFileSync('git', a, { maxBuffer: 1 << 28 }).toString();
export const sameButBuilt = (a, b) => JSON.stringify({ ...a, built: 0 }) === JSON.stringify({ ...b, built: 0 });

// rows: [{ id, before, after }] lines per municipality → list of reasons not to publish
export function alarms(rows) {
  const out = []; const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  const b = sum('before'), a = sum('after');
  if (b - a > b * 0.03) out.push(`${b - a} of ${b} lines gone (more than 3 %)`);
  for (const r of rows) if (r.before >= 30 && r.before - r.after > r.before / 3) out.push(`${r.id}: ${r.before} → ${r.after} lines`);
  return out;
}

const asScript = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (asScript) {
  const dir = process.argv[2] || 'cities/rdt';
  git('checkout', '--', `${dir}/check`);
  const changed = git('diff', '--name-only', '--', dir).split('\n').filter((f) => f.endsWith('.json') && !f.endsWith('/index.json') && path.dirname(f) === dir);
  const back = [], rows = [], kept = [];
  for (const row of JSON.parse(git('show', `HEAD:${dir}/index.json`)).cities) {
    const f = `${dir}/${row.id}.json`; if (changed.includes(f)) continue;
    const n = JSON.parse(fs.readFileSync(f, 'utf8')).segments.length; rows.push({ id: row.id, before: n, after: n });
  }
  for (const f of changed) {
    const was = JSON.parse(git('show', `HEAD:${f}`)); let now;
    try { now = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(`STOP ${f}: ${e.message}`); process.exit(1); }
    if (!Array.isArray(now.segments) || !now.bounds || now.kommunkod !== was.kommunkod) { console.log(`STOP ${f}: structure lost`); process.exit(1); }
    rows.push({ id: path.basename(f, '.json'), before: was.segments.length, after: now.segments.length });
    if (sameButBuilt(was, now)) back.push(f); else kept.push(f);
  }
  if (back.length) git('checkout', '--', ...back);
  const bad = alarms(rows);
  console.log(`${kept.length} municipalities really changed${kept.length ? ': ' + kept.map((f) => path.basename(f, '.json')).join(', ') : ''}; ${back.length} put back (only the time changed)`);
  console.log(`lines ${rows.reduce((n, r) => n + r.before, 0)} → ${rows.reduce((n, r) => n + r.after, 0)}`);
  if (bad.length) { console.log('STOP\n' + bad.join('\n')); process.exit(1); }
}
