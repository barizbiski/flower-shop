# References for Validation update

## Related Specs

- **[Related]** [2026-11-22-register](../2026-11-22-register/spec.md) — owns `apps/backend/src/features/auth/**` and `apps/frontend/src/features/auth/signup/**`; its AC4 field rules are superseded here. Kept separate because the user chose a dedicated change-request spec on its own branch.
- **[Related]** [2026-11-24-login-logout](../2026-11-24-login-logout/spec.md) — owns login; only the validation mechanism changes (zod → DTO), its rules don't.

## Similar Implementations

### Current zod validation

- **Location:** `apps/backend/src/features/auth/login/login.schema.ts`, `apps/backend/src/features/auth/register/register.schema.ts`, `apps/backend/src/common/validation/parse-body-or-throw.ts`
- **Relevance:** The rules, transforms (trim, lowercase) and error shape the DTOs must reproduce.
- **Key patterns:** first message per top-level field; a missing body is treated as `{}`.

### Error envelope

- **Location:** `apps/backend/src/common/http/errors.ts`
- **Relevance:** `HttpError(status, code, message, fields?)` and `AllExceptionsFilter`, which turns any other 4xx into `BAD_REQUEST` without `fields` — the reason a custom `exceptionFactory` is needed.

### API test helper

- **Location:** `apps/backend/test/helpers/testApp.ts`, `apps/backend/test/helpers/auth.ts`
- **Relevance:** The existing register/login suites prove the error envelope is unchanged; their fixtures need the new phone/password format.
