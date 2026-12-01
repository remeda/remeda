import type { IsEqual, IsNever } from "type-fest";
import type { TupleParts } from "./TupleParts";

/**
 * Every prefix of `T`, from the empty one to `T` itself, as a union of mutable
 * tuples. For functions that return a run of the input's items starting at its
 * first one, when the length of that run isn't known.
 *
 * @example
 *   Prefixes<[1, 2, 3]>; // => [] | [1] | [1, 2] | [1, 2, 3]
 *   Prefixes<[string, ...number[]]>; // => [] | [string, ...number[]]
 */
export type Prefixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? FixedPrefixes<
        // Rest items only follow the optional items when all of them are
        // present, so an optional item is in a prefix the same way a required
        // one is: either the prefix ends before it or it's there.
        [...TupleParts<T>["required"], ...TupleParts<T>["optional"]],
        TupleParts<T>["item"],
        TupleParts<T>["suffix"]
      >
    : never;

type FixedPrefixes<Fixed, Item, Suffix> = Fixed extends readonly [
  infer Head,
  ...infer Rest,
]
  ? FixedPrefixes<Rest, Item, Suffix> extends infer RestPrefixes extends
      unknown[]
    ? IsEqual<[Head, RestPrefixes], [Item, Item[]]> extends true
      ? // `[] | [Item, ...Item[]]` is `Item[]` spelled out, which would make
        // the prefixes of non-empty arrays harder to read.
        Item[]
      : [] | [Head, ...RestPrefixes]
    : never
  : IsNever<Item> extends true
    ? []
    : // A prefix ending inside the suffix has gone through the rest items, so
      // it's built on top of them.
      Item[] | Exclude<SuffixRuns<Item, Suffix>, Item[]>;

type SuffixRuns<
  Item,
  Suffix,
  Run extends unknown[] = [],
> = Suffix extends readonly [infer Head, ...infer Rest]
  ? [...Item[], ...Run, Head] | SuffixRuns<Item, Rest, [...Run, Head]>
  : never;
