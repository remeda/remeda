import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import type { PartialArray } from "./PartialArray";
import type { RestItemsOf } from "./RestItemsOf";
import type { Suffixes } from "./Suffixes";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * The result of dropping `N` items from `T`.
 *
 * @see `drop`
 */
export type Drop<T extends readonly unknown[], N extends number> =
  // We distribute the array and the count to support unions.
  T extends unknown
    ? N extends unknown
      ? IsNegative<N> extends true
        ? // `drop` effectively clamps the count to 0. Our outputs are always
          // mutable.
          WritableTuple<T>
        : // `IsInteger` also accepts a branded `number` (e.g.,
          // `Tagged<number, "brand">`), which isn't a literal.
          [IsNumericLiteral<N>, IsInteger<N>] extends [true, true]
          ? // The real deal, a single tuple shape and a single literal count!
            // Rebuilding the input from its parts keeps readonly inputs from
            // passing through as-is, and sees through intersections with a
            // tuple (e.g., a tagged tuple).
            DropLiteral<WritableTuple<T>, N>
          : // When the count isn't a literal we can't say how many items are
            // dropped, so the output could be any of the input's suffixes. A
            // non-integer literal gets the same output, which includes the
            // suffix for its count rounded down.
            Suffixes<T>
      : never
    : never;

// The main type that actually computes a concrete version of the input with
// exactly `N` items dropped. It assumes `N` is a single (non-union) literal
// integer!
type DropLiteral<
  T extends readonly unknown[],
  N,
  Dropped extends readonly unknown[] = [],
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Dropped["length"]
    ? // We've reached the stop condition of the recursion, T holds the input with
      // exactly `N` items dropped.
      T
    : T extends readonly [unknown, ...infer Rest]
      ? // If the input has a required item we know it needs to be dropped and we
        // can recurse on the rest.
        DropLiteral<Rest, N, [...Dropped, unknown]>
      : // The prefix of the input contains optional items and/or is an array, so
        // the items dropped could come from those parts.
        | [
            // Drop as many items from the optional part as needed.
            ...PartialArray<
              DropFixedTuple<TupleParts<T>["optional"], N, Dropped>
            >,
            // An array with dropped items is still just an array.
            ...RestItemsOf<T>,
            // We drop items from the optional part, so we copy the suffix back in
            // as-is.
            ...TupleParts<T>["suffix"],
          ]
        // When there are fewer rest items than items left to drop, the rest of
        // them are dropped from the suffix.
        | Exclude<
            DropFixedTuple<TupleParts<T>["suffix"], N, Dropped, true>,
            // The whole suffix is already in the output above.
            TupleParts<T>["suffix"]
          >;

// Drop a literal integer `N` amount of items from the head of a fixed-tuple.
type DropFixedTuple<
  T,
  N,
  // This function takes over the recursive control from `DropLiteral` once the
  // required prefix is consumed, it **shares** the `Dropped` array which tracks
  // the number of items already dropped, so that we don't need to compute a new
  // value `N` via `ClampedIntegerSubtract` which is more expensive.
  Dropped extends readonly unknown[],
  // Instead of just returning the result, also returns all intermediate values
  // of length "at most" `N`.
  IsAtMost = false,
  // The intermediate values are accumulated so that the recursion stays in
  // tail position.
  Output = never,
> = N extends Dropped["length"]
  ? Output | T
  : T extends readonly [unknown, ...infer Rest]
    ? DropFixedTuple<
        Rest,
        N,
        [...Dropped, unknown],
        IsAtMost,
        Output | (IsAtMost extends true ? T : never)
      >
    : Output | [];
