'use strict';
// Requirement : REQ-014 (SRS v1.0, ASVS 2.2.1) "Input that breaks the expected format or
//               size is rejected before it is used." Applied here to course registration.
// Property    : any malformed or oversized registration body  =>  parser returns null and never throws.
// Proves      : under this test, the listed bad inputs are rejected without an exception,
//               and one valid body still parses.
// Does NOT prove: that every possible input is safe, or that the server answers 400
//               for each case (this test calls the parser directly).
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseRegistration } = require('../app/parse');

const BAD = [
  '',
  'not json',
  'null',
  '[]',
  '"CPS5981"',
  '{}',
  '{"course":5,"credits":3}',
  '{"course":null,"credits":3}',
  '{"course":"CPS5981","credits":"abc"}',
  JSON.stringify({ course: 'A'.repeat(10000), credits: 3 })
];

function label(raw) {
  return JSON.stringify(raw).slice(0, 40);
}

test('REQ-014: the registration parser rejects bad input without throwing', () => {
  for (const raw of BAD) {
    let result;
    assert.doesNotThrow(() => { result = parseRegistration(raw); }, `threw on ${label(raw)}`);
    assert.equal(result, null, `accepted ${label(raw)}`);
  }
});

test('REQ-014: a valid registration still parses', () => {
  assert.deepEqual(
    parseRegistration('{"course":"cps5981","credits":3}'),
    { course: 'CPS5981', credits: 3 }
  );
});