/**
 * Every prefix of a fixed tuple without optional items, each as its own union
 * member, from the empty tuple to `T` itself.
 *
 * **IMPORTANT**: We assume that `T` is a fixed tuple without any optional
 * items or a rest item! This isn't checked or enforced by the type itself!
 *
 * @example
 *   FixedTuplePrefixes<[1, 2, 3]>; // => [1, 2, 3] | [1, 2] | [1] | []
 * @see `Prefixes`
 */
export type FixedTuplePrefixes<T, Output = []> = T extends readonly [
  ...infer Rest,
  unknown,
]
  ? FixedTuplePrefixes<Rest, Output | T>
  : Output;
