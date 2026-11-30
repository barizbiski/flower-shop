import { API_MESSAGES, ERROR_CODES, type FieldErrors } from '@flower-shop/shared';
import type { ValidationError } from 'class-validator';
import { HttpError } from '../http/errors.js';

/**
 * `exceptionFactory` for the global ValidationPipe: turns DTO validation errors into a 400
 * VALIDATION_ERROR whose `fields` hold the first message per top-level field. Without it,
 * AllExceptionsFilter would answer a plain BAD_REQUEST with no field errors.
 */
export function validationExceptionFactory(errors: ValidationError[]): HttpError {
  const fields: FieldErrors = {};
  for (const error of errors) {
    const message = Object.values(error.constraints ?? {})[0];
    if (message) fields[error.property] ??= message;
  }
  return new HttpError(400, ERROR_CODES.VALIDATION_ERROR, API_MESSAGES.formInvalid, fields);
}
