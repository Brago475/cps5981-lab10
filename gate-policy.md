# Gate policy - Cougar Advising

| Field | Value |
|---|---|
| Policy version | 1.0.0 |
| Owner (named person who can defend it) | James Mardi |
| Last reviewed | 2026-12-20 |
| Override procedure | Only the owner may add an exception. Each exception names one exact finding (gitleaks fingerprint or GHSA ID), never a rule, and records the reason, the approver and an expiry no more than 60 days out. It is added in a pull request that changes this file and raises the policy version, so the change is reviewed and kept in history. An expired exception stops applying and the finding returns to its rule. |

## Rules

The pipeline reads **only** the JSON block below. Each source maps a level to one
of three decisions: `block` (fails the build), `warn` (passes, shown in the
summary), or `record` (passes, written to the decision log only). Any level with
no rule blocks by default.

```json
{
  "policy_version": "1.0.0",
  "owner": "James Mardi",
  "rules": {
    "security_tests": { "fail": "block" },
    "secrets":        { "any": "block" },
    "sast":           { "ERROR": "block", "WARNING": "warn", "INFO": "record" },
    "sca":            { "critical": "block", "high": "block", "moderate": "warn", "low": "record", "info": "record" },
    "dast":           { "high": "block", "medium": "warn", "low": "record", "informational": "record" }
  },
  "exceptions": []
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

None in version 1.0.0. The committed API key in `app/server.js` blocks until it is
removed from the source and revoked.