import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

// TODO: Migrate all usages of type-fest's `Writable` to this one!
/**
 * Drop-in replacement for type-fest's `Writable` type (for arrays/tuples) that
 * retains the input's shape.
 */
export type WritableTuple<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? // This is exactly the array reconstruction from the TupleParts example.
      [
        ...TupleParts<T>["required"],
        ...PartialArray<TupleParts<T>["optional"]>,
        ...RestItemsOf<T>,
        ...TupleParts<T>["suffix"],
      ]
    : never;
