import type { OmitIndexSignature, UnknownArray } from "type-fest";

/**
 * Whether the object (or any member of a union of objects) has a required
 * key. An array has one only when it has a required element.
 *
 * Based on type-fest's `HasRequiredKeys`.
 */
export type HasRequiredKeys<T extends object> = (
  T extends UnknownArray
    ? [] extends T
      ? never
      : T
    : // Index signatures are never required, so they are excluded first.
      Partial<OmitIndexSignature<T>> extends OmitIndexSignature<T>
      ? never
      : true
) extends never
  ? false
  : true;
