import type { IsEqual, IsNever } from "type-fest";
import type { Assignability } from "./Assignability";
import type { Narrowed } from "./Narrowed";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { TupleParts } from "./TupleParts";
import type { WithoutOptionalItems } from "./WithoutOptionalItems";
import type { WritableTuple } from "./WritableTuple";

/**
 * Computes all possible outcomes of filtering `T` with `Condition`, stopping
 * on the first value that doesn't match. Outcomes that each add a single item
 * to the one before them are packed into a single tuple with those items
 * optional.
 *
 * @example
 *   NarrowedPrefixes<[number, number | string, string], number>;
 *   // => [number, number?]
 *   NarrowedPrefixes<[number | string, number], number>;
 *   // => [] | [number, number]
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
          partial: Unwrapped<
            ItemsNarrowedPrefixes<
              T,
              Condition,
              TupleParts<T>["required"],
              TupleParts<T>["optional"]
            >
          >;

          // No item can match, so the output is always empty.
          none: [];
        }
      >
    : never;

// We go from the start, adding each item to the output that keeps all the
// items so far. Wherever the output could stop, the output so far is one of
// the outcomes. A run of outcomes that each add a single item to the one
// before them is packed into a single tuple (`[...Start, ...Partial<Packed>]`),
// which keeps the size of the result linear in the length of `T`. The recursion
// is in tail position, which TypeScript allows to go much deeper, as needed for
// long tuples.
//
// The outcomes hold each item wrapped (`[Item]`) until they are complete.
// TypeScript resolves an item narrowed by a long union `Condition` again each
// time it copies a tuple holding it, so the cost would otherwise grow with the
// cube of the number of items.
type ItemsNarrowedPrefixes<
  T extends readonly unknown[],
  Condition,
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  // The items after the last outcome.
  Since extends readonly unknown[] = [],
  // The first outcome of the current run; `undefined` before the first outcome.
  Start extends readonly unknown[] | undefined = undefined,
  // The item each outcome of the current run adds after `Start`.
  Packed extends readonly unknown[] = [],
  // The outcomes of the runs before the current one.
  Outcomes = never,
> = Required extends readonly [infer Head, ...infer Rest]
  ? Assignability<Head, Condition, MatchKind> extends "full"
    ? // An item that always matches can't stop the output.
      ItemsNarrowedPrefixes<
        T,
        Condition,
        Rest,
        Optional,
        [...Since, [Head]],
        Start,
        Packed,
        Outcomes
      >
    : Assignability<Head, Condition, MatchKind> extends "partial"
      ? WithOutcome<
          T,
          Condition,
          Rest,
          Optional,
          [[Narrowed<Head, Condition>]],
          Since,
          Start,
          Packed,
          Outcomes
        >
      : // The output always stops before an item that never matches.
        LastOutcome<Since, Start, Packed, Outcomes>
  : Optional extends readonly [infer Head, ...infer Rest]
    ? Assignability<Head, Condition, MatchKind> extends "none"
      ? LastOutcome<Since, Start, Packed, Outcomes>
      : // Even when it always matches, an optional item might be missing, so
        // the output could stop before it.
        WithOutcome<
          T,
          Condition,
          [],
          Rest,
          [[Narrowed<Head, Condition>]],
          Since,
          Start,
          Packed,
          Outcomes
        >
    : IsNever<TupleParts<T>["item"]> extends true
      ? // The output ends with the input.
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

type MatchKind = { full: "full"; partial: "partial"; none: "none" };

// Adds the output so far as an outcome before going on with the next items:
// to the current run when it adds a single item to the run's last outcome, or
// as the start of a new run.
type WithOutcome<
  T extends readonly unknown[],
  Condition,
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  Next extends readonly unknown[],
  Since extends readonly unknown[],
  Start extends readonly unknown[] | undefined,
  Packed extends readonly unknown[],
  Outcomes,
> = Start extends readonly unknown[]
  ? Since extends readonly [infer Item]
    ? ItemsNarrowedPrefixes<
        T,
        Condition,
        Required,
        Optional,
        Next,
        Start,
        [...Packed, Item],
        Outcomes
      >
    : ItemsNarrowedPrefixes<
        T,
        Condition,
        Required,
        Optional,
        Next,
        [...Start, ...Packed, ...Since],
        [],
        Outcomes | [...Start, ...Partial<Packed>]
      >
  : ItemsNarrowedPrefixes<T, Condition, Required, Optional, Next, Since>;

// The outcomes when the output so far is the last one.
type LastOutcome<
  Since extends readonly unknown[],
  Start extends readonly unknown[] | undefined,
  Packed extends readonly unknown[],
  Outcomes,
> = Start extends readonly unknown[]
  ? Since extends readonly [infer Item]
    ? Outcomes | [...Start, ...Partial<[...Packed, Item]>]
    : | Outcomes
      | [...Start, ...Partial<Packed>]
      | [...Start, ...Packed, ...Since]
  : Outcomes | Since;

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
    ? Unwrapped<
        ItemsNarrowedPrefixes<Suffix, Condition, Suffix, []>
      > extends infer SuffixOutcomes extends readonly unknown[]
      ? Assignability<Item, Condition, MatchKind> extends "none"
        ? // The output stops at the first rest item, or goes on into the
          // suffix when there are none.
          NormalizedUnion<
            NextOutcomes | [...NextStart, ...Partial<NextPacked>],
            [...NextStart, ...NextPacked, ...Wrapped<SuffixOutcomes>]
          >
        : Assignability<Item, Condition, MatchKind> extends "partial"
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
                  ...Wrapped<WithoutOptionalItems<SuffixOutcomes>>,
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
    ...Wrapped<WithoutOptionalItems<SuffixOutcomes>>,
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

type Wrapped<T> = T extends unknown
  ? { [Index in keyof T]: [T[Index]] }
  : never;

type Unwrapped<T> = T extends unknown
  ? { [Index in keyof T]: UnwrappedItem<T[Index]> }
  : never;

// Optional items add `undefined` to the wrapped item, which this drops.
type UnwrappedItem<T> = T extends readonly [infer Item] ? Item : never;
