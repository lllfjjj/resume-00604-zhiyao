'use strict';

// Run from the project root with node qa/months.test.cjs (Node 22, no packages).
const assert = require('node:assert/strict');
const { uniqueMonths } = require('../web/months.js');

const span = (start, end) => ({ start, end });
const r1 = span('2024-03', '2024-09');
const r2 = span('2024-08', '2025-02');
const r3 = span('2025-04', '2025-06');

function check(label, rows, expected) {
  const original = structuredClone(rows);
  rows.forEach(Object.freeze);
  Object.freeze(rows);
  const actual = uniqueMonths(rows);
  assert.deepStrictEqual(rows, original, label + ' changed the input');
  assert.strictEqual(actual, expected, label);
  return actual;
}

const cases = [
  ['R1 + R2 + R3', [r1, r2, r3], 15],
  ['Data (R1 + R3)', [r1, r3], 10],
  ['R1 only', [r1], 7],
  ['R2 only (across years)', [r2], 7],
  ['R3 only', [r3], 3],
  ['R1 + R2 (two months shared)', [r1, r2], 12],
  ['R2 + R3 (one month gap)', [r2, r3], 10],
  ['Unsorted', [r3, r1, r2], 15],
  ['Empty', [], 0],
  ['One inclusive month', [span('2024-02', '2024-02')], 1],
  ['Identical ranges', [r2, r2, { ...r2 }], 7],
  ['Contained ranges', [r1, span('2024-04', '2024-05'), span('2024-05', '2024-08')], 7],
  ['Shared endpoint', [r1, span('2024-09', '2024-10')], 8],
  ['Adjacent across years', [span('2023-12', '2023-12'), span('2024-01', '2024-01')], 2],
  ['Bridge two ranges', [r3, r2, span('2025-02', '2025-04')], 11],
  ['First to last supported month', [span('0001-01', '9999-12')], 119988],
];
for (const [label, rows, expected] of cases) {
  console.log('PASS  ' + label + ' = ' + check(label, rows, expected));
}

const invalid = [null, undefined, {}, '2024-01', 0, [null], [r1, {}],
  [span('2024-12', '2024-11')], [span('2025-01', '2024-12')]];
for (const bad of ['0000-01', '10000-01', '024-06', '2024-00', '2024-13',
  '2024-1', '2024/01', '2024-01-01', ' 2024-01', '2024-01 ', '2024-01\n',
  '2024-aa', '', null, undefined, 202401, ['2024-01']]) {
  invalid.push([span(bad, '9999-12')], [r1, span('0001-01', bad)]);
}
invalid.forEach((value, i) => assert.throws(() => uniqueMonths(value), 'Invalid input #' + (i + 1)));
console.log('PASS  Invalid inputs rejected = ' + invalid.length);

// Draw endpoints independently of the implementation's date parsing. The oracle
// enumerates individual months, with no sorting or interval merging.
const seed = 604;
let state = seed;
function draw(limit) {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return Math.floor((state / 4294967296) * limit);
}
function format(offset) {
  const year = 2018 + Math.floor(offset / 12);
  return year + '-' + String(1 + offset % 12).padStart(2, '0');
}
const trials = 2000;
for (let i = 0; i < trials; i++) {
  const rows = [];
  const months = new Set();
  const n = draw(17);
  for (let j = 0; j < n; j++) {
    const a = draw(96);
    const b = a + draw(18);
    rows.push(span(format(a), format(b)));
    for (let t = a; t <= b; t++) months.add(t);
  }
  check('Seed ' + seed + ', trial ' + (i + 1), rows, months.size);
}
console.log('PASS  Set oracle comparisons = ' + trials + ' (seed ' + seed + ')');
console.log('PASS  Inputs unchanged for all ' + (cases.length + trials) + ' valid cases');
