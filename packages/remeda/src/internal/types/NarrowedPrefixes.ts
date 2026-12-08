import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { ExpandedOptionals } from "./ExpandedOptionals";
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
 *     // => [number, number?]
 *   NarrowedPrefixes<[number | string, number], number>;
 *     // => [] | [number, number]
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
          partial: UnwrappedItems<ItemsNarrowedPrefixes<T, Condition>>;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// The type that does the heavy lifting, it assumes `T` is a single (non-union)
// array shape where some of it's items at least only partially match
// `Condition`
type ItemsNarrowedPrefixes<
  T extends readonly unknown[],
  Condition,
  RemainingRequired = TupleParts<T>["required"],
  RemainingOptional = TupleParts<T>["optional"],
  // The items after the last outcome.
  Since extends readonly unknown[] = [],
  // The first outcome of the current run; `undefined` before the first outcome.
  Start extends readonly unknown[] | undefined = undefined,
  // The item each outcome of the current run adds after `Start`.
  Packed extends readonly unknown[] = [],
  // The outcomes of the runs before the current one.
  Outcomes = never,
> = RemainingRequired extends readonly [infer Head, ...infer Rest]
  ? Assignability<Head, Condition> extends "full"
    ? // An item that always matches can't stop the output.
      ItemsNarrowedPrefixes<
        T,
        Condition,
        Rest,
        RemainingOptional,
        // `Since` contains wrapped items so we wrap `Head` here.
        [...Since, [Head]],
        Start,
        Packed,
        Outcomes
      >
    : Assignability<Head, Condition> extends "partial"
      ? WithOutcome<
          T,
          Condition,
          Rest,
          RemainingOptional,
          // `Next` contains wrapped items so we wrap our narrowed item here.
          [[Narrowed<Head, Condition>]] /* Next */,
          Since,
          Start,
          Packed,
          Outcomes
        >
      : // `Head` is not assignable to `Condition`, so our prefixes only contain
        // the items we've processed so far, without head!
        LastOutcome<Since, Start, Packed, Outcomes>
  : RemainingOptional extends readonly [infer Head, ...infer Rest]
    ? Assignability<Head, Condition> extends "none"
      ? // `Head` is not assignable to `Condition`, so our prefixes only contain
        // the items we've processed so far, without head!
        LastOutcome<Since, Start, Packed, Outcomes>
      : // Because `Head` is optional it always only "partially" matches the
        // condition when it comes to how we build the output, even when it's
        // type is fully assignable to `Condition`.
        WithOutcome<
          T,
          Condition,
          [] /* RemainingRequired */,
          Rest,
          // `Next` contains wrapped items so we wrap our narrowed item here.
          [[Narrowed<Head, Condition>]],
          Since,
          Start,
          Packed,
          Outcomes
        >
    : IsNever<TupleParts<T>["item"]> extends true
      ? // `T` doesn't have a rest item and we've already processed all required
        // and optional parts of it, so we're done with it.
        LastOutcome<Since, Start, Packed, Outcomes>
      : // Rest items only follow the optional items when all of them are
        // present.
        RestNarrowedPrefixes<
          TupleParts<T>["item"],
          Condition,
          TupleParts<T>["suffix"],
          Since,
          Start,
          Packed,
          Outcomes
        >;

// Adds the output so far as an outcome before going on with the next items:
// to the current run when it adds a single item to the run's last outcome, or
// as the start of a new run.
type WithOutcome<
  T extends readonly unknown[],
  Condition,
  RemainingRequired,
  RemainingOptional,
  Next extends readonly unknown[],
  Since extends readonly unknown[],
  Start extends readonly unknown[] | undefined,
  Packed extends readonly unknown[],
  Outcomes,
> = Start extends readonly unknown[]
  ? Since extends readonly [infer Item]
    ? // As long as `Since` contains a single item we continue to pack the
      // items without touching `Start`.
      ItemsNarrowedPrefixes<
        T,
        Condition,
        RemainingRequired,
        RemainingOptional,
        Next /* Since */,
        Start,
        [...Packed, Item],
        Outcomes
      >
    : // `Since` contains more than one item (it's never empty because it's
      // always assigned at least one value when `Start` is defined) so we
      // add our `Start` and all items we had packed as partial items, then add
      // all those items to `Start` together with all items `Since`.
      ItemsNarrowedPrefixes<
        T,
        Condition,
        RemainingRequired,
        RemainingOptional,
        Next /* Since */,
        [...Start, ...Packed, ...Since],
        [] /* Packed */,
        Outcomes | [...Start, ...Partial<Packed>]
      >
  : // We haven't started a new outcome yet so we copy everything we've seen
    // since the start as the new `Start`, and put the `Next` item as the new
    // `Since`.
    ItemsNarrowedPrefixes<
      T,
      Condition,
      RemainingRequired,
      RemainingOptional,
      Next /* Since */,
      Since /* Start */
    >;

// The outcomes when the output so far is the last one.
type LastOutcome<
  Since extends readonly unknown[],
  Start extends readonly unknown[] | undefined,
  Packed extends readonly unknown[],
  Outcomes,
> =
  | Outcomes
  | (Start extends readonly unknown[]
      ? Since extends readonly [infer Item]
        ? [...Start, ...Partial<[...Packed, Item]>]
        : [...Start, ...Partial<Packed>] | [...Start, ...Packed, ...Since]
      : Since);

type RestNarrowedPrefixes<
  Item,
  Condition,
  Suffix extends readonly unknown[],
  Since extends readonly unknown[],
  Start extends readonly unknown[] | undefined,
  Packed extends readonly unknown[],
  Outcomes,
> =
  // The output so far is where the outcomes that end in or after the rest
  // items start, so it's added to the outcomes like any other first.
  (
    Start extends readonly unknown[]
      ? Since extends readonly [infer Last]
        ? [Start, [...Packed, Last], Outcomes]
        : [
            [...Start, ...Packed, ...Since],
            [],
            Outcomes | [...Start, ...Partial<Packed>],
          ]
      : [Since, [], Outcomes]
  ) extends [
    infer NextStart extends readonly unknown[],
    infer NextPacked extends readonly unknown[],
    infer NextOutcomes,
  ]
    ? UnwrappedItems<
        ItemsNarrowedPrefixes<Suffix, Condition>
      > extends infer SuffixOutcomes extends readonly unknown[]
      ? Assignability<Item, Condition> extends "none"
        ? // The output stops at the first rest item, or goes on into the
          // suffix when there are none.
          NormalizedUnion<
            NextOutcomes | [...NextStart, ...Partial<NextPacked>],
            [...NextStart, ...NextPacked, ...WrappedItems<SuffixOutcomes>]
          >
        : Assignability<Item, Condition> extends "partial"
          ? RestOutcomes<
              Narrowed<Item, Condition>,
              SuffixOutcomes,
              NextStart,
              NextPacked,
              NextOutcomes
            >
          : [] extends SuffixOutcomes
            ? RestOutcomes<
                Item,
                SuffixOutcomes,
                NextStart,
                NextPacked,
                NextOutcomes
              >
            : // The rest items can't stop the output, and neither can the
              // suffix right after them, so the output doesn't end with the
              // items so far.
              | Outcomes
              | (Start extends readonly unknown[]
                  ? [...Start, ...Partial<Packed>]
                  : never)
              | [
                  ...NextStart,
                  ...NextPacked,
                  ...[Item][],
                  ...WrappedItems<ExpandedOptionals<SuffixOutcomes>>,
                ]
      : never
    : never;

// The output can end anywhere in the rest items, so the rest items follow
// the current run of outcomes.
type RestOutcomes<
  Item,
  SuffixOutcomes extends readonly unknown[],
  Start extends readonly unknown[],
  Packed extends readonly unknown[],
  Outcomes,
> = NormalizedUnion<
  | Outcomes
  // TODO [>2]: The array constraint lets the items be spread below; TypeScript
  // 5.3 and earlier can't derive one from the conditional type.
  | (WithoutTrailing<Packed, Item> extends infer Trimmed extends
      readonly unknown[]
      ? [...Start, ...Partial<Trimmed>, ...[Item][]]
      : never),
  // Optional items only keep their positions when nothing comes before them
  // but fixed items.
  [
    ...Start,
    ...Packed,
    ...[Item][],
    ...WrappedItems<ExpandedOptionals<SuffixOutcomes>>,
  ]
>;

// Optional items at the end that are the same as the rest items are dropped, as
// `[Item?, ...Item[]]` is `Item[]` spelled out, and harder to read.
type WithoutTrailing<T extends readonly unknown[], Item> = T extends readonly [
  ...infer Rest,
  readonly [infer Last],
]
  ? IsEqual<Last, Item> extends true
    ? WithoutTrailing<Rest, Item>
    : T
  : T;

type WrappedItems<T> = T extends unknown
  ? { [Index in keyof T]: [T[Index]] }
  : never;

type UnwrappedItems<T> = T extends unknown
  ? {
      // Optional items add `undefined` to the wrapped item.
      [Index in keyof T]: T[Index] extends readonly [infer Item] | undefined
        ? Item
        : never;
    }
  : never;
