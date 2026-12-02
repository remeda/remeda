import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { Narrowed } from "./Narrowed";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * Computes all possible outcomes of filtering `T` with `Condition`, stopping
 * on the first value that doesn't match.
 *
 * @example
 *   NarrowedPrefixes<[number, number | string, string], number>;
 *   // => [number] | [number, number]
 * @see `takeWhile`
 * @see `FilteredArray`
 */
export type NarrowedPrefixes<T extends readonly unknown[], Condition> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? Assignability<
        T[number],
        Condition,
        {
          // Every item matches, so the output is the whole input.
          full: WritableTuple<T>;

          // Some items might not match, so we need to go item by item, from
          // the beginning, to find where the output could stop.
          partial: FixedTupleNarrowedPrefixes<
            TupleParts<T>["required"],
            Condition,
            TupleParts<T>["optional"],
            TupleParts<T>["item"],
            TupleParts<T>["suffix"]
          >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

type FixedTupleNarrowedPrefixes<
  Required,
  Condition,
  Optional = [],
  Item = never,
  After = [],
> = Required extends readonly [infer Head, ...infer Rest]
  ? // We check if the item matches the condition.
    Assignability<
      Head,
      Condition,
      {
        // When it always matches we add it to the output and recurse further.
        full: [
          Head,
          ...FixedTupleNarrowedPrefixes<Rest, Condition, Optional, Item, After>,
        ];

        // When it only partially matches we narrow down the item and recurse
        // further.
        partial: EmptyOrStartingWith<
          Narrowed<Head, Condition>,
          FixedTupleNarrowedPrefixes<Rest, Condition, Optional, Item, After>
        >;

        // When it never matches everything beyond it would never be part of the
        // output and we can return.
        none: [];
      }
    >
  : // We've gone through all the required items, so we go on into the
    // optional items after them.
    OptionalNarrowedPrefixes<Optional, Condition, Item, After>;

type OptionalNarrowedPrefixes<Optional, Condition, Item, After> =
  Optional extends readonly [infer Head, ...infer Rest]
    ? Assignability<
        Head,
        Condition,
        {
          // Even when it always matches, an optional item might be missing, so
          // the output could still stop before it.
          full: EmptyOrStartingWith<
            Head,
            OptionalNarrowedPrefixes<Rest, Condition, Item, After>
          >;

          // When it only partially matches we narrow down the item and recurse
          // further.
          partial: EmptyOrStartingWith<
            Narrowed<Head, Condition>,
            OptionalNarrowedPrefixes<Rest, Condition, Item, After>
          >;

          // When it never matches the output stops before it, whether it's
          // there or not.
          none: [];
        }
      >
    : IsNever<Item> extends true
      ? // There is nothing to build a prefix from.
        []
      : // Rest items only follow the optional items when all of them are
        // present, so we've gone through all the fixed items and go on into
        // the items after them.
        ArrayNarrowedPrefixes<Item, Condition, After>;

type ArrayNarrowedPrefixes<Item, Condition, After> = Assignability<
  Item,
  Condition,
  {
    // No rest item stops the output, so it always goes through all of them and
    // on into the fixed items after them.
    full: FixedTupleNarrowedPrefixes<
      After,
      Condition
    > extends infer AfterOutputs extends readonly unknown[]
      ? [] extends AfterOutputs
        ? // When `[]` is one of the outputs of the fixed items, the output can
          // also be just rest items, and that `Item[]` already covers every
          // output whose fixed items are all assignable to `Item`.
          NormalizedUnion<Item[], [...Item[], ...AfterOutputs]>
        : [...Item[], ...AfterOutputs]
      : never;

    // On partial matches we also need to narrow the item type we use.
    partial: NormalizedUnion<
      Narrowed<Item, Condition>[],
      [
        ...Narrowed<Item, Condition>[],
        ...FixedTupleNarrowedPrefixes<After, Condition>,
      ]
    >;

    // When there is no match the rest item either stopped us, or when it is
    // empty, we act as if it didn't exist.
    none: [] | FixedTupleNarrowedPrefixes<After, Condition>;
  }
>;

// Either the empty tuple, or `Item` followed by each of the tuples in `T`.
type EmptyOrStartingWith<Item, T extends readonly unknown[]> = NormalizedUnion<
  T extends unknown
    ? IsEqual<T, Item[]> extends true
      ? // An `Item[]` stays as is, since `[] | [Item, ...Item[]]` is `Item[]`,
        // which then also covers the empty tuple.
        T
      : [Item, ...T]
    : never,
  []
>;
