import type { FixedTuplePrefixes } from "./FixedTuplePrefixes";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Rebuild `T` without its optional part as a union of all possible shapes with
 * each optional member present.
 *
 * @example
 *   ExpandedOptionals<[1, 2?, 3?]>; // => [1] | [1, 2] | [1, 2, 3]
 *   ExpandedOptionals<[1, 2?, ...string[]]>; // => [1] | [1, 2, ...string[]]
 *   ExpandedOptionals<[1, ...string[]]>; // => [1, ...string[]]
 */
export type ExpandedOptionals<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? TupleParts<T>["optional"] extends readonly [...infer AllButLast, unknown]
      ? // Until we reach the last optional item the expanded version is the
        // union of incrementally adding each optional item to the end.
        | [...TupleParts<T>["required"], ...FixedTuplePrefixes<AllButLast>]
        // The rest items can only be there when the last optional item is.
        | [
            ...TupleParts<T>["required"],
            ...TupleParts<T>["optional"],
            ...RestItemsOf<T>,
            ...TupleParts<T>["suffix"],
          ]
      : // No optional items!
        T
    : never;
