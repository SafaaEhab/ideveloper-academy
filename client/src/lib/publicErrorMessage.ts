const ENV_VAR_PATTERN = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/;

/** True when text looks like it exposes a server environment variable name. */
export function containsEnvVariableName(text: string | null | undefined): boolean {
  return Boolean(text && ENV_VAR_PATTERN.test(text));
}

/** Never surface raw server env names in the UI; use safe Arabic fallback. */
export function publicErrorMessage(
  text: string | null | undefined,
  fallback: string,
): string {
  const value = (text ?? "").trim();
  if (!value || containsEnvVariableName(value)) return fallback;
  return value;
}
