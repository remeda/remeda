import type { IsInteger, IsNegative } from "type-fest";
import type { ClampedIntegerSubtract } from "./ClampedIntegerSubtract";
import type { FixedLengthTuples } from "./FixedLengthTuples";
import type { PartialArray } from "./PartialArray";
import type { Suffixes } from "./Suffixes";
import type { TupleParts } from "./TupleParts";

/**
 * The last `N` items of `T` (`takeLast`). A count that reaches `T`'s rest item
 * results in every suffix from there on, as the number of rest items isn't
 * known. A count that isn't an integer literal results in all of `T`'s
 * suffixes.
 */
export type TakeLast<T extends readonly unknown[], N extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // count to support unions of counts.
  T extends unknown
    ? N extends unknown
      ? IsInteger<N> extends true
        ? IsNegative<N> extends true
          ? []
          : [TupleParts<T>["item"]] extends [never]
            ? // Without a rest item the input is one of a few fixed tuples, and
              // we take the last items of each.
              FixedLengthTuples<T> extends infer Fixed
              ? Fixed extends unknown
                ? LastItems<Fixed, N>
                : never
              : never
            : ClampedIntegerSubtract<
                  N,
                  TupleParts<T>["suffix"]["length"]
                > extends 0
              ? LastItems<TupleParts<T>["suffix"], N>
              : Suffixes<
                    [
                      ...TupleParts<T>["required"],
                      ...PartialArray<TupleParts<T>["optional"]>,
                      ...TupleParts<T>["item"][],
                    ]
                  > extends infer Runs extends unknown[]
                ? [...Runs, ...TupleParts<T>["suffix"]]
                : never
        : Suffixes<T>
      : never
    : never;

type LastItems<T, N, Taken extends unknown[] = []> = Taken["length"] extends N
  ? Taken
  : T extends readonly [...infer Rest, infer Last]
    ? LastItems<Rest, N, [Last, ...Taken]>
    : Taken;
