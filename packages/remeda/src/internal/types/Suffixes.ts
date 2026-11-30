import type { CoercedArray } from "./CoercedArray";
import type { PartialArray } from "./PartialArray";
import type { TupleParts } from "./TupleParts";

/**
 * Every suffix of `T`, from `T` itself to the empty one, as a union of mutable
 * tuples. For functions that return a run of the input's items ending at its
 * last one, when the length of that run isn't known.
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

// Each step adds the suffix starting at the first remaining item, unless a
// shorter suffix already covers it (`[number, ...number[]]` is in `number[]`).
type SuffixesFromParts<
  Required extends unknown[],
  Optional extends unknown[],
  Item,
  Suffix extends unknown[],
> = Required extends readonly [unknown, ...infer Rest extends unknown[]]
  ? SuffixesFromParts<Rest, Optional, Item, Suffix> extends infer Shorter
    ? | Exclude<
          [
            ...Required,
            ...PartialArray<Optional>,
            ...CoercedArray<Item>,
            ...Suffix,
          ],
          Shorter
        >
      | Shorter
    : never
  : Optional extends readonly [infer Head, ...infer Rest extends unknown[]]
    ? SuffixesFromParts<[], Rest, Item, Suffix> extends infer Shorter
      ? | Exclude<[Head, ...PartialArray<Rest>, ...CoercedArray<Item>], Shorter>
        | Shorter
      : never
    : [Item] extends [never]
      ? []
      : FixedSuffixes<Suffix> extends infer Shorter
        ? Exclude<[...Item[], ...Suffix], Shorter> | Shorter
        : never;

// The suffixes of a fixed tuple, without the tuple itself.
type FixedSuffixes<T> = T extends readonly [unknown, ...infer Rest]
  ? Rest | FixedSuffixes<Rest>
  : never;
