import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import type { PackedPrefixes } from "./PackedPrefixes";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * The first `N` items of `T` (`take`).
 *
 * @see `take`
 * @see `Drop`
 * @see `PackedPrefixes`
 * @see `TakeLast`
 */
export type Take<T extends readonly unknown[], N extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // count to support unions of counts.
  T extends unknown
    ? N extends unknown
      ? IsNegative<N> extends true
        ? []
        : // `IsInteger` also accepts a branded `number`
          // (e.g., `Tagged<number, "brand">`), which isn't a literal.
          [IsNumericLiteral<N>, IsInteger<N>] extends [true, true]
          ? TakeFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              [...RestItemsOf<T>, ...TupleParts<T>["suffix"]],
              N
            >
          : // A count that isn't an integer literal results in all of `T`'s
            // prefixes.
            PackedPrefixes<T>
      : never
    : never;

type TakeFromParts<
  Required,
  Optional,
  RestAndSuffix extends readonly unknown[],
  N,
  Taken extends readonly unknown[] = [],
  // The outputs for inputs that end before the item being taken. They are
  // accumulated so that the recursion stays in tail position.
  Output = never,
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Taken["length"]
    ? Output | Taken
    : Required extends readonly [infer Head, ...infer Remaining]
      ? // As long as we haven't reached the length and there are required items
        // we push them into the ongoing taken prefix.
        TakeFromParts<Remaining, Optional, RestAndSuffix, N, [...Taken, Head]>
      : Optional extends readonly [infer Head, ...infer Remaining]
        ? // We don't have any more required items, so we now process the
          // optional items, but unlike required ones, each one defines a
          // possible end to the output so we start splitting the output on each
          // one.
          TakeFromParts<
            [] /* Required */,
            Remaining,
            RestAndSuffix,
            N,
            [...Taken, Head],
            // The input might end before this item.
            Output | Taken
          >
        : // When we reach the rest item (or the end of the tuple) we can return
          // the result based on what we collected so far, including the rest
          // and suffix.
          | Output
          | [
              ...Taken,
              //! With rest items, prefixes longer than the items left to take
              //! never happen, and neither do shorter ones that aren't all of
              //! the rest and suffix. We deliberately don't narrow them out, as
              //! the narrower type's type-checking cost grows with the count.
              ...PackedPrefixes<RestAndSuffix>,
            ];
