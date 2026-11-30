import { EMAIL_MAX_LENGTH, LOGIN_MESSAGES as MSG, PASSWORD_MAX_LENGTH } from '@flower-shop/shared';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { trimLowercase } from '../../../common/validation/transforms.js';

/**
 * Body of POST /api/auth/login. Only checks shape: the password's minimum length and the no-spaces
 * rule are sign-up rules, not login ones — any wrong password, short or not, gets the same 401.
 *
 * Checks are listed bottom-up (the bottom one runs and is reported first) — see RegisterDto.
 */
export class LoginDto {
  @IsEmail({}, { message: MSG.emailInvalid })
  @MaxLength(EMAIL_MAX_LENGTH, { message: MSG.emailInvalid })
  @IsString({ message: MSG.emailInvalid })
  @Transform(trimLowercase)
  email!: string;

  @MaxLength(PASSWORD_MAX_LENGTH, { message: MSG.passwordTooLong })
  @MinLength(1, { message: MSG.passwordRequired })
  @IsString({ message: MSG.passwordRequired })
  password!: string;
}
