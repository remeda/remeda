import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { FixedTuplePrefixes } from "./FixedTuplePrefixes";
import type { MapsRestItemsAtIndex } from "./MapsRestItemsAtIndex";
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
 * @see `NarrowedPrefixes`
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
          partial: IsNever<TupleParts<T>["item"]> extends true
            ? // Without a rest item the input is one of a few fixed tuples,
              // each ending with a different item.
              NarrowedSuffixesFromParts<
                Condition,
                [
                  ...TupleParts<T>["required"],
                  ...FixedTuplePrefixes<TupleParts<T>["optional"]>,
                ]
              >
            : TupleParts<T>["optional"] extends readonly []
              ? NarrowedSuffixesFromParts<
                  Condition,
                  TupleParts<T>["suffix"],
                  TupleParts<T>["item"],
                  TupleParts<T>["required"]
                >
              : // Tuples can't have both optional items and items after the
                // rest items.
                NormalizedUnion<
                  // Rest items only follow the optional items when all of them
                  // are present.
                  NarrowedSuffixesFromParts<
                    Condition,
                    [] /* After */,
                    TupleParts<T>["item"],
                    [...TupleParts<T>["required"], ...TupleParts<T>["optional"]]
                  >,
                  // With an empty rest, the input is one of the fixed tuples.
                  NarrowedSuffixesFromParts<
                    Condition,
                    [
                      ...TupleParts<T>["required"],
                      ...FixedTuplePrefixes<TupleParts<T>["optional"]>,
                    ]
                  >
                >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// The type that does the heavy lifting, it walks the parts of an array shape
// where some of its items at least only partially match `Condition`.
type NarrowedSuffixesFromParts<
  Condition,
  After,
  Item = never,
  Before = [],
  // The items already walked; every suffix still to be found ends with them.
  CurrentSuffix extends readonly unknown[] = [],
  PreviousSuffixes = never,
> = After extends readonly [...infer Remaining, infer Tail]
  ? Assignability<Tail, Condition> extends "full"
    ? // An item that always matches can't stop the output.
      NarrowedSuffixesFromParts<
        Condition,
        Remaining,
        Item,
        Before,
        // The walk goes from the end of the input, so `Tail` is the item right
        // before the ones already walked.
        [Tail, ...CurrentSuffix],
        PreviousSuffixes
      >
    : Assignability<Tail, Condition> extends "partial"
      ? // `Tail` splits the output: it can stop after `Tail`, making the items
        // already walked a suffix, or go on through it.
        NarrowedSuffixesFromParts<
          Condition,
          Remaining,
          Item,
          Before,
          [Tail, ...CurrentSuffix],
          PreviousSuffixes | CurrentSuffix
        >
      : // The output always stops after an item that never matches.
        NarrowedItems<PreviousSuffixes | CurrentSuffix, Condition>
  : IsNever<Item> extends true
    ? // The walk reached the start of the input, so `CurrentSuffix` is the
      // last suffix.
      NarrowedItems<PreviousSuffixes | CurrentSuffix, Condition>
    : Assignability<Item, Condition> extends "none"
      ? // The output stops at the last rest item, or goes on into the items
        // before them when there are none.
        NarrowedSuffixesFromParts<
          Condition,
          Before /* After */,
          never /* Item */,
          [] /* Before */,
          CurrentSuffix,
          PreviousSuffixes | CurrentSuffix
        >
      : CanStartBeforeRestItems<Item, Condition, Before> extends true
        ? // The output can stop anywhere in the rest items, or right before
          // them.
          RestSuffixMerge<
            Item,
            Condition,
            CurrentSuffix,
            PreviousSuffixes
          > extends {
            otherSuffixes: infer OtherSuffixes;
            restSuffix: infer RestSuffix;
          }
          ? | NarrowedItems<OtherSuffixes, Condition>
            | NormalizedUnion<
                NarrowedItems<RestSuffix, Condition>,
                NarrowedSuffixesFromParts<
                  Condition,
                  Before /* After */,
                  never /* Item */,
                  [] /* Before */,
                  [...Item[], ...CurrentSuffix]
                >
              >
          : never
        : // The rest items and the item right before them always match, so the
          // output always goes on through all of them.
          NarrowedSuffixesFromParts<
            Condition,
            Before /* After */,
            never /* Item */,
            [] /* Before */,
            [...Item[], ...CurrentSuffix],
            PreviousSuffixes
          >;

// The output can start right before any number of rest items: the previous one
// might not match, or the input starts there, or the last item before them
// might not match.
type CanStartBeforeRestItems<Item, Condition, Before> =
  Assignability<Item, Condition> extends "full"
    ? Before extends readonly [...unknown[], infer Tail]
      ? Assignability<Tail, Condition> extends "full"
        ? false
        : true
      : true
    : true;

// The suffix that stops in the rest items (`[...Item[], ...CurrentSuffix]`)
// also covers the suffixes that stop after the items at the start of
// `CurrentSuffix` that are narrowed to the same type as the rest items, so they
// are merged into it.
type RestSuffixMerge<
  Item,
  Condition,
  CurrentSuffix extends readonly unknown[],
  PreviousSuffixes,
> = CurrentSuffix extends readonly [infer Head, ...infer Remaining]
  ? IsEqual<Narrowed<Head, Condition>, Narrowed<Item, Condition>> extends true
    ? Remaining extends PreviousSuffixes
      ? RestSuffixMerge<
          Item,
          Condition,
          Remaining,
          Exclude<PreviousSuffixes, Remaining>
        >
      : {
          otherSuffixes: PreviousSuffixes;
          restSuffix: [...Item[], ...CurrentSuffix];
        }
    : {
        otherSuffixes: PreviousSuffixes;
        restSuffix: [...Item[], ...CurrentSuffix];
      }
  : {
      otherSuffixes: PreviousSuffixes;
      restSuffix: [...Item[], ...CurrentSuffix];
    };

// Suffixes keep the items as they are in the input until the walk ends, as
// TypeScript resolves an item narrowed by a long union `Condition` again each
// time it copies a tuple holding it.
type NarrowedItems<T, Condition> = MapsRestItemsAtIndex extends true
  ? T extends readonly [...unknown[], unknown]
    ? number extends T["length"]
      ? // The array constraints let the parts be spread; TypeScript 5.3 and
        // earlier can't derive one from the mapped type.
        [
          NarrowedTuple<TupleParts<T>["required"], Condition>,
          NarrowedTuple<TupleParts<T>["suffix"], Condition>,
        ] extends [
          infer NarrowedBefore extends readonly unknown[],
          infer NarrowedAfter extends readonly unknown[],
        ]
        ? [
            ...NarrowedBefore,
            ...Narrowed<TupleParts<T>["item"], Condition>[],
            ...NarrowedAfter,
          ]
        : never
      : NarrowedTuple<T, Condition>
    : NarrowedTuple<T, Condition>
  : T extends unknown
    ? { [Index in keyof T]: Narrowed<T[Index], Condition> }
    : never;

type NarrowedTuple<T, Condition> = {
  [Index in keyof T]: Narrowed<T[Index], Condition>;
};
