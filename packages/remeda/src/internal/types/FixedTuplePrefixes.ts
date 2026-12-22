/**
 * The union of all prefixes of a **fixed tuple** `T` built incrementally from
 * the empty tuple `[]` up to `T` itself.
 *
 * **IMPORTANT**: We assume that `T` is a fixed tuple without any optional
 * items or a rest item! This isn't checked or enforced by the type itself!
 *
 * @example
 *   FixedTuplePrefixes<[1, 2, 3]>; // => [1, 2, 3] | [1, 2] | [1] | []
 * @see `Prefixes`
 */
export type FixedTuplePrefixes<T, Output = []> = T extends readonly [
  ...infer Remaining,
  unknown,
]
  ? FixedTuplePrefixes<Remaining, Output | T>
  : Output;
