/** Only allows paths on this site, so a link can never send people somewhere else after login. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\s]/.test(value)) return "/auth/home";
  return value === "/" ? "/auth/home" : value;
}
