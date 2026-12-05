import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";
import type { WithIncrementalOptionals } from "./WithIncrementalOptionals";

/**
 * The arrays described by `T` as a union with a member for each number of
 * optional items present, so that none of its members has optional items.
 * TypeScript keeps track of which items are present only when a tuple with
 * optional items is spread last, so this is the form to spread anywhere else.
 *
 * @example
 *   WithoutOptionalItems<[1, 2?, 3?]>; // => [1] | [1, 2] | [1, 2, 3]
 *   WithoutOptionalItems<[1, 2?, ...string[]]>; // => [1] | [1, 2, ...string[]]
 *   WithoutOptionalItems<[1, ...string[]]>; // => [1, ...string[]]
 */
export type WithoutOptionalItems<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? TupleParts<T>["optional"] extends readonly [...infer AllButLast, unknown]
      ? | WithIncrementalOptionals<TupleParts<T>["required"], AllButLast>
        // The rest items can only be there when the last optional item is.
        | [
            ...TupleParts<T>["required"],
            ...TupleParts<T>["optional"],
            ...RestItemsOf<T>,
            ...TupleParts<T>["suffix"],
          ]
      : T
    : never;
