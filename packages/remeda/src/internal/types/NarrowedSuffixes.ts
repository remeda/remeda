import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { FixedTuplePrefixes } from "./FixedTuplePrefixes";
import type { Narrowed } from "./Narrowed";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * Computes all possible outputs of filtering `T` with `Condition`, starting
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

          // Some items might not match, so we need to go item by item to find
          // where the output could stop.
          partial: TuplePartsNarrowedSuffixes<T, Condition>;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// Picks which items the output could end with, based on how the input ends.
type TuplePartsNarrowedSuffixes<
  T extends readonly unknown[],
  Condition,
  Required extends readonly unknown[] = TupleParts<T>["required"],
  Optional extends readonly unknown[] = TupleParts<T>["optional"],
  Item = TupleParts<T>["item"],
  After = TupleParts<T>["suffix"],
> =
  IsNever<Item> extends true
    ? // Without a rest item the input is one of a few fixed tuples, each
      // ending with a different item.
      ItemsNarrowedSuffixes<
        [...Required, ...FixedTuplePrefixes<Optional>],
        Condition
      >
    : Optional extends readonly []
      ? ItemsNarrowedSuffixes<After, Condition, Item, Required>
      : // Tuples can't have both optional items and `After` items.
        NormalizedUnion<
          // Rest items only follow the optional items when all of them are
          // present.
          ItemsNarrowedSuffixes<
            [],
            Condition,
            Item,
            [...Required, ...Optional]
          >,
          // With an empty rest, the input is one of the fixed tuples.
          ItemsNarrowedSuffixes<
            [...Required, ...FixedTuplePrefixes<Optional>],
            Condition
          >
        >;

// We go from the end, adding each item to the start of the output that keeps
// all the items so far (`Output`). Wherever the output could stop, the output
// so far is one of the suffixes. The recursion is in tail position, which
// TypeScript allows to go much deeper, as needed for long tuples.
//
// The suffixes hold the items as they are in the input, and are narrowed when
// the walk ends. TypeScript resolves an item narrowed by a long union
// `Condition` again each time it copies a tuple holding it, so the cost would
// otherwise grow with the cube of the number of items.
type ItemsNarrowedSuffixes<
  T,
  Condition,
  // The rest items before the items of `T`, if there are any.
  RestItem = never,
  // The items before the rest items.
  Before extends readonly unknown[] = [],
  Output extends readonly unknown[] = [],
  PreviousSuffixes = never,
> = T extends readonly [...infer Rest, infer Last]
  ? Assignability<Last, Condition> extends "full"
    ? // An item that always matches can't stop the output.
      ItemsNarrowedSuffixes<
        Rest,
        Condition,
        RestItem,
        Before,
        [Last, ...Output],
        PreviousSuffixes
      >
    : Assignability<Last, Condition> extends "partial"
      ? ItemsNarrowedSuffixes<
          Rest,
          Condition,
          RestItem,
          Before,
          [Last, ...Output],
          PreviousSuffixes | Output
        >
      : // The output always stops after an item that never matches.
        NarrowedItems<PreviousSuffixes | Output, Condition>
  : IsNever<RestItem> extends true
    ? NarrowedItems<PreviousSuffixes | Output, Condition>
    : RestNarrowedSuffixes<
        RestItem,
        Before,
        Condition,
        Output,
        PreviousSuffixes
      >;

type RestNarrowedSuffixes<
  Item,
  Before extends readonly unknown[],
  Condition,
  Output extends readonly unknown[],
  PreviousSuffixes,
> =
  Assignability<Item, Condition> extends "none"
    ? // The output stops at the last rest item, or goes on into the items
      // before them when there are none.
      ItemsNarrowedSuffixes<
        Before,
        Condition,
        never,
        [],
        Output,
        PreviousSuffixes | Output
      >
    : [
          Assignability<Item, Condition>,
          LastItemMatch<Before, Condition>,
        ] extends ["full", "full"]
      ? // Neither the rest items nor the item before them can stop the output.
        ItemsNarrowedSuffixes<
          Before,
          Condition,
          never,
          [],
          [...Item[], ...Output],
          PreviousSuffixes
        >
      : // The output can stop anywhere in the rest items, or right before them.
        SplittingRestNarrowedSuffixes<
          Item,
          Before,
          Condition,
          Output,
          PreviousSuffixes
        >;

type LastItemMatch<
  T extends readonly unknown[],
  Condition,
> = T extends readonly [...unknown[], infer Last]
  ? Assignability<Last, Condition>
  : // With no items before the rest items, the output stops before them.
    "none";

// The suffixes that go on into the items before the rest items are often
// already covered by the suffix that stops in the rest items, so they are left
// out.
type SplittingRestNarrowedSuffixes<
  Item,
  Before extends readonly unknown[],
  Condition,
  Output extends readonly unknown[],
  PreviousSuffixes,
> =
  WithoutCoveredSuffixes<Item, Condition, Output, PreviousSuffixes> extends [
    infer RestSuffix,
    infer OtherSuffixes,
  ]
    ? | NarrowedItems<OtherSuffixes, Condition>
      | NormalizedUnion<
          NarrowedItems<RestSuffix, Condition>,
          ItemsNarrowedSuffixes<
            Before,
            Condition,
            never,
            [],
            [...Item[], ...Output]
          >
        >
    : never;

// The suffix that stops in the rest items (`[...Item[], ...Output]`) also
// covers the suffixes that stop after the items at the start of `Output` that
// are narrowed to the same type as the rest items, so they are merged into it.
type WithoutCoveredSuffixes<
  Item,
  Condition,
  Output extends readonly unknown[],
  PreviousSuffixes,
> = Output extends readonly [infer First, ...infer Rest]
  ? IsEqual<Narrowed<First, Condition>, Narrowed<Item, Condition>> extends true
    ? Rest extends PreviousSuffixes
      ? WithoutCoveredSuffixes<
          Item,
          Condition,
          Rest,
          Exclude<PreviousSuffixes, Rest>
        >
      : [[...Item[], ...Output], PreviousSuffixes]
    : [[...Item[], ...Output], PreviousSuffixes]
  : [[...Item[], ...Output], PreviousSuffixes];

type NarrowedItems<T, Condition> = T extends unknown
  ? { [Index in keyof T]: Narrowed<T[Index], Condition> }
  : never;
