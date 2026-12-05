import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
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
        : // `IsInteger` also accepts a branded `number` (e.g.,
          // `Tagged<number, "brand">`), which isn't a literal.
          [IsNumericLiteral<N>, IsInteger<N>] extends [true, true]
          ? TakeLastFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              RestItemsOf<T>,
              TupleParts<T>["suffix"],
              N
            >
          : // When the count isn't a literal we can't say how many items are
            // taken, so the output could be any of the input's suffixes. A
            // non-integer literal gets the same output, which includes the
            // suffix for its count rounded up.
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
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Taken["length"]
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
        : // The number of rest items isn't known, so the items taken before
          // `Taken` could be any suffix of what's left. Suffixes longer than the
          // items left to take never happen, but are part of the output too.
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
> = N extends Taken["length"]
  ? Taken
  : T extends readonly [...infer Rest, infer Last]
    ? TakeLastFixedTuple<Rest, N, [Last, ...Taken]>
    : Taken;
