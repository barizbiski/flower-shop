# Validation update — DTOs and stricter sign-up rules

> Epic: ../../epic.md
> Status: in-progress
> Branch: feat/login/validation-update
> Covers: apps/backend/src/common/validation/**, apps/backend/src/features/auth/login/login.dto.ts, apps/backend/src/features/auth/register/register.dto.ts, packages/shared/src/auth/auth.constants.ts, packages/shared/src/auth/auth.messages.ts, apps/frontend/src/features/auth/signup/signup.validation.ts

## Overview

Change request on the login-signup epic. Moves request validation of `POST /api/auth/register` and
`POST /api/auth/login` from zod schemas to NestJS DTO classes (`class-validator` + `class-transformer`,
global `ValidationPipe`), keeping the existing `400 VALIDATION_ERROR` error envelope. At the same time it
tightens the sign-up rules for phone, name, email and password. Rules and messages stay in
`@flower-shop/shared`, so the sign-up form checks the same thing as the API. Supersedes the field rules
in `register` AC4; the login rules in `login-logout` AC4 are unchanged.

## Goals & User Stories

- As a shopper signing up, I get a clear message when my phone, name, email or password is in the wrong
  format, before and after submitting.
- As the shop, every stored phone number has the same format (10 digits), and names hold only letters.
- As a developer, validation follows the standard NestJS pattern (DTO + ValidationPipe).

## Acceptance Criteria

1. AC1: Register and login bodies are validated by DTO classes through a global `ValidationPipe`; zod is no
   longer a backend dependency. Invalid input still returns `400` (`VALIDATION_ERROR`, "Please fix the
   highlighted fields") with one message per invalid field; an empty or missing body reports every required
   field; unknown fields are dropped.
2. AC2: Phone must be exactly 10 digits. Letters, spaces, dashes, `+` or any other character return
   "Please enter a valid phone number (10 digits, numbers only)". `0501234567` passes; `050-123-4567`,
   `050 123 4567`, `+972501234567`, `050123456a` and 9- or 11-digit numbers fail.
3. AC3: Name is trimmed, then must contain only letters (any language), with a single space between words;
   a hyphen, apostrophe or geresh may join letters inside a word (`Jean-Luc`, `ז'ק`). Digits, other symbols
   or two spaces in a row return "Name can contain only letters, with a single space between words".
   Required and ≤100 characters are unchanged.
4. AC4: Email is still trimmed and lowercased; a space inside it returns "Please enter a valid email
   address". Other email rules are unchanged (register and login).
5. AC5: On register, a password containing any space returns "Password cannot contain spaces"; 8–128
   characters is unchanged. On login, password rules are unchanged (any wrong password is still `401`).
6. AC6: The sign-up form checks the same rules with the same messages before submitting. The login form is
   unchanged.
7. AC7: Existing accounts are not migrated: a user whose stored phone or password doesn't match the new rules
   can still log in.

## Technical Approach

- **Dependencies:** add `class-validator` and `class-transformer` to `apps/backend`, remove `zod`.
- **Global pipe** in `apps/backend/src/app.ts`: `new ValidationPipe({ transform: true, whitelist: true,
  stopAtFirstError: true, exceptionFactory })`. `ValidationPipe` turns a missing body into `{}`, so every
  required field is reported.
- **`common/validation/validation-exception-factory.ts`:** maps `ValidationError[]` to
  `new HttpError(400, ERROR_CODES.VALIDATION_ERROR, API_MESSAGES.formInvalid, fields)` (first message per
  property). Required because `AllExceptionsFilter` turns a plain `BadRequestException` into `BAD_REQUEST`
  without `fields`.
- **DTOs:** `login/login.dto.ts` (`LoginDto`) and `register/register.dto.ts` (`RegisterDto`).
  `@Transform` trims / lowercases only when the value is a string; then `@IsString`, length checks,
  `@IsEmail`, `@Matches(NAME_RE | PHONE_RE | NO_WHITESPACE_RE)`, each with its shared message.
  class-validator runs a property's decorators bottom-up, so each field lists its checks in reverse
  (the bottom one is checked and reported first); this keeps the old first-message order under
  `stopAtFirstError`.
- **Controllers:** `@Body() body: LoginDto` / `RegisterDto`; the `parseBodyOrThrow` call goes away. Services
  take the DTO type instead of `LoginInput` / `RegisterInput`.
- **Removed:** `login.schema.ts`, `register.schema.ts`, `register.types.ts`,
  `common/validation/parse-body-or-throw.ts`, `LoginInput` in `login.types.ts` (`LoginContext` stays).
- **Shared:** `PHONE_RE = /^\d{10}$/`, `PHONE_SEPARATORS_RE` removed, new `NAME_RE`
  (`/^\p{L}+(?:['׳-]\p{L}+)*(?: \p{L}+(?:['׳-]\p{L}+)*)*$/u`) and `NO_WHITESPACE_RE`; messages
  `phoneInvalid` (updated), `nameInvalid`, `passwordHasSpaces` (new).
- **Web:** `signup.validation.ts` uses the new constants and messages; the phone is no longer stripped of
  separators.

## Out of Scope

- Changing login-form validation or login rules.
- Migrating or re-validating existing users' stored data.
- Normalising `+972…` numbers to `0…`.
- Hebrew / translated error messages.
- New automated tests (test mode: none) — existing tests are only updated to the new rules.

## Standards Applied

- [global/tech-stack](../../../../../../standards/global/tech-stack.md) — NestJS backend, React frontend, shared package.
- [global/git-workflow](../../../../../../standards/global/git-workflow.md) — branch `feat/login/validation-update`, `feat(login-signup): …` commits.

## Changelog

| Date | Author | Type | Change | Ref |
|---|---|---|---|---|
| 2026-11-29 | barizbiski | created | Initial shaping | — |
