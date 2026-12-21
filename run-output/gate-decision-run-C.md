# Gate decision: BLOCKED

| Item | Value |
|---|---|
| Policy version | 1.0.0 |
| Policy owner | James Mardi |
| Run ID | 50731872049 |
| Commit | c4a4c12a6899c5e8a143e54c562115647ccb68e5 |
| Findings | 20 (block 7, warn 7, record 6) |

| Decision | Source | Level | Finding | Where | Why |
|---|---|---|---|---|---|
| BLOCK | security_tests | fail | REQ-010: a student cannot read another student's ledger | security-tests/ | rule security_tests.fail |
| BLOCK | security_tests | fail | REQ-007: search shows user text as encoded text, not HTML | security-tests/ | rule security_tests.fail |
| BLOCK | security_tests | fail | REQ-014: the registration parser rejects bad input without throwing | security-tests/ | rule security_tests.fail |
| BLOCK | secrets | any | 519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13 | generic-api-key in app/server.js:13 (commit 519cf2f) | rule secrets.any |
| BLOCK | sca | high | GHSA-35jh-r3h4-6jhm | lodash <4.17.21 | rule sca.high |
| BLOCK | sca | high | GHSA-p6mc-m468-83gw | lodash >=3.7.0 <4.17.19 | rule sca.high |
| BLOCK | sca | high | GHSA-r5fr-rjxr-66jc | lodash >=4.0.0 <=4.17.23 | rule sca.high |
| WARN | sast | WARNING | html-in-template-string | app/server.js:63 | rule sast.WARNING |
| WARN | sast | WARNING | eval-detected | app/server.js:69 | rule sast.WARNING |
| WARN | sca | moderate | GHSA-29mw-wpgm-hmr9 | lodash >=4.0.0 <4.17.21 | rule sca.moderate |
| WARN | sca | moderate | GHSA-xxjr-mmjv-4gpg | lodash >=4.0.0 <=4.17.22 | rule sca.moderate |
| WARN | dast | medium | 10038 Content Security Policy (CSP) Header Not Set | 2 instance(s) | rule dast.medium |
| WARN | dast | medium | 10098 Cross-Domain Misconfiguration | 4 instance(s) | rule dast.medium |
| WARN | dast | medium | 10020 Missing Anti-clickjacking Header | 2 instance(s) | rule dast.medium |
| RECORD | dast | low | 90004 Cross-Origin-Embedder-Policy Header Missing or Invalid | 2 instance(s) | rule dast.low |
| RECORD | dast | low | 90004 Cross-Origin-Opener-Policy Header Missing or Invalid | 2 instance(s) | rule dast.low |
| RECORD | dast | low | 10063 Permissions Policy Header Not Set | 2 instance(s) | rule dast.low |
| RECORD | dast | low | 10037 Server Leaks Information via "X-Powered-By" HTTP Response Header Field(s) | 5 instance(s) | rule dast.low |
| RECORD | dast | low | 10021 X-Content-Type-Options Header Missing | 4 instance(s) | rule dast.low |
| RECORD | dast | informational | 10049 Storable and Cacheable Content | 5 instance(s) | rule dast.informational |

> A clean run is not evidence of assurance. It is evidence that these checks did not fire.