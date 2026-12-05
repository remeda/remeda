import type { IsInteger, IsNegative } from "type-fest";
import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { Suffixes } from "./Suffixes";
import type { TupleParts } from "./TupleParts";
import type { WithIncrementalOptionals } from "./WithIncrementalOptionals";

/**
 * The result of taking `N` items from the end of `T`.
 *
 * @see `takeLast`
 */
export type TakeLast<T extends readonly unknown[], N extends number> =
  // We distribute the array and the count to support unions.
  T extends unknown
    ? N extends unknown
      ? IsNegative<N> extends true
        ? // We take nothing...
          []
        : IsInteger<N> extends true
          ? TakeLastFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              RestItemsOf<T>,
              TupleParts<T>["suffix"],
              N
            >
          : // When the count is not a literal we can't say how many items would
            // be taken so we need to consider all possible values - which
            // would result in any of the inputs suffixes. For non-integer
            // literals we fallback to the same type, although we know it's
            // technically much wider than the output (but still correct),
            // instead of rounding the literal up - this makes our type cheaper
            // and lighter to compute, for a rare edge-case that doesn't make a
            // lot of sense anyway (why would someone `takeLast(data, 1.5)`?).
            Suffixes<T>
      : never
    : never;

// Computes a concrete version of the input with exactly `N` items taken. It
// takes the suffix items first, as they are always the last items of the input,
// then takes the rest from whatever comes before them. The recursion checks the
// parts of the input so that the result for a generic input still resolves to
// an array of its items. It assumes `N` is a single (non-union) literal integer!
type TakeLastFromParts<
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  RestItems extends readonly unknown[],
  Suffix,
  N,
  Taken extends readonly unknown[] = [],
> = Taken["length"] extends N
  ? // We've reached the stop condition of the recursion.
    Taken
  : Suffix extends readonly [...infer Rest, infer Last]
    ? TakeLastFromParts<
        Required,
        Optional,
        RestItems,
        Rest,
        N,
        [Last, ...Taken]
      >
    : RestItems extends readonly []
      ? TakeLastFixedTuple<
          // Without rest items the input is a fixed tuple with an optional part
          // (which could be empty), so we need to consider all possible ways
          // the optional part "plays out", and then take N items from each one
          // of those.
          WithIncrementalOptionals<Required, Optional>,
          N,
          Taken
        >
      : // The number of rest items isn't known, so the result is any suffix of
        // what's left.
        [
          ...Suffixes<[...Required, ...PartialArray<Optional>, ...RestItems]>,
          ...Taken,
        ];

// Take a literal integer `N` amount of items from the tail of a fixed-tuple.
type TakeLastFixedTuple<
  T,
  N,
  // This function takes over the recursive control from `TakeLastFromParts`
  // once the suffix is consumed, it **shares** the `Taken` array which contains
  // the items already taken from the suffix and adds to it.
  Taken extends readonly unknown[],
> = Taken["length"] extends N
  ? Taken
  : T extends readonly [...infer Rest, infer Last]
    ? TakeLastFixedTuple<Rest, N, [Last, ...Taken]>
    : Taken;
