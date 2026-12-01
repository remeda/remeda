/**
 * The union of incrementally adding each item in `Optional`, one-by-one, to
 * `T`.
 *
 * @example
 *   WithIncrementalOptionals<["a", "b"], ["c", "d"]>; // => ["a", "b"] | ["a", "b", "c"] | ["a", "b", "c", "d"]
 */
export type WithIncrementalOptionals<
  T extends unknown[],
  Optional extends unknown[],
> =
  | T
  | (Optional extends readonly [infer Head, ...infer Rest]
      ? WithIncrementalOptionals<[...T, Head], Rest>
      : never);
