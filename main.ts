// Bitcoin Next Friday: One Number, One Reason (make.fun, program/v1)
//
// Writes the single judged line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). Node standard library only, no network,
// no clock, no randomness: every run writes byte-identical output.
//
// Gate (from the bounty rules): entry.txt is UTF-8 text of 1 to 160
// characters, not only white space. This program re-checks that gate
// on its own output before exiting, so a bad edit fails loudly here
// instead of in the sealed scorer.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One exact, checkable BTC/USD number for Friday, Dec 18, 2026, and the
// single sharpest reason behind it: last week's $571M spot-ETF inflow
// (Dec 7-11) was one fund. Fidelity's FBTC took in $606M, more than the
// whole category net, while the other 11 funds lost $35M between them,
// and flows already turned back out on Thu-Fri (-$238M). A one-fund bid
// is not broad demand, so it does not clear $48,000 resistance; spot was
// $46,719 on Dec 14, 13:17 UTC, and $46,180 is a modest -1.2% drift
// toward the $46,800/$45,000 support shelf, not a crash call.
const LINE =
  'BTC $46,180 on Friday, Dec 18: the $571M ETF inflow was one fund \u2014 FBTC took $606M, the other 11 lost $35M \u2014 so no broad bid clears $48,000.';

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

// Self-gate: read back exactly what was written and enforce the rules.
const written = readFileSync(outPath, 'utf8');
const text = written.replace(/\n$/, '');
const chars = [...text].length;
if (chars < 1 || chars > 160) {
  console.error(`gate fail: entry.txt is ${chars} characters, must be 1..160`);
  process.exit(1);
}
if (text.trim().length === 0) {
  console.error('gate fail: entry.txt is only white space');
  process.exit(1);
}
if (text.includes('\n')) {
  console.error('gate fail: entry must be one line');
  process.exit(1);
}
// Revision after kit check: also reject control characters, which the
// character-count gate alone would let through into the judged line.
if (/[\u0000-\u001f\u007f]/.test(text)) {
  console.error('gate fail: entry contains control characters');
  process.exit(1);
}
if (!/^BTC \$\d{2},\d{3} on Friday, Dec 18:/.test(text)) {
  console.error('gate fail: line must open with one exact BTC USD number and the Friday date');
  process.exit(1);
}
console.log(`entry.txt written: ${chars}/160 characters`);
console.log(text);
