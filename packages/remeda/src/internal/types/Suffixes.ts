import type { NormalizedUnion } from "./NormalizedUnion";
import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible suffix shapes of `T` from the empty tuple to `T`
 * itself.
 *
 * @example
 *   Suffixes<[1, 2, 3]>; // => [1, 2, 3] | [2, 3] | [3] | []
 *   Suffixes<[string, number?]>; // => [string, number?] | [number] | []
 * @see `Prefixes`
 */
export type Suffixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? SuffixesFromParts<
        TupleParts<T>["required"],
        TupleParts<T>["optional"],
        RestItemsOf<T>,
        TupleParts<T>["suffix"]
      >
    : never;

// Each step adds the suffix starting at the first remaining item.
type SuffixesFromParts<
  Required,
  Optional extends readonly unknown[] = [],
  RestItems extends readonly unknown[] = [],
  Suffix extends readonly unknown[] = [],
  Output = never,
> = Required extends readonly [
  unknown,
  ...infer Remaining extends readonly unknown[],
]
  ? SuffixesFromParts<
      Remaining,
      Optional,
      RestItems,
      Suffix,
      // We recreate `T` here, `T` is always a suffix of `T`.
      Output | [...Required, ...PartialArray<Optional>, ...RestItems, ...Suffix]
    >
  : Optional extends readonly [
        infer Head,
        ...infer Remaining extends readonly unknown[],
      ]
    ? // After consuming all the required prefix we move on to the optional one.
      SuffixesFromParts<
        [] /* Required */,
        Remaining,
        RestItems,
        Suffix,
        // A suffix can only start at an optional item when that item is
        // present, so it's required in that suffix; when it isn't, the suffix
        // is the empty one. Tuples can't have both optional items and a
        // suffix, so there's no `Suffix` to add after the rest items.
        Output | [Head, ...PartialArray<Remaining>, ...RestItems]
      >
    : RestItems extends readonly []
      ? // At this point the input doesn't have a required prefix or an optional
        // prefix, and now we also know it doesn't have a rest item, and
        // therefore also no suffix (because those only come after a rest item),
        // so the only suffix left to add is the empty one.
        Output | []
      : // Our input is an array with a (possibly empty) suffix.
        NormalizedUnion<
          // All suffixes that contain the rest element also contain the full
          // `Suffix`. As the base it also drops the suffixes that it covers:
          // `Suffix` itself, which is this suffix without any rest items (and
          // so `[]` when `Suffix` is empty), and those that start before the
          // rest items when their fixed items are also rest items.
          [...RestItems, ...Suffix],
          // All suffixes that start inside `Suffix` don't contain any of the
          // rest items, so they're the suffixes of that suffix.
          Output | SuffixesFromParts<Suffix>
        >;
