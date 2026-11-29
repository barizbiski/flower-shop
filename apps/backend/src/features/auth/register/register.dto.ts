import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NAME_RE,
  NO_WHITESPACE_RE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_RE,
  REGISTER_MESSAGES as MSG,
} from '@flower-shop/shared';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { trim, trimLowercase } from '../../../common/validation/transforms.js';

/**
 * Body of POST /api/auth/register. The web form checks the same rules and messages
 * (from @flower-shop/shared) before submitting.
 *
 * class-validator runs a property's decorators bottom-up and the pipe stops at the first failure,
 * so each field lists its checks in reverse: the bottom one is checked (and reported) first.
 */
export class RegisterDto {
  @Matches(NAME_RE, { message: MSG.nameInvalid })
  @MaxLength(NAME_MAX_LENGTH, { message: MSG.nameTooLong })
  @MinLength(1, { message: MSG.nameRequired })
  @IsString({ message: MSG.nameRequired })
  @Transform(trim)
  name!: string;

  @IsEmail({}, { message: MSG.emailInvalid })
  @MaxLength(EMAIL_MAX_LENGTH, { message: MSG.emailInvalid })
  @IsString({ message: MSG.emailInvalid })
  @Transform(trimLowercase)
  email!: string;

  @Matches(PHONE_RE, { message: MSG.phoneInvalid })
  @IsString({ message: MSG.phoneInvalid })
  phone!: string;

  @Matches(NO_WHITESPACE_RE, { message: MSG.passwordHasSpaces })
  @MaxLength(PASSWORD_MAX_LENGTH, { message: MSG.passwordTooLong })
  @MinLength(PASSWORD_MIN_LENGTH, { message: MSG.passwordTooShort })
  @IsString({ message: MSG.passwordTooShort })
  password!: string;
}
