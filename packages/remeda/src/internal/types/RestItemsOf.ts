import type { TupleParts } from "./TupleParts";

/**
 * The rest items of `T` as an array, or `[]` when `T` doesn't have a rest
 * item.
 *
 * @example
 *   RestItemsOf<[string, ...number[], boolean]>; // => number[]
 *   RestItemsOf<[string, number?]>; // => []
 */
export type RestItemsOf<T extends readonly unknown[]> =
  number extends T["length"]
    ? // TypeScript keeps `TupleParts<T>["item"][]` as a lazily resolved array
      // that isn't always identical to the plain array type; one built from an
      // inferred type parameter is the plain one.
      TupleParts<T> extends { item: infer Item }
      ? Item[]
      : never
    : [];
