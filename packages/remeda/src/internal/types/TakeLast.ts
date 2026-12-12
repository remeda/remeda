import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import type { FixedTuplePrefixes } from "./FixedTuplePrefixes";
import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { Suffixes } from "./Suffixes";
import type { TupleParts } from "./TupleParts";

/**
 * The result of taking `N` items from the end of `T`.
 *
 * @see `takeLast`
 * @see `Drop`
 * @see `DropLast`
 * @see `Take`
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
            // taken, so the output could be any of the input's suffixes. A non-
            // integer literal gets the same output, which includes the suffix
            // for its count rounded up.
            Suffixes<T>
      : never
    : never;

// Computes a concrete version of the input with exactly `N` items taken. It
// assumes `N` is a single (non-union) literal integer!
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
    ? // We've taken exactly `N` items.
      Taken
    : Suffix extends readonly [...infer Remaining, infer Tail]
      ? // As long as we have items in the suffix we can just take them as-is.
        TakeLastFromParts<
          Required,
          Optional,
          RestItems,
          Remaining,
          N,
          [Tail, ...Taken]
        >
      : RestItems extends readonly []
        ? // Without rest items the input is a fixed tuple with an optional
          // part (which could be empty), so we need to consider all possible
          // ways the optional part "plays out", and then take N items from
          // each one of those.
          TakeLastFixedTuple<
            [...Required, ...FixedTuplePrefixes<Optional>],
            N,
            Taken
          >
        : // The number of rest items isn't known, so neither is the number of
          // items taken before `Taken`, and the output has every suffix of
          // what's left.
          [
            //! Suffixes longer than the items left to take never happen, and
            //! neither do shorter ones that aren't all of what's left. We
            //! deliberately don't narrow them out, as the narrower type's type-
            //! checking cost grows with the count.
            ...Suffixes<[...Required, ...PartialArray<Optional>, ...RestItems]>,
            ...Taken,
          ];

// Take a literal integer `N` amount of items from the tail of a fixed tuple.
type TakeLastFixedTuple<
  T,
  N,
  // This function takes over the recursive control from `TakeLastFromParts`
  // once the suffix is consumed, it **shares** the `Taken` array which contains
  // the items already taken from the suffix and adds to it.
  Taken extends readonly unknown[],
> = N extends Taken["length"]
  ? // We've taken exactly `N` items.
    Taken
  : T extends readonly [...infer Remaining, infer Tail]
    ? // Continue taking items off the end of the tuple.
      TakeLastFixedTuple<Remaining, N, [Tail, ...Taken]>
    : // This happens when `T` is empty, so whatever we managed to take is as
      // much as there'll ever be.
      Taken;
