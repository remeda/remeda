import type { IsInteger, IsNegative, IsNever } from "type-fest";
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
          ? TakeLastLiteral<T, N>
          : // When the count is not a literal we can't say how many items would
            // be taken so we need to consider all possible values - which
            // would result in any of the inputs suffixes. For non-integer
            // literals we fallback to the same type, although we know it's
            // technically much wider than the output (but still correct),
            // instead of flooring the literal - this makes our type cheaper and
            // lighter to compute, for a rare edge-case that doesn't make a lot
            // of sense anyway (why would someone `takeLast(data, 1.5)`?).
            Suffixes<T>
      : never
    : never;

// The main type that actually computes a concrete version of the input with
// exactly `N` items taken. It assumes `N` is a single (non-union) literal
// integer!
type TakeLastLiteral<
  T extends readonly unknown[],
  N extends number,
  Taken extends readonly unknown[] = [],
> = Taken["length"] extends N
  ? // We've reached the stop condition of the recursion.
    Taken
  : T extends readonly [...infer Rest, infer Last]
    ? // If the input has a required item we know it needs to be taken and we
      // can recurse on the rest.
      TakeLastLiteral<Rest, N, [Last, ...Taken]>
    : IsNever<TupleParts<T>["item"]> extends true
      ? // When there is no required suffix **and** no rest item our input is a
        // fixed tuple with an optional part (which could be empty).
        TakeLastFixedTuple<
          // We need to take the items from the end so we need to consider all
          // possible ways the optional part "plays out", and then take N items
          // from each one of those.
          WithIncrementalOptionals<
            TupleParts<T>["required"],
            TupleParts<T>["optional"]
          >,
          N,
          Taken
        >
      : // Arrays, with or without a prefix: the number of rest items isn't
        // known, so the result is any suffix of what's left.
        [...Suffixes<T>, ...Taken];

// Take a literal integer `N` amount of items from the tail of a fixed-tuple.
type TakeLastFixedTuple<
  T,
  N,
  // This function takes over the recursive control from `TakeLastLiteral` once
  // the required suffix is consumed, it **shares** the `Taken` array which
  // contains the items already taken from the suffix and adds to it.
  Taken extends readonly unknown[],
> = Taken["length"] extends N
  ? Taken
  : T extends readonly [...infer Rest, infer Last]
    ? TakeLastFixedTuple<Rest, N, [Last, ...Taken]>
    : Taken;
