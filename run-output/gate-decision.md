# Gate decision: PASSED

| Item | Value |
|---|---|
| Policy version | 1.1.0 |
| Policy owner | James Mardi |
| Run ID | 50732621802 |
| Commit | 6450ea06a0d3db8dc1a05daf6ab035d8410f838c |
| Findings | 3 (block 0, warn 1, record 2) |

| Decision | Source | Level | Finding | Where | Why |
|---|---|---|---|---|---|
| WARN | sast | WARNING | html-in-template-string | app/server.js:90 | rule sast.WARNING |
| RECORD | secrets | any | 519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13 | generic-api-key in app/server.js:13 (commit 519cf2f) | exception: Key removed from source and revoked; it remains only in commit 519cf2f of public history (approved by James Mardi, expires 2027-02-15) |
| RECORD | dast | informational | 10049 Non-Storable Content | 5 instance(s) | rule dast.informational |

> A clean run is not evidence of assurance. It is evidence that these checks did not fire.