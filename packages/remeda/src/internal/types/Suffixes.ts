import type { IsNever } from "type-fest";
import type { CoercedArray } from "./CoercedArray";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { PartialArray } from "./PartialArray";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible suffix shapes of `T` from the empty tuple to `T`
 * itself.
 *
 * @example
 *   Suffixes<[1, 2, 3]>; // => [1, 2, 3] | [2, 3] | [3] | []
 *   Suffixes<[string, number?]>; // => [string, number?] | [number] | []
 */
export type Suffixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? SuffixesFromParts<
        TupleParts<T>["required"],
        TupleParts<T>["optional"],
        TupleParts<T>["item"],
        TupleParts<T>["suffix"]
      >
    : never;

// Each step adds the suffix starting at the first remaining item.
type SuffixesFromParts<
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  Item,
  Suffix extends readonly unknown[],
> = Required extends readonly [unknown, ...infer Rest extends unknown[]]
  ? NormalizedUnion<
      // We build the suffixes from the end backwards, so we first peel every
      // required item recursively.
      SuffixesFromParts<Rest, Optional, Item, Suffix>,
      // We recreate `T` here, `T` is always a suffix of `T`.
      [...Required, ...PartialArray<Optional>, ...CoercedArray<Item>, ...Suffix]
    >
  : Optional extends readonly [infer Head, ...infer Rest extends unknown[]]
    ? NormalizedUnion<
        // After consuming all the required prefix we move on to the optional
        // one.
        SuffixesFromParts<[], Rest, Item, Suffix>,
        // A suffix can only start at an optional item when that item is
        // present, so it's required in that suffix; when it isn't, the
        // suffix is the empty one. Tuples can't have both optional items
        // and a suffix, so there's no `Suffix` to add after the rest items.
        [Head, ...PartialArray<Rest>, ...CoercedArray<Item>]
      >
    : IsNever<Item> extends true
      ? // At this point the input doesn't have a required prefix or an optional
        // prefix, and now we also know it doesn't have a rest item, and
        // therefore also no suffix (because those only come after a rest item),
        // so the input must be the empty tuple whose only suffix is itself.
        []
      : NormalizedUnion<
          // Our input is an array with a (possibly empty) suffix, so we first
          // compute all suffixes of that suffix (which is a fixed tuple). When
          // there are no rest items, the suffix starting at them is the one
          // starting at the first item of `Suffix`, so `FixedSuffixes` only
          // adds the shorter ones, which start inside `Suffix`.
          FixedSuffixes<Suffix>,
          // All suffixes that contain the rest element also contain the full
          // `Suffix`.
          [...Item[], ...Suffix]
        >;

// The suffixes of a fixed tuple, without the tuple itself.
type FixedSuffixes<T> = T extends readonly [unknown, ...infer Rest]
  ? Rest | FixedSuffixes<Rest>
  : never;
