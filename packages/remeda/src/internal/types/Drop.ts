import type { IsInteger, IsNegative, Writable } from "type-fest";
import type { ClampedIntegerSubtract } from "./ClampedIntegerSubtract";
import type { CoercedArray } from "./CoercedArray";
import type { PartialArray } from "./PartialArray";
import type { Suffixes } from "./Suffixes";
import type { TupleParts } from "./TupleParts";

/**
 * `T` without its first `N` items (`drop`). A count that isn't an integer
 * literal results in all of `T`'s suffixes.
 */
export type Drop<T extends readonly unknown[], N extends number> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? IsNegative<N> extends true
      ? // Negative numbers result in nothing being dropped, we return a shallow
        // clone of the array.
        Writable<T>
      : IsInteger<N> extends true
        ? ClampedIntegerSubtract<
            N,
            TupleParts<T>["required"]["length"]
          > extends infer RemainingPrefix extends number
          ? RemainingPrefix extends 0
            ? // The drop will occur within the required part of the tuple, we
              // simply remove those elements from it and reconstruct the rest
              // of the tuple.
              [
                ...DropFixedTuple<TupleParts<T>["required"], N>,
                ...PartialArray<TupleParts<T>["optional"]>,
                ...CoercedArray<TupleParts<T>["item"]>,
                ...TupleParts<T>["suffix"],
              ]
            : ClampedIntegerSubtract<
                  RemainingPrefix,
                  TupleParts<T>["optional"]["length"]
                > extends infer RemainingOptional extends number
              ? RemainingOptional extends 0
                ? // The drop will occur within the optional part of the tuple,
                  // we completely remove the required part, remove enough
                  // elements from the optional part, and reconstruct the rest
                  // of the tuple.
                  [
                    ...PartialArray<
                      DropFixedTuple<TupleParts<T>["optional"], RemainingPrefix>
                    >,
                    ...CoercedArray<TupleParts<T>["item"]>,
                    ...TupleParts<T>["suffix"],
                  ]
                : // The drop will occur within the rest element or the suffix.
                  // Because the suffix can contain any number of elements this
                  // case adds more complexity as we need to consider all
                  // possible (relevant) lengths. We start by considering the
                  // case where there are enough elements within the rest param;
                  // this means we still maintain the rest element as it could
                  // contain even more elements, and we add the suffix
                  // untouched.
                  | [
                      ...CoercedArray<TupleParts<T>["item"]>,
                      ...TupleParts<T>["suffix"],
                    ]
                  // Additionally, we need to consider the case where the rest
                  // element has up to the same number of elements as the
                  // suffix; this will result in removing the rest element
                  // entirely, and dropping elements from the suffix. We do this
                  // for all possible values from 0 to N where N is the
                  // remaining value after we handled the prefix. We can exclude
                  // the 0 case because it is contained in the previous case.
                  | Exclude<
                      DropFixedTuple<
                        TupleParts<T>["suffix"],
                        RemainingOptional,
                        true /* IncludePrefixes */
                      >,
                      TupleParts<T>["suffix"]
                    >
              : never
          : never
        : // Without an integer literal (e.g. `number`) we don't know how many
          // items are dropped.
          Suffixes<T>
    : never;

type DropFixedTuple<
  T,
  N,
  // This flag controls if we want a union of all possible prefixes, or just the
  // final tuple with all N items dropped.
  IncludePrefixes = false,
  Dropped extends unknown[] = [],
> = Dropped["length"] extends N
  ? T
  : T extends readonly [unknown, ...infer Rest]
    ? | DropFixedTuple<Rest, N, IncludePrefixes, [...Dropped, unknown]>
      | (true extends IncludePrefixes ? T : never)
    : [];
