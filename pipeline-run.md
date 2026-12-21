# Pipeline run record - Lab 10 Continuous Security Validation

| Field | Value |
|---|---|
| Student | James Mardi |
| Repository | https://github.com/Brago475/cps5981-lab10 |
| Target | Cougar Advising, run only inside the GitHub Actions runner on http://localhost:3000 |
| Pull request | https://github.com/Brago475/cps5981-lab10/pull/1 (merged as 4da9676) |

## Runs A to D

| Run | What changed | Run ID and URL | Event, commit | Policy | Gate | Findings |
|---|---|---|---|---|---|---|
| A | Starter code and starter policy | [50730067875](https://github.com/Brago475/cps5981-lab10/actions/runs/50730067875) | push, 519cf2f | 0.1.0 | PASSED | 17 (block 0, warn 17, record 0) |
| B | Three security tests added | [50731236654](https://github.com/Brago475/cps5981-lab10/actions/runs/50731236654) | push, a61ff04 | 0.1.0 | PASSED | 20 (block 0, warn 20, record 0) |
| C | Gate policy 1.0.0 on a pull request | [50731872049](https://github.com/Brago475/cps5981-lab10/actions/runs/50731872049) | pull_request, 0228f54 | 1.0.0 | **BLOCKED** | 20 (block 7, warn 7, record 6) |
| D | Fixes and policy 1.1.0 | [50732621802](https://github.com/Brago475/cps5981-lab10/actions/runs/50732621802) | pull_request, 58ddf5c (tested as merge ref 6450ea0) | 1.1.0 | PASSED | 3 (block 0, warn 1, record 2) |

Raw evidence for Run D is in `run-output/` and `dast/`, committed unedited from the
`evidence-run-50732621802` artifact. Run C's decision is in `run-output/gate-decision-run-C.md`,
taken unedited from the `evidence-run-50731872049` artifact.

## Run A: what the green result proves

Run A's green result proves only that the five checks ran and the starter policy (0.1.0,
owner UNASSIGNED) blocked none of their findings. It does not prove the app is safe: 17 real
issues were reported and allowed through, and no check looked for broken authorization at all.

## Coverage matrix

Marked from the raw output of Runs A and B. ✓ = the run shows a finding in that class,
✗ = the technique cannot find this class, blank = not run.

| Technique | Injection / code exec | Authorization logic | Config and headers | Crash inputs | Known CVEs | Committed secrets |
|---|---|---|---|---|---|---|
| Secrets (gitleaks) | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| SCA (npm audit) | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |
| SAST (Semgrep) | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Security tests (mine) | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ |
| DAST (ZAP baseline) | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ |
| ShipShield (Station 7) | | | | | | |
| Manual review (Unit 9) | | | | | | |

Evidence for each ✓: gitleaks reported the key at `app/server.js:13`; npm audit reported five
lodash advisories; Semgrep reported `eval-detected` and `html-in-template-string`; ZAP reported
missing CSP, anti-clickjacking and X-Powered-By headers; my tests failed REQ-007 (reflected HTML),
REQ-010 (ledger read) and REQ-014 (parser crash). ZAP baseline only observes traffic and does not
attack, so it did not find the reflected XSS in `/search`.

**The empty column is authorization logic.** None of the four scanners can see it. The seeded
defect is the ledger IDOR: any logged-in student could read any other student's financial ledger
(`GET /api/students/{id}/ledger`) because the server never checked that the ledger belonged to
the caller. Only a test written for that requirement found it. Crash inputs were also empty for
every scanner in Run A (the registration parser threw on bad input); only my REQ-014 test found it.

## Run B: the tests failed and the run was still green

Three tests failed: REQ-010 ledger authorization, REQ-007 search output encoding and REQ-014
registration parser. The starter policy 0.1.0 maps `security_tests.fail` to `warn` in the JSON
block of `gate-policy.md`, with owner UNASSIGNED and no reason written. Nobody decided that three
false requirements should pass release; the starter policy simply allowed it.

## Run C: the gate blocks

Policy 1.0.0 (owner James Mardi) blocked 7 findings:

- 3 failed security tests: REQ-010, REQ-007, REQ-014 (`security_tests.fail = block`)
- the committed API key, fingerprint `519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13` (`secrets.any = block`)
- 3 high lodash advisories: GHSA-35jh-r3h4-6jhm, GHSA-p6mc-m468-83gw, GHSA-r5fr-rjxr-66jc (`sca.high = block`)

## Station 6: remediation

| Blocked finding | Fix (commit dbb60c1 unless noted) |
|---|---|
| REQ-010 ledger | Ledger returns 403 unless `session.studentId` matches the requested ID |
| REQ-014 parser | `parseRegistration` validates type and format and returns `null`; the server answers 400 instead of throwing |
| REQ-007 search | The search term is HTML-encoded before it is placed in the page |
| lodash high advisories | Upgraded lodash 4.17.15 to 4.18.1 (npm audit reports no advisories); the parser returns only two plain fields, so `_.merge` cannot receive `__proto__` |
| Committed API key | Read from the `ADVISING_API_KEY` environment variable; key treated as revoked; exact-fingerprint exception added in policy 1.1.0 (commit 58ddf5c) |
| Also fixed | `eval` replaced by a numeric check in `/api/gpa`; `X-Powered-By` and wildcard CORS removed; CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, COEP, CORP and Cache-Control headers added; malformed login JSON returns 400 |

## What remains in Run D, and why it was allowed through

| Decision | Finding | Policy line that let it through |
|---|---|---|
| WARN | Semgrep `html-in-template-string` at `app/server.js:90` | `sast.WARNING = warn`. The value is now passed through `escapeHtml`, which Semgrep cannot see; my REQ-007 test passes and carries the proof. |
| RECORD | gitleaks key, fingerprint `519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13` | Exception in policy 1.1.0: removed from source and revoked, remains only in commit 519cf2f of public history; approved by James Mardi; expires 2027-02-15 |
| RECORD | ZAP 10049 Non-Storable Content | `dast.informational = record` |

All three security tests and the worked example pass in Run D (`run-output/security-tests.tap`).

## DAST: two alerts interpreted

1. **10049 Non-Storable Content** (informational, 5 instances, Run D, `dast/zap-baseline.json`).
   Every response now carries `Cache-Control: no-store`, set on purpose so ledger data is never
   kept by a browser or shared cache. ZAP reports it as information only. This is the intended
   behavior, not a defect, and the policy records it (`dast.informational = record`).
2. **10038 Content Security Policy (CSP) Header Not Set** (medium, 2 instances, Runs A to C).
   The HTML pages sent no CSP, so the reflected script in `/search` would have run in the
   browser with nothing to stop it. The policy warned on it (`dast.medium = warn`) because it is
   a missing backup layer, not an exploit by itself; REQ-007 encoding is the primary control.
   It was fixed in dbb60c1 with `default-src 'none'; frame-ancestors 'none'` and does not appear
   in Run D's `dast/zap-baseline.json`.

## ShipShield second opinion

Not run. ShipShield Free needs sign-in with GitHub and access to the account's repositories,
and I chose not to grant a third-party service that access. The ShipShield row in the matrix is
left blank, so this record makes no claim about which classes it covers or whether it covers the
authorization column.

> A clean run is not evidence of assurance. It is evidence that these checks did not fire.