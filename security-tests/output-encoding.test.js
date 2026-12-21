'use strict';
// Requirement : REQ-007 (SRS v1.0, ASVS 1.2.1) "User text shown back in a page is displayed
//               as plain text with HTML characters encoded." Applied here to catalogue search.
// Property    : GET /search with q containing <script>  =>  page holds the encoded text, never the raw tag.
// Proves      : under this test, one script payload in q is not reflected as live HTML.
// Does NOT prove: that other payloads (attributes, URLs) are safe, or that any other
//               page encodes its output.
const test = require('node:test');
const assert = require('node:assert/strict');
const { start, stop, get } = require('./helpers');

test.before(start);
test.after(stop);

test('REQ-007: search shows user text as encoded text, not HTML', async () => {
  const payload = '<script>alert(1)</script>';
  const res = await get('/search?q=' + encodeURIComponent(payload));
  const html = await res.text();
  assert.ok(!html.includes(payload), 'raw script tag reflected into the page');
  assert.ok(html.includes('&lt;script&gt;'), 'search term not shown as encoded text');
});