import type { TupleParts } from "./TupleParts";

/**
 * A fixed version of the built-in `T[number]` type that doesn't add `undefined`
 * to the type implicitly whenever `T` has an optional part.
 *
 * When `exactOptionalPropertyTypes` is enabled `undefined` does not satisfy an
 * optional member, so arrays satisfying these types would never hold an
 * `undefined` value unless explicitly defined.
 *
 * @example
 *   ItemOf<[1, 2?]>; // => 1 | 2
 *   ItemOf<[1, (2 | undefined)?]>; // => 1 | 2 | undefined
 *   ItemOf<number[]>; // => number
 */
export type ItemOf<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? undefined extends T[number]
      ? T extends Required<T>
        ? // There is nothing to fix when the input doesn't have an optional
          // part.
          T[number]
        : | TupleParts<T>["required"][number]
          | TupleParts<T>["optional"][number]
          | TupleParts<T>["item"]
          | TupleParts<T>["suffix"][number]
      : // There is nothing to fix if the output doesn't include `undefined`
        // anyway.
        T[number]
    : never;
