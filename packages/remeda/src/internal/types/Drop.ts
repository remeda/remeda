import type { IsInteger, IsNegative } from "type-fest";
import type { CoercedArray } from "./CoercedArray";
import type { PartialArray } from "./PartialArray";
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
        : IsInteger<N> extends true
          ? N extends 0
            ? // We need to special-case a literal `0` count so that readonly
              // inputs aren't passed through as-is.
              WritableTuple<T>
            : // The real deal, a single tuple shape and a single literal count!
              DropLiteral<T, N>
          : // When the count is not a literal we can't say how many items would
            // be dropped so we need to consider all possible values - which
            // would result in any of the inputs suffixes. For non-integer
            // literals we fallback to the same type, although we know it's
            // technically much wider than the output (but still correct),
            // instead of flooring the literal - this makes our type cheaper and
            // lighter to compute, for a rare edge-case that doesn't make a lot
            // of sense anyway (why would someone `drop(data, 1.5)`?).
            Suffixes<T>
      : never
    : never;

// The main type that actually computes a concrete version of the input with
// exactly `N` items dropped. It assumes `N` is a single (non-union) literal
// integer!
type DropLiteral<
  T extends readonly unknown[],
  N extends number,
  Dropped extends readonly unknown[] = [],
> = Dropped["length"] extends N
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
          ...CoercedArray<TupleParts<T>["item"]>,
          // We drop items from the optional part, so we copy the suffix back in
          // as-is.
          ...TupleParts<T>["suffix"],
        ]
      // When the optional parts are all not present, the dropped item would
      // come from the suffix.
      | Exclude<
          DropFixedTuple<TupleParts<T>["suffix"], N, Dropped, true>,
          // Remove the actual suffix as-is, with no items dropped, that already
          // considered in the type above.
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
  IsAtMost extends boolean = false,
> = Dropped["length"] extends N
  ? T
  : T extends readonly [unknown, ...infer Rest]
    ? | DropFixedTuple<Rest, N, [...Dropped, unknown], IsAtMost>
      | (IsAtMost extends true ? T : never)
    : [];
