# QA Report — Validation update — DTOs and stricter sign-up rules

> Spec: spec.md
> Date: 2026-11-29 · QA by: barizbiski · Mode: setup
> Verdict: PASS WITH NOTES

## Acceptance Criteria

| AC | Criterion | Result | Evidence |
|---|---|---|---|
| AC1 | DTO + global ValidationPipe, zod gone, same 400 envelope, every field on empty body, unknown fields dropped | pass | `apps/backend/src/app.ts` (`useGlobalPipes`), `common/validation/validation-exception-factory.ts`; zod absent from `apps/backend/package.json`. Existing suites `register.test.ts` / `login.test.ts` (AC4 cases, "reports every missing field at once") pass. Runtime: missing body → 400 with all four fields; `role: 'admin'` extra field → 201 with no `role` in the user |
| AC2 | Phone exactly 10 digits only | pass | Runtime against the test app: `050-123-4567`, `050 123 4567`, `+972501234567`, `050123456a`, 9 and 11 digits → 400 `phone` "Please enter a valid phone number (10 digits, numbers only)"; `0501234567` → 201. `PHONE_RE` in `packages/shared/src/auth/auth.constants.ts` |
| AC3 | Name letters only, single spaces, hyphen/geresh inside words | pass | Runtime: `Dana  Levi`, `Dana2`, `Dana!` → 400 `nameInvalid`; `"  "` → "Please enter your name"; 101 chars → "Name must be 100 characters or fewer"; `ז'ק כהן`, `Jean-Luc Picard`, `"  Dana Levi "` → 201 (trimmed). `NAME_RE` in `auth.constants.ts` |
| AC4 | Email trimmed + lowercased, inner space rejected | pass | Runtime: `da na@example.com` → 400 `emailInvalid` on register and login; `" A3@Example.com "` stored as `a3@example.com` |
| AC5 | Register password no spaces; login unchanged | pass | Runtime: register `correct horse` → 400 "Password cannot contain spaces"; `a b` → "at least 8 characters" (length checked first); 129 chars → "128 characters or fewer". Login with `wrong password` → 401 `INVALID_CREDENTIALS`; `LoginDto` has no whitespace rule (`login/login.dto.ts`) |
| AC6 | Sign-up form checks same rules and messages | pass | `apps/frontend/src/features/auth/signup/signup.validation.ts`; direct calls of `validateSignup` gave the same messages as the API for every AC2–AC5 example. `SignupPage.test.tsx` (11) passes with the new phone message |
| AC7 | Existing accounts not migrated, can still log in | pass | Inspection: no migration added; `LoginDto` checks only email shape and password presence/length, never phone or spaces, so stored data in the old format doesn't block login. Login suite (25) passes |

## Checks Run

- build: `npm run build` (all workspaces) — pass
- lint: no lint script in the repo — not run
- typecheck: `npm run typecheck` (all workspaces) — pass
- tests: `npm test` in `apps/backend` — pass (67 passed, 0 failed); `apps/frontend` — pass (28 passed, 0 failed)

## Issues Found

(none)

Found and fixed during this run, before the report: class-validator runs a property's decorators bottom-up, so with `stopAtFirstError` an empty name first reported "letters only" and a missing password "cannot contain spaces". The DTOs now list checks in reverse; the Technical Approach notes it.

## Notes

- Test mode is `none`: AC2–AC6 are backed by runtime requests and direct function calls, not by new automated tests. Only existing tests were updated to the new fixtures (phone `0501234567`, password `correct-horse`).
- The sign-up phone placeholder was changed from `050-123-4567` to `0501234567` so it no longer suggests a format the form rejects.
- No PR yet; the branch `feat/login/validation-update` is local and not pushed.
