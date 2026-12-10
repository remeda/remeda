import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { ExpandedOptionals } from "./ExpandedOptionals";
import type { Narrowed } from "./Narrowed";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { PartialArray } from "./PartialArray";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * Computes all possible outputs of filtering `T` with `Condition`, stopping
 * on the first value that doesn't match.
 *
 * @example
 *   NarrowedPrefixes<[number, number | string, string], number>;
 *     // => [number, number?]
 *   NarrowedPrefixes<[number | string, number], number>;
 *     // => [] | [number, number]
 * @see `takeWhile`
 * @see `FilteredArray`
 * @see `NarrowedSuffixes`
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
          partial: UnwrappedItems<
            NarrowedPrefixesFromParts<
              Condition,
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              TupleParts<T>["item"],
              TupleParts<T>["suffix"]
            >
          >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// The type that does the heavy lifting, it walks the parts of an array shape
// where some of its items at least only partially match `Condition`.
type NarrowedPrefixesFromParts<
  Condition,
  Required,
  Optional = [],
  Item = never,
  Suffix = [],
  // The items since the last split.
  Since extends readonly unknown[] = [],
  // The required items of the current prefix; `undefined` before the first
  // split.
  Start = undefined,
  // The optional items of the current prefix, each packing one more prefix
  // into it.
  Packed extends readonly unknown[] = [],
  PreviousPrefixes = never,
> = Required extends readonly [infer Head, ...infer Remaining]
  ? Assignability<Head, Condition> extends "full"
    ? // An item that always matches can't stop the output.
      NarrowedPrefixesFromParts<
        Condition,
        Remaining,
        Optional,
        Item,
        Suffix,
        [...Since, Wrapped<Head>],
        Start,
        Packed,
        PreviousPrefixes
      >
    : Assignability<Head, Condition> extends "partial"
      ? // `Head` splits the output: the output can stop before it, so the items
        // before it are a prefix, or include it, so the walk goes on through
        // it.
        NarrowedPrefixesFromParts<
          Condition,
          Remaining,
          Optional,
          Item,
          Suffix,
          // Start accumulating items in a **new** `Since`.
          [Wrapped<Narrowed<Head, Condition>>],
          SplitStart<Since, Start, Packed>,
          SplitPacked<Since, Start, Packed>,
          PreviousPrefixes | FinishedPrefix<Since, Start, Packed>
        >
      : // `Head` is not assignable to `Condition` so the current prefix being
        // built is the last one.
        PreviousPrefixes | LastPrefixes<Since, Start, Packed>
  : Optional extends readonly [infer Head, ...infer Remaining]
    ? Assignability<Head, Condition> extends "none"
      ? // `Head` is not assignable to `Condition` so the current prefix being
        // built is the last one.
        PreviousPrefixes | LastPrefixes<Since, Start, Packed>
      : // Because `Head` is optional it always splits the output, even when its
        // type is fully assignable to `Condition`.
        NarrowedPrefixesFromParts<
          Condition,
          [] /* Required */,
          Remaining,
          Item,
          Suffix,
          // Start accumulating items in a **new** `Since`.
          [Wrapped<Narrowed<Head, Condition>>],
          SplitStart<Since, Start, Packed>,
          SplitPacked<Since, Start, Packed>,
          PreviousPrefixes | FinishedPrefix<Since, Start, Packed>
        >
    : IsNever<Item> extends true
      ? // The input doesn't have a rest item and we've already processed all
        // required and optional parts of it, so we're done with it. The current
        // prefix being built is the last one.
        PreviousPrefixes | LastPrefixes<Since, Start, Packed>
      : // Rest items only follow the optional items when all of them are
        // present.
        | PreviousPrefixes
        | RestNarrowedPrefixes<
            Item,
            Condition,
            UnwrappedItems<NarrowedPrefixesFromParts<Condition, Suffix>>,
            Since,
            Start,
            Packed
          >;

// The prefixes left when the output always stops after `Since`: the current
// prefix, and a last one with all the items up to the end of `Since`.
type LastPrefixes<
  Since extends readonly unknown[],
  Start,
  Packed extends readonly unknown[],
> = Start extends readonly unknown[]
  ? [
      // Every prefix left starts with the current prefix's required items.
      ...Start,
      ...(Since extends readonly [infer Item]
        ? // `Since` only has the last item that split the output, so the
          // last prefix packs it into the current prefix as one more optional
          // item.
          Partial<[...Packed, Item]>
        : // The output needs to accommodate two cases, each with its own
          // shape: it stops at one of the splits, or it goes on to the end of
          // `Since`. They can't share a shape because `Since` has several items
          // here: required items that fully match `Condition` follow the last
          // split, and the output can't stop between them, so they can't be
          // optional.
          // The output stops at one of the splits: the current prefix, with
          // all packed items as optional.
          | Partial<Packed>
          // The output goes on to the end of `Since`: the last prefix, with all
          // the items as required.
          | [...Packed, ...Since]),
    ]
  : // No item split the output, so the items in `Since` are the only prefix.
    Since;

// The prefixes left when the input has rest items: the current prefix, and the
// ones that end among the rest items or in the suffix after them.
type RestNarrowedPrefixes<
  Item,
  Condition,
  // The prefixes of the suffix on its own, as if it were the whole input.
  SuffixPrefixes extends readonly unknown[],
  Since extends readonly unknown[],
  Start,
  Packed extends readonly unknown[],
  // `Start` and `Packed` after a split right before the rest items.
  NextStart extends readonly unknown[] = SplitStart<Since, Start, Packed>,
  NextPacked extends readonly unknown[] = SplitPacked<Since, Start, Packed>,
  NarrowedItem = Assignability<Item, Condition> extends "partial"
    ? // Only items that sometimes match need narrowing.
      Narrowed<Item, Condition>
    : Item,
> =
  Assignability<Item, Condition> extends "none"
    ? NormalizedUnion<
        | FinishedPrefix<Since, Start, Packed>
        // The output stops at the first rest item at the latest.
        | [...NextStart, ...Partial<NextPacked>],
        // Without rest items, the output goes on into the suffix.
        [...NextStart, ...NextPacked, ...WrappedItems<SuffixPrefixes>]
      >
    : NormalizedUnion<
        CanEndAfterRestItems<Item, Condition, SuffixPrefixes> extends true
          ? | FinishedPrefix<Since, Start, Packed>
            // The output stops at a split, or anywhere in the rest items.
            | [
                ...NextStart,
                ...PartialArray<WithoutTrailing<NextPacked, NarrowedItem>>,
                ...Wrapped<NarrowedItem>[],
              ]
          : // The rest items and the suffix's first item always match, so
            // the current prefix is the last one before the suffix.
            Start extends readonly unknown[]
            ? [...Start, ...Partial<Packed>]
            : never,
        // The output goes on through all the rest items into the suffix.
        [
          ...NextStart,
          ...NextPacked,
          ...Wrapped<NarrowedItem>[],
          // Optional items can't follow rest items.
          ...WrappedItems<ExpandedOptionals<SuffixPrefixes>>,
        ]
      >;

// `Start` after a split, where the items before the split become a prefix.
type SplitStart<
  Since extends readonly unknown[],
  Start,
  Packed extends readonly unknown[],
> = Start extends readonly unknown[]
  ? Since extends readonly [unknown]
    ? // `Since` has a single item when the previous split is right before the
      // current one in the input. That item is packed, so `Start` stays.
      Start
    : // `Since` accumulated several values in a row, this can only happen when
      // required items that fully match `Condition` come between the previous
      // split and the current one. The current prefix is finished, so the items
      // before the split are the new `Start`, including all items we packed,
      // treating them as required.
      [...Start, ...Packed, ...Since]
  : // This is the first split, so the items before it start the first prefix.
    Since;

// `Packed` after a split.
type SplitPacked<
  Since extends readonly unknown[],
  Start,
  Packed extends readonly unknown[],
> = Start extends readonly unknown[]
  ? Since extends readonly [infer Item]
    ? // As long as we keep hitting single items that split the output we
      // accumulate them in `Packed`, so they become the optional part of the
      // current prefix.
      [...Packed, Item]
    : // The current prefix is finished, so start a new `Packed` array.
      []
  : // The first prefix starts with nothing packed.
    [];

// The current prefix, when the split finishes it.
type FinishedPrefix<
  Since extends readonly unknown[],
  Start,
  Packed extends readonly unknown[],
> = Start extends readonly unknown[]
  ? Since extends readonly [unknown]
    ? // The current prefix goes on, so nothing is finished.
      never
    : // The current prefix is finished: the current `Start` value,
      // together with all packed items as optional.
      [...Start, ...Partial<Packed>]
  : // There's no current prefix before the first split, so none is finished.
    never;

// The output can end right after any number of rest items: the next one might
// not match, or the input ends there, or the suffix's first item might not
// match.
type CanEndAfterRestItems<Item, Condition, SuffixPrefixes> =
  Assignability<Item, Condition> extends "full"
    ? [] extends SuffixPrefixes
      ? true
      : false
    : true;

// Optional items at the end that are the same as the rest items are dropped, as
// `[Item?, ...Item[]]` is `Item[]` spelled out, and harder to read.
type WithoutTrailing<T, Item> = T extends readonly [
  ...infer Remaining,
  Wrapped<infer Tail>,
]
  ? IsEqual<Tail, Item> extends true
    ? WithoutTrailing<Remaining, Item>
    : T
  : T;

type WrappedItems<T> = T extends unknown
  ? { [Index in keyof T]: Wrapped<T[Index]> }
  : never;

type UnwrappedItems<T> = T extends unknown
  ? {
      // Optional items add `undefined` to the wrapped item.
      [Index in keyof T]: T[Index] extends Wrapped<infer Item> | undefined
        ? Item
        : never;
    }
  : never;

// Items stay wrapped until the prefixes are complete, as TypeScript resolves an
// item narrowed by a long union `Condition` again each time it copies a tuple
// holding it.
type Wrapped<T> = [T];
