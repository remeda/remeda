import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import type { PackedPrefixes } from "./PackedPrefixes";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * The first `N` items of `T` (`take`). A count that reaches `T`'s rest item
 * results in every prefix from there on, as the number of rest items isn't
 * known. A count that isn't an integer literal results in all of `T`'s
 * prefixes.
 */
export type Take<T extends readonly unknown[], N extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // count to support unions of counts.
  T extends unknown
    ? N extends unknown
      ? IsNegative<N> extends true
        ? []
        : // `IsInteger` also accepts a branded `number` (e.g.,
          // `Tagged<number, "brand">`), which isn't a literal.
          [IsNumericLiteral<N>, IsInteger<N>] extends [true, true]
          ? TakeFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              [...RestItemsOf<T>, ...TupleParts<T>["suffix"]],
              N
            >
          : PackedPrefixes<T>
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
    : Required extends readonly [infer Head, ...infer Rest]
      ? TakeFromParts<Rest, Optional, RestAndSuffix, N, [...Taken, Head]>
      : Optional extends readonly [infer Head, ...infer Rest]
        ? TakeFromParts<
            [],
            Rest,
            RestAndSuffix,
            N,
            [...Taken, Head],
            // The input might end before this item.
            Output | Taken
          >
        : Output | [...Taken, ...PackedPrefixes<RestAndSuffix>];
