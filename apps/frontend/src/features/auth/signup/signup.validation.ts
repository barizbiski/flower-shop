import {
  EMAIL_MAX_LENGTH,
  EMAIL_RE,
  NAME_MAX_LENGTH,
  NAME_RE,
  NO_WHITESPACE_RE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_RE,
  REGISTER_MESSAGES as MSG,
} from '@flower-shop/shared';
import type { SignupErrors, SignupValues } from './signup.types';

// Same rules as apps/backend/src/features/auth/register/register.dto.ts; limits and messages come from @flower-shop/shared.
export function validateSignup(v: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  const name = v.name.trim();
  if (!name) errors.name = MSG.nameRequired;
  else if (name.length > NAME_MAX_LENGTH) errors.name = MSG.nameTooLong;
  else if (!NAME_RE.test(name)) errors.name = MSG.nameInvalid;

  const email = v.email.trim();
  if (!EMAIL_RE.test(email) || email.length > EMAIL_MAX_LENGTH) errors.email = MSG.emailInvalid;

  if (!PHONE_RE.test(v.phone)) errors.phone = MSG.phoneInvalid;

  if (v.password.length < PASSWORD_MIN_LENGTH) errors.password = MSG.passwordTooShort;
  else if (v.password.length > PASSWORD_MAX_LENGTH) errors.password = MSG.passwordTooLong;
  else if (!NO_WHITESPACE_RE.test(v.password)) errors.password = MSG.passwordHasSpaces;

  return errors;
}
