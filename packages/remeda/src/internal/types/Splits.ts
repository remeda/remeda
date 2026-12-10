import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Every way to split `T` in two: pairs of the items before the split and the
 * items after it. `Before` is added at the start of every first part, and
 * `After` at the end of every second part. When both parts have rest items,
 * the number of them in one part isn't tied to the other's, as TypeScript
 * can't express it.
 *
 * @example
 *   Splits<[1, 2]>; // => [[], [1, 2]] | [[1], [2]] | [[1, 2], []]
 *   Splits<[1?, 2?]>; // => [[], [1?, 2?]] | [[1], [2?]] | [[1, 2], []]
 *   Splits<number[]>; // => [number[], number[]]
 * @see `splitAt`
 * @see `splitWhen`
 */
export type Splits<
  T extends readonly unknown[],
  Before extends readonly unknown[] = [],
  After extends readonly unknown[] = [],
> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? SplitsFromParts<
        TupleParts<T>["required"],
        TupleParts<T>["optional"],
        RestItemsOf<T>,
        TupleParts<T>["suffix"],
        Before,
        After
      >
    : never;

type SplitsFromParts<
  Required extends readonly unknown[],
  Optional,
  RestItems extends readonly unknown[],
  Suffix extends readonly unknown[],
  // The items before the current split.
  Before extends readonly unknown[],
  After extends readonly unknown[],
  PreviousSplits = never,
> = Required extends readonly [infer Head, ...infer Rest]
  ? SplitsFromParts<
      Rest,
      Optional,
      RestItems,
      Suffix,
      [...Before, Head],
      After,
      | PreviousSplits
      | [
          Before,
          [
            ...Required,
            ...PartialArray<Optional>,
            ...RestItems,
            ...Suffix,
            ...After,
          ],
        ]
    >
  : Optional extends readonly [infer Head, ...infer Rest]
    ? SplitsFromParts<
        [] /* Required */,
        Rest,
        RestItems,
        Suffix,
        [...Before, Head],
        After,
        // The input might also end before this item, leaving the second part
        // without it. Tuples can't have both optional items and a suffix, so
        // there's no `Suffix` to add after the rest items.
        | PreviousSplits
        | [Before, [...PartialArray<Optional>, ...RestItems, ...After]]
      >
    : RestItems extends readonly []
      ? // The split after the last item.
        PreviousSplits | [Before, After]
      : Suffix extends readonly [infer Head, ...infer Rest]
        ? // The suffix items are always there, so after the splits among the
          // rest items they are split like required items. The split right
          // before the suffix is one of the splits among the rest items.
          SplitsFromParts<
            Rest,
            [] /* Optional */,
            [] /* RestItems */,
            [] /* Suffix */,
            [...Before, ...RestItems, Head],
            After,
            | PreviousSplits
            | [[...Before, ...RestItems], [...RestItems, ...Suffix, ...After]]
          >
        : // The split after the last item is one of the splits among the
          // rest items.
          | PreviousSplits
          | [[...Before, ...RestItems], [...RestItems, ...After]];
