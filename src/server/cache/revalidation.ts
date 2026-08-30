import { revalidatePath, revalidateTag } from "next/cache";

/**
 * In-process revalidation helper.
 *
 * The repository/service layer cannot import `next/cache` directly
 * because we want unit tests to run without a Next.js runtime. This
 * module is the *only* place that calls `revalidateTag`/`revalidatePath`
 * in the server tree.
 *
 * If a test needs to assert which tags would be revalidated, use the
 * pure helpers in `cache/tags.ts` directly; do not mock this module.
 */

export function revalidateTags(tags: readonly string[]): void {
  for (const tag of tags) {
    revalidateTag(tag);
  }
}

export function revalidateRoute(path: string): void {
  if (typeof path !== "string" || path.length === 0) {
    throw new Error(`revalidateRoute requires a non-empty path`);
  }
  revalidatePath(path);
}

export function revalidateTagsAndPaths(input: {
  tags?: readonly string[];
  paths?: readonly string[];
}): void {
  if (input.tags?.length) revalidateTags(input.tags);
  if (input.paths?.length) {
    for (const p of input.paths) revalidateRoute(p);
  }
}