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

          // Some items might not match, so we need to go item by item to find
          // where the output could stop.
          partial: FixedTupleNarrowedPrefixes<
            TupleParts<T>["required"],
            Condition,
            OptionalNarrowedPrefixes<
              TupleParts<T>["optional"],
              Condition,
              IsNever<TupleParts<T>["item"]> extends true
                ? // There are no more items to add to the output.
                  []
                : // Rest items only follow the optional items when all of them
                  // are present.
                  ArrayNarrowedPrefixes<
                    TupleParts<T>["item"],
                    Condition,
                    TupleParts<T>["suffix"]
                  >
            >
          >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// We go from the end backwards, so that the outputs of the items after each
// item are known when we get to it.
type FixedTupleNarrowedPrefixes<
  T,
  Condition,
  // The outputs of whatever comes after the items of `T`.
  Output extends readonly unknown[] = [],
> = T extends readonly [...infer Rest, infer Last]
  ? FixedTupleNarrowedPrefixes<
      Rest,
      Condition,
      // We check if the item matches the condition.
      Assignability<
        Last,
        Condition,
        {
          // When it always matches it's added to the outputs that follow it.
          full: [Last, ...Output];

          // When it only partially matches we narrow down the item too.
          partial: EmptyOrStartingWith<Narrowed<Last, Condition>, Output>;

          // When it never matches everything beyond it would never be part of
          // the output.
          none: [];
        }
      >
    >
  : Output;

type OptionalNarrowedPrefixes<
  T,
  Condition,
  // The outputs of whatever comes after the items of `T`.
  Output extends readonly unknown[],
> = T extends readonly [...infer Rest, infer Last]
  ? OptionalNarrowedPrefixes<
      Rest,
      Condition,
      Assignability<
        Last,
        Condition,
        {
          // Even when it always matches, an optional item might be missing, so
          // the output could still stop before it.
          full: EmptyOrStartingWith<Last, Output>;

          // When it only partially matches we narrow down the item too.
          partial: EmptyOrStartingWith<Narrowed<Last, Condition>, Output>;

          // When it never matches the output stops before it, whether it's
          // there or not.
          none: [];
        }
      >
    >
  : Output;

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
