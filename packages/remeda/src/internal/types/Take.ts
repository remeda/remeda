import type { IsInteger, IsNegative } from "type-fest";
import type { CoercedArray } from "./CoercedArray";
import type { Prefixes } from "./Prefixes";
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
        : IsInteger<N> extends true
          ? TakeFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              TupleParts<T>["item"],
              TupleParts<T>["suffix"],
              N
            >
          : Prefixes<T>
      : never
    : never;

type TakeFromParts<
  Required,
  Optional,
  Item,
  Suffix extends readonly unknown[],
  N,
  Taken extends readonly unknown[] = [],
> = Taken["length"] extends N
  ? Taken
  : Required extends readonly [infer Head, ...infer Rest]
    ? TakeFromParts<Rest, Optional, Item, Suffix, N, [...Taken, Head]>
    : Optional extends readonly [infer Head, ...infer Rest]
      ? // The input might end before this item.
        Taken | TakeFromParts<[], Rest, Item, Suffix, N, [...Taken, Head]>
      : [...Taken, ...Prefixes<[...CoercedArray<Item>, ...Suffix]>];
