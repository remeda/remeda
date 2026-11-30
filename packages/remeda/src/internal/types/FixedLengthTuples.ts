import type { TupleParts } from "./TupleParts";

/**
 * The fixed-length tuples a tuple without a rest item stands for, one for each
 * number of optional items present.
 *
 * @example
 *   FixedLengthTuples<[string, number?]>; // => [string] | [string, number]
 */
export type FixedLengthTuples<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? WithOptionalItems<TupleParts<T>["required"], TupleParts<T>["optional"]>
    : never;

type WithOptionalItems<Fixed extends unknown[], Optional> =
  | Fixed
  | (Optional extends readonly [infer Head, ...infer Rest]
      ? WithOptionalItems<[...Fixed, Head], Rest>
      : never);
