# Gate policy - Cougar Advising

| Field | Value |
|---|---|
| Policy version | 1.1.0 |
| Owner (named person who can defend it) | James Mardi |
| Last reviewed | 2026-12-21 |
| Override procedure | Only the owner may add an exception. Each exception names one exact finding (gitleaks fingerprint or GHSA ID), never a rule, and records the reason, the approver and an expiry no more than 60 days out. It is added in a pull request that changes this file and raises the policy version, so the change is reviewed and kept in history. An expired exception stops applying and the finding returns to its rule. |

## Rules

The pipeline reads **only** the JSON block below. Each source maps a level to one
of three decisions: `block` (fails the build), `warn` (passes, shown in the
summary), or `record` (passes, written to the decision log only). Any level with
no rule blocks by default.

```json
{
  "policy_version": "1.1.0",
  "owner": "James Mardi",
  "rules": {
    "security_tests": { "fail": "block" },
    "secrets":        { "any": "block" },
    "sast":           { "ERROR": "block", "WARNING": "warn", "INFO": "record" },
    "sca":            { "critical": "block", "high": "block", "moderate": "warn", "low": "record", "info": "record" },
    "dast":           { "high": "block", "medium": "warn", "low": "record", "informational": "record" }
  },
  "exceptions": [
    {
      "source": "secrets",
      "id": "519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13",
      "decision": "record",
      "reason": "Key removed from source and revoked; it remains only in commit 519cf2f of public history",
      "approved_by": "James Mardi",
      "expires": "2027-02-15"
    }
  ]
}
```

## Why each threshold is where it is

| Source | Decision | Reason |
|---|---|---|
| security_tests | fail = block | Each test states a requirement from the SRS. A failing test means that requirement is false right now, so the release would ship a known violation. |
| secrets | any = block | A committed key is published to everyone who can read the repository, including its history. It must be removed and revoked before release, and only an exact-fingerprint exception may pass it. |
| sast | ERROR = block | Semgrep ERROR rules mark patterns that are exploitable as written, with few false positives. |
| sast | WARNING = warn | WARNING rules (for example eval-detected, html-in-template-string) need a reviewer to confirm the data flow. They are shown in every pull request so they are fixed, but the security tests carry the blocking proof. |
| sast | INFO = record | Style and hardening notes. Logged for review, not worth stopping a release. |
| sca | critical, high = block | A known exploit path in a dependency, with a fixed version usually available. Upgrading costs little next to the risk. |
| sca | moderate = warn | Real but harder to reach. Shown so it is scheduled, not allowed to stop a release alone. |
| sca | low, info = record | Little practical risk. Logged so the trend is visible. |
| dast | high = block | ZAP high means the running app showed an exploitable behavior. |
| dast | medium = warn | Missing protections (CSP, anti-clickjacking, CORS). They weaken defense in depth but do not exploit anything alone. Shown in every pull request. |
| dast | low, informational = record | Header and caching notes. Logged, fixed when the headers are next changed. |

## Findings that are real but do not block release

| Finding | Exact ID | Decision | Expires |
|---|---|---|---|
| Committed API key (gitleaks generic-api-key) | `519cf2ff99db40e35f3f412f9c18d351f1b2373d:app/server.js:generic-api-key:13` | record | 2027-02-15 |

The advising API key was committed in `app/server.js` line 13 in commit 519cf2f.
It was removed from the source in policy 1.1.0's pull request and is now read from
the `ADVISING_API_KEY` environment variable. The key was treated as compromised and
revoked, so it no longer grants access. (In this lab the key is a fictional value
with no provider; revocation is recorded as the required step.) The finding stays
because git history keeps the old commit, and rewriting public history would not
un-publish a key that has already been exposed. Secrets still block: this exception
names only this one leak by fingerprint, so any new key in any commit blocks the
build. It expires on 2027-02-15, when the owner reviews it again.