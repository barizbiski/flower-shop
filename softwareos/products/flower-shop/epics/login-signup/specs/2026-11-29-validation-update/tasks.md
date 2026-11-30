# Tasks — Validation update

> Epic: login-signup
> Spec: 2026-11-29-validation-update
> Branch: feat/login/validation-update

## Shared rules (packages/shared)

- [x] T1 auth/auth.constants.ts: PHONE_RE → 10 digits, remove PHONE_SEPARATORS_RE, add NAME_RE and NO_WHITESPACE_RE; update index.ts exports
- [x] T2 auth/auth.messages.ts: update phoneInvalid, add nameInvalid and passwordHasSpaces

## Backend — DTO validation (apps/backend)

- [x] T3 Add class-validator + class-transformer, remove zod (package.json + lockfile)
- [x] T4 common/validation/validation-exception-factory.ts: ValidationError[] → HttpError 400 VALIDATION_ERROR with fields
- [x] T5 app.ts: global ValidationPipe (transform, whitelist, stopAtFirstError, exceptionFactory)
- [x] T6 login/login.dto.ts; login.controller.ts + login.service.ts use LoginDto; drop LoginInput; delete login.schema.ts
- [x] T7 register/register.dto.ts with the new rules; register.controller.ts + register.service.ts use RegisterDto; delete register.schema.ts and register.types.ts
- [x] T8 Delete common/validation/parse-body-or-throw.ts

## Frontend (apps/frontend)

- [x] T9 signup/signup.validation.ts: new name/phone/password rules and messages; fix the comments in signup.validation.ts and login/login.validation.ts that point at the deleted schema files

## Existing tests

- [x] T10 Update fixtures to the new rules: test/helpers/auth.ts (phone 0501234567, password without spaces), phones in register.test.ts / login.test.ts, SignupPage.test.tsx (phone, password, phone message)

## Verification

- [x] T11 Run QA against acceptance criteria (qa skill)
