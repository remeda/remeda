import type { TupleParts } from "./TupleParts";

/**
 * The type of the items of an array or tuple. Unlike `T[number]` it doesn't
 * add `undefined` for optional items: an optional item can be missing from the
 * array, but when it's there it's of its declared type.
 *
 * @example
 *   ItemOf<[1, 2?]>; // => 1 | 2
 *   ItemOf<[1, (2 | undefined)?]>; // => 1 | 2 | undefined
 *   ItemOf<number[]>; // => number
 */
export type ItemOf<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? // `T[number]` is already exact when it doesn't have the `undefined` that
      // optional items add to it, or when `T` has no optional items.
      undefined extends T[number]
      ? T extends Required<T>
        ? T[number]
        : | TupleParts<T>["required"][number]
          | TupleParts<T>["optional"][number]
          | TupleParts<T>["item"]
          | TupleParts<T>["suffix"][number]
      : T[number]
    : never;
