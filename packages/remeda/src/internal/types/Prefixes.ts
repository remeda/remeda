import type { IsEqual } from "type-fest";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible prefix shapes of `T` from the empty tuple to `T`
 * itself.
 *
 * @example
 *   Prefixes<[1, 2, 3]>; // => [1, 2, 3] | [1, 2] | [1] | []
 *   Prefixes<[string, number?]>; // => [string, number] | [string] | []
 * @see `take`
 */
export type Prefixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? PrefixesFromParts<
        // A prefix can only end after an optional item when that item is
        // present, so it's required in that prefix; when it isn't, the prefix
        // ends before it. Rest items only come after all the optional items
        // are present, so we can treat the required and optional prefixes as
        // a single fixed one.
        [...TupleParts<T>["required"], ...TupleParts<T>["optional"]],
        RestItemsOf<T>,
        TupleParts<T>["suffix"]
      >
    : never;

type PrefixesFromParts<
  Fixed extends readonly unknown[],
  RestItems extends readonly unknown[],
  Suffix,
> = RestItems extends readonly []
  ? // Only arrays with rest items can have a suffix, so the fixed part is all
    // there is.
    FixedTuplePrefixes<Fixed>
  : ArrayPrefixes<Fixed, WithoutTrailing<Fixed, RestItems>, RestItems, Suffix>;

type ArrayPrefixes<
  Fixed extends readonly unknown[],
  // `[] | [Item, ...Item[]]` is `Item[]` spelled out, which would make the
  // prefixes of non-empty arrays harder to read, so the fixed items that the
  // rest items repeat are folded into them.
  Trimmed extends readonly unknown[],
  RestItems extends readonly unknown[],
  Suffix,
> = NormalizedUnion<
  // The prefixes that end inside the rest items. As the base it also drops the
  // prefixes below that it covers (e.g., `[...number[], 1]`).
  [...Trimmed, ...RestItems],
  // The prefixes that end before the rest items.
  | FixedTuplePrefixes<Trimmed>
  // The prefixes that end inside the suffix contain everything before it.
  | [...Fixed, ...RestItems, ...FixedTuplePrefixes<Suffix>]
>;

// Removes the items at the end of a fixed tuple that are the same as the items
// of the array `Items`.
type WithoutTrailing<T, Items> = T extends readonly [...infer Rest, infer Last]
  ? IsEqual<Last[], Items> extends true
    ? WithoutTrailing<Rest, Items>
    : T
  : [];

// Each step adds the prefix made of all the remaining items.
type FixedTuplePrefixes<T, Output = []> = T extends readonly [
  ...infer Rest,
  unknown,
]
  ? FixedTuplePrefixes<Rest, Output | T>
  : Output;
