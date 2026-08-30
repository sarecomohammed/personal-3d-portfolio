/**
 * Utility — join class names, ignoring falsy values.
 *
 * Tiny, no-deps implementation of `clsx` to avoid pulling a runtime
 * dependency for a three-line helper.
 */
export type ClassValue = string | number | false | null | undefined;

export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}