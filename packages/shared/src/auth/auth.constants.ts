// Credential and profile rules enforced by the API and checked by the web forms before submitting.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EMAIL_MAX_LENGTH = 254;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const NAME_MAX_LENGTH = 100;
/**
 * Words of letters (any language) with a single space between them. A hyphen, apostrophe or geresh
 * may join letters inside a word (Jean-Luc, ז'ק). No digits, other symbols or double spaces.
 */
export const NAME_RE = /^\p{L}+(?:['׳-]\p{L}+)*(?: \p{L}+(?:['׳-]\p{L}+)*)*$/u;

/** Exactly 10 digits: no letters, spaces, dashes or +. */
export const PHONE_RE = /^\d{10}$/;

/** A value with no whitespace anywhere (email, sign-up password). */
export const NO_WHITESPACE_RE = /^\S*$/;
