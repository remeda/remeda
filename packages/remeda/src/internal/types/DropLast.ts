import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import type { ExpandedOptionals } from "./ExpandedOptionals";
import type { PackedPrefixes } from "./PackedPrefixes";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * The result of dropping `N` items from the end of `T`.
 *
 * @see `dropLast`
 */
export type DropLast<T extends readonly unknown[], N extends number> =
  // We distribute the array and the count to support unions.
  T extends unknown
    ? N extends unknown
      ? IsNegative<N> extends true
        ? // `dropLast` effectively clamps the count to 0. Our outputs are
          // always mutable.
          WritableTuple<T>
        : // `IsInteger` also accepts a branded `number` (e.g.,
          // `Tagged<number, "brand">`), which isn't a literal.
          [IsNumericLiteral<N>, IsInteger<N>] extends [true, true]
          ? // The real deal, a single tuple shape and a single literal count!
            DropLastLiteral<
              // We normalize `T` before processing it to strip any `readonly`
              // modifiers and to remove any brand/tag wrappers or other
              /// intersections.
              WritableTuple<T>,
              N
            >
          : // When the count isn't a literal we can't say how many items are
            // dropped, so the output could be any of the input's prefixes.
            // TODO: We don't truncate non-integer literals the same way the runtime would, and instead fallback to computing a type that treats them as fully unknown; this means the type computed might be wider than it could be.
            PackedPrefixes<T>
      : never
    : never;

// The main type that actually computes a concrete version of the input with
// exactly `N` items dropped. It assumes `T` is a single (non-union) tuple, and
// `N` is a single (non-union) literal integer!
type DropLastLiteral<
  T extends readonly unknown[],
  N,
  Dropped extends readonly unknown[] = [],
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Dropped["length"]
    ? // We've reached the stop condition of the recursion, T holds the input
      // with exactly `N` items dropped.
      T
    : T extends readonly [...infer Remaining, unknown]
      ? // If the input has a required item we know it needs to be dropped and
        // we can recurse on the rest.
        DropLastLiteral<Remaining, N, [...Dropped, unknown]>
      : number extends T["length"]
        ? // Arrays, with or without a prefix: dropping from the rest items can
          // also reach into the required and optional items when there are only
          // a few rest items, so the result is any prefix that's long enough.
          AtLeast<
            PackedPrefixes<T>,
            // The shortest prefix that can remain: the required items without
            // the `N - Dropped` items still left to drop.
            DropLastFixedTuple<TupleParts<T>["required"], N, Dropped>
          >
        : // When there is no required suffix **and** no rest item our input is
          // a fixed tuple with an optional part (which could be empty).
          DropLastFixedTuple<
            // We need to drop the items from the end so we need to consider all
            // possible ways the optional part "plays out", and then drop N
            // items from each one of those.
            ExpandedOptionals<T>,
            N,
            Dropped
          >;

// Drop a literal integer `N` amount of items from the tail of a fixed-tuple.
type DropLastFixedTuple<
  T,
  N,
  // This function takes over the recursive control from `DropLastLiteral` once
  // the required suffix is consumed, it **shares** the `Dropped` array which
  // tracks the number of items already dropped, so that we don't need to
  // compute a new value `N` via `ClampedIntegerSubtract` which is more
  // expensive.
  Dropped extends readonly unknown[],
> = N extends Dropped["length"]
  ? T
  : T extends readonly [...infer Remaining, unknown]
    ? DropLastFixedTuple<Remaining, N, [...Dropped, unknown]>
    : [];

// Filters the union `T` down to the members that could have at least as many
// items as `Shortest` has.
type AtLeast<
  T extends readonly unknown[],
  Shortest extends readonly unknown[],
> =
  // The prefixes is a union, so we need to distribute over it.
  T extends unknown
    ? number extends T["length"]
      ? // T has a rest item so it could be as long as needed.
        T
      : T extends readonly [...Shortest, ...unknown[]]
        ? // All prefixes start with the same items, so a prefix is at least as
          // long as `Shortest` exactly when it starts with it.
          T
        : never
    : never;
