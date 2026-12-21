'use strict';
// Requirement : REQ-010 (SRS v1.0, ASVS 8.2.2) "A record is returned only to the user it
//               belongs to, otherwise 403." Applied here to student ledgers.
// Property    : student S1001 signed in, GET another student's ledger  =>  HTTP 403 and no ledger fields.
// Proves      : under this test, S1001 cannot read S1002's ledger and can still read its own.
// Does NOT prove: that every student pair or every route is checked, or that advisor
//               and staff roles are limited correctly.
const test = require('node:test');
const assert = require('node:assert/strict');
const { start, stop, login, get } = require('./helpers');

test.before(start);
test.after(stop);

test('REQ-010: a student cannot read another student\'s ledger', async () => {
  const token = await login('S1001', '4417');
  const res = await get('/api/students/S1002/ledger', token);
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.balance, undefined, 'another student\'s ledger was returned');
});

test('REQ-010: a student can still read their own ledger', async () => {
  const token = await login('S1001', '4417');
  const res = await get('/api/students/S1001/ledger', token);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.studentId, 'S1001');
});