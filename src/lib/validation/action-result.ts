/**
 * The shared mutation result contract used by every admin/server action.
 *
 * Consumers should narrow on `ok` first; only inspect `code`/`fieldErrors` on
 * the failure branch. `data` is the success payload, possibly `void`.
 *
 * `code` is a stable string key (e.g. `"validation_error"`,
 * `"unauthorized"`, `"conflict"`, `"rate_limited"`). The mapping from code
 * to a human message lives in the consuming layer to keep this contract
 * transport-agnostic.
 */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; fieldErrors?: Record<string, string[]> };

export function actionOk<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function actionFail<T = never>(
  code: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<T> {
  return fieldErrors ? { ok: false, code, fieldErrors } : { ok: false, code };
}