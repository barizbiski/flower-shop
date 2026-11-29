/** Request details login needs besides the credentials. */
export interface LoginContext {
  /** Client IP, half of the rate-limit key. */
  ip: string;
  /** Session token from the access cookie the client already holds, if any; that session is revoked. */
  currentSessionToken?: string;
}
