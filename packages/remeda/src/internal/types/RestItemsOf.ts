import type { TupleParts } from "./TupleParts";

/**
 * The part of `T` that allows an arbitrary number of items, aka the "array"
 * part.
 *
 * @example
 *   RestItemsOf<[string, ...number[], boolean]>; // => number[]
 *   RestItemsOf<[string, number?]>; // => []
 * @see `TupleParts`
 */
export type RestItemsOf<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? number extends T["length"]
      ? // When the input length isn't literal it has a non-trivial rest item.
        TupleParts<T> extends { item: infer Item }
        ? // TypeScript keeps `TupleParts<T>["item"][]` as a lazily resolved
          // array that isn't always identical to the plain array type; one
          // built from an inferred type parameter is the plain one.
          Item[]
        : never
      : // The tuple has a literal length, so it doesn't have a rest item.
        // Returning an empty tuple allows this to be used to reconstruct the
        // input tuple using a spread operator; unlike a `never[]` result which
        // wouldn't spread cleanly.
        []
    : never;
