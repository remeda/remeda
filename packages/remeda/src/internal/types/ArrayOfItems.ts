import type { ItemOf } from "./ItemOf";

/**
 * The result of a function that takes T and returns its items back as-is in
 * an array, but might also drop (filter) and/or reorder them in the process
 * (but never mutate them).
 *
 * @see `ReorderedArray` which provides a tighter type when no filtering could
 * occur and all input items show up in the output.
 */
export type ArrayOfItems<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? number extends T["length"]
      ? // The length of an array is known even when its items are still a type
        // parameter, so TypeScript can resolve this inside generic functions.
        // It also keeps `any` from resolving to a union of both branches below.
        ItemOf<T>[]
      : T extends readonly []
        ? // We don't want empty tuples to result in `never[]`.
          []
        : ItemOf<T>[]
    : never;
