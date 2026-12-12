const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Strips control characters, HTML angle brackets, and limits callsign length
 * to prevent XSS/injection if user input is ever rendered or exported.
 */
export function sanitizeCallsign(raw: string): string {
  const cleaned = raw
    .replace(/[<>`"'\\/{}[\]]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, '')
    .trim()
    .slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'DevOps Apprentice';
}

/**
 * Checks whether an unknown value is a safe plain object without prototype-pollution keys.
 */
export function isSafePlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) {
      return false;
    }
  }
  return true;
}

/**
 * Safely copies plain text to clipboard without throwing on restricted permissions.
 */
export async function safeCopyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
