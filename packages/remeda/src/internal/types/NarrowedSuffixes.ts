import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { Narrowed } from "./Narrowed";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { TupleParts } from "./TupleParts";
import type { WithIncrementalOptionals } from "./WithIncrementalOptionals";
import type { WritableTuple } from "./WritableTuple";

/**
 * Computes all possible outcomes of filtering `T` with `Condition`, starting
 * from the end and stopping on the first value that doesn't match.
 *
 * @example
 *   NarrowedSuffixes<[string, number | string, number], number>;
 *   // => [number] | [number, number]
 * @see `takeLastWhile`
 * @see `FilteredArray`
 */
export type NarrowedSuffixes<T extends readonly unknown[], Condition> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? Assignability<
        T[number],
        Condition,
        {
          // Every item matches, so the output is the whole input.
          full: WritableTuple<T>;

          // Some items might not match, so we need to go item by item, from
          // the end, to find where the output could stop.
          partial: TuplePartsNarrowedSuffixes<
            TupleParts<T>["required"],
            TupleParts<T>["optional"],
            TupleParts<T>["item"],
            TupleParts<T>["suffix"],
            Condition
          >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// Picks where to start going backwards from, based on how the input ends.
type TuplePartsNarrowedSuffixes<
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  Item,
  Suffix,
  Condition,
> =
  IsNever<Item> extends true
    ? // Without a rest item the input is one of a few fixed tuples, each
      // ending with a different item.
      FixedTupleNarrowedSuffixes<
        WithIncrementalOptionals<Required, Optional>,
        Condition
      >
    : Suffix extends readonly []
      ? NormalizedUnion<
          ArrayNarrowedSuffixes<
            Item,
            Condition,
            // Rest items only follow the optional items when all of them are
            // present.
            [...Required, ...Optional]
          >,
          // With an empty rest, the input is one of the fixed tuples.
          FixedTupleNarrowedSuffixes<
            WithIncrementalOptionals<Required, Optional>,
            Condition
          >
        >
      : // The input always ends with its suffix, so that's where we start.
        // Tuples can't have both optional items and a suffix, so only the
        // required items come before the rest items.
        FixedTupleNarrowedSuffixes<Suffix, Condition, Required, Item>;

type FixedTupleNarrowedSuffixes<
  T,
  Condition,
  Before = [],
  Item = never,
> = T extends readonly [...infer Rest, infer Tail]
  ? // Going backwards we check if the item matches the condition.
    Assignability<
      Tail,
      Condition,
      {
        // When it always matches we add it to the output and recurse further.
        full: [
          ...FixedTupleNarrowedSuffixes<Rest, Condition, Before, Item>,
          Tail,
        ];

        // When it only partially matches we narrow down the item and recurse
        // further.
        partial: EmptyOrEndingWith<
          FixedTupleNarrowedSuffixes<Rest, Condition, Before, Item>,
          Narrowed<Tail, Condition>
        >;

        // When it never matches everything beyond it would never be part of the
        // output and we can return.
        none: [];
      }
    >
  : IsNever<Item> extends true
    ? // There is nothing to build a suffix from.
      []
    : // We've gone through all the fixed items, so we go on into the items
      // before them.
      ArrayNarrowedSuffixes<Item, Condition, Before>;

type ArrayNarrowedSuffixes<Item, Condition, Before> = Assignability<
  Item,
  Condition,
  {
    // No rest item stops the output, so it always goes through all of them and
    // on into the fixed items before them.
    full: FixedTupleNarrowedSuffixes<
      Before,
      Condition
    > extends infer BeforeOutputs extends readonly unknown[]
      ? [] extends BeforeOutputs
        ? // When `[]` is one of the outputs of the fixed items, the output can
          // also be just rest items, and that `Item[]` already covers every
          // output whose fixed items are all assignable to `Item`.
          NormalizedUnion<Item[], [...BeforeOutputs, ...Item[]]>
        : [...BeforeOutputs, ...Item[]]
      : never;

    // On partial matches we also need to narrow the item type we use.
    partial: NormalizedUnion<
      Narrowed<Item, Condition>[],
      [
        ...FixedTupleNarrowedSuffixes<Before, Condition>,
        ...Narrowed<Item, Condition>[],
      ]
    >;

    // When there is no match the rest item either stopped us, or when it is
    // empty, we act as if it didn't exist.
    none: [] | FixedTupleNarrowedSuffixes<Before, Condition>;
  }
>;

// Either the empty tuple, or each of the tuples in `T` followed by `Item`.
type EmptyOrEndingWith<T extends readonly unknown[], Item> = NormalizedUnion<
  T extends unknown
    ? IsEqual<T, Item[]> extends true
      ? // An `Item[]` stays as is, since `[] | [...Item[], Item]` is `Item[]`,
        // which then also covers the empty tuple.
        T
      : [...T, Item]
    : never,
  []
>;
