import type { ItemOf } from "./ItemOf";

/**
 * The result of a function that takes T and returns its items back as-is in
 * an array, but might also drop (filter) and/or reorder them in the process
 * (but never mutate them).
 */
export type ArrayOfItems<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? // The length of an array is known even when its items are still a type
      // parameter, so TypeScript can resolve this inside generic functions. It
      // also keeps `any` from resolving to a union of both branches below.
      number extends T["length"]
      ? ItemOf<T>[]
      : T extends readonly []
        ? []
        : ItemOf<T>[]
    : never;
