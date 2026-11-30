import type { TransformFnParams } from 'class-transformer';

// Normalisers for @Transform. Non-strings pass through untouched so @IsString reports them.

export const trim = ({ value }: TransformFnParams): unknown => (typeof value === 'string' ? value.trim() : value);

export const trimLowercase = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;
