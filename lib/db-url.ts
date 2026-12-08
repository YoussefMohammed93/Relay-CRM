/**
 * pg prints a security warning when the URL asks for sslmode=prefer, require or
 * verify-ca, because it treats all three as verify-full today and will adopt the
 * standard meanings in its next major version. They already behave as
 * verify-full, so say that in the URL: the warning goes away and the connection
 * does exactly what it did before.
 */
export function normalizeDatabaseUrl(url: string): string {
  return url.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/, "$1verify-full");
}
