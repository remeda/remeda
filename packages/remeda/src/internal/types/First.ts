import type { TupleParts } from "./TupleParts";

/**
 * The first element of `T`, or `undefined` when `T` might be empty.
 */
export type First<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? TupleParts<T>["required"] extends readonly []
      ? TupleParts<T>["optional"] extends readonly [infer Head, ...unknown[]]
        ? // An optional item is only present when all the items before it are,
          // so only the first optional item can be first; when it's missing
          // the array is empty.
          Head | undefined
        : TupleParts<T>["item"] | TupleParts<T>["suffix"][0]
      : TupleParts<T>["required"][0]
    : never;
