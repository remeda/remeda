import type { IsEqual } from "type-fest";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible prefix shapes of `T` from the empty tuple to `T`
 * itself, each as its own union member.
 *
 * @example
 *   Prefixes<[1, 2, 3]>; // => [1, 2, 3] | [1, 2] | [1] | []
 *   Prefixes<[string, number?]>; // => [string, number] | [string] | []
 *   Prefixes<[string, ...number[]]>; // => [] | [string, ...number[]]
 * @see `PackedPrefixes`
 */
export type Prefixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? // The prefixes are a union of three aspects of the shape of `T`:
      NormalizedUnion<
        // The prefixes that end inside the rest items; as the base it also
        // drops the prefixes below that it covers (e.g., `[...number[], 1]`).
        [...WithoutTrailing<T>, ...RestItemsOf<T>],
        // The prefixes that end before the rest items.
        | FixedTuplePrefixes<WithoutTrailing<T>>
        // The prefixes that end inside the suffix; they contain everything
        // before it, the optional items included.
        | [
            ...TupleParts<T>["required"],
            ...TupleParts<T>["optional"],
            ...RestItemsOf<T>,
            ...FixedTuplePrefixes<TupleParts<T>["suffix"]>,
          ]
      >
    : never;

// Every prefix of a fixed tuple without optional items, each as its own union
// member, from the empty tuple to `T` itself.
type FixedTuplePrefixes<T, Output = []> = T extends readonly [
  ...infer Rest,
  unknown,
]
  ? FixedTuplePrefixes<Rest, Output | T>
  : Output;

// The required and optional items of `T`, without the items at their end that
// are the same as its rest items. Those are folded into the rest items, as
// `[] | [Item, ...Item[]]` is `Item[]` spelled out, and harder to read.
type WithoutTrailing<
  T extends readonly unknown[],
  // A prefix can only end after an optional item when that item is present, so
  // it's required in that prefix; when it isn't, the prefix ends before it.
  Fixed = [...TupleParts<T>["required"], ...TupleParts<T>["optional"]],
> = Fixed extends readonly [...infer Rest, infer Item]
  ? IsEqual<Item[], RestItemsOf<T>> extends true
    ? WithoutTrailing<T, Rest>
    : Fixed
  : [];
