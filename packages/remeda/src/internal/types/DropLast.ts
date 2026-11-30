import type { IsInteger, IsNegative } from "type-fest";
import type { ClampedIntegerSubtract } from "./ClampedIntegerSubtract";
import type { CoercedArray } from "./CoercedArray";
import type { FixedLengthTuples } from "./FixedLengthTuples";
import type { PartialArray } from "./PartialArray";
import type { Prefixes } from "./Prefixes";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * `T` without its last `N` items (`dropLast`). A count that isn't an integer
 * literal results in all of `T`'s prefixes.
 */
export type DropLast<T extends readonly unknown[], N extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // count to support unions of counts.
  T extends unknown
    ? N extends unknown
      ? IsInteger<N> extends true
        ? IsNegative<N> extends true
          ? WritableTuple<T>
          : DropLastFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              TupleParts<T>["item"],
              TupleParts<T>["suffix"],
              N
            >
        : Prefixes<T>
      : never
    : never;

type DropLastFromParts<
  Required extends unknown[],
  Optional extends unknown[],
  Item,
  Suffix extends unknown[],
  N extends number,
> = N extends 0
  ? [...Required, ...PartialArray<Optional>, ...CoercedArray<Item>, ...Suffix]
  : [Item] extends [never]
    ? // Without a rest item the input is one of a few fixed tuples, and we drop
      // the last items of each.
      FixedLengthTuples<
        [...Required, ...PartialArray<Optional>]
      > extends infer Fixed
      ? Fixed extends readonly unknown[]
        ? FirstItems<Fixed, ClampedIntegerSubtract<Fixed["length"], N>>
        : never
      : never
    : Suffix extends readonly [...infer Rest extends unknown[], unknown]
      ? DropLastFromParts<
          Required,
          Optional,
          Item,
          Rest,
          ClampedIntegerSubtract<N, 1>
        >
      : // Dropping from the rest items can also reach into the required and
        // optional items when there are only a few rest items, so the result
        // is any prefix that's long enough.
        AtLeast<
          Prefixes<[...Required, ...PartialArray<Optional>, ...Item[]]>,
          ClampedIntegerSubtract<Required["length"], N>
        >;

type FirstItems<T, N, Taken extends unknown[] = []> = Taken["length"] extends N
  ? Taken
  : T extends readonly [infer Head, ...infer Rest]
    ? FirstItems<Rest, N, [...Taken, Head]>
    : Taken;

type AtLeast<
  Tuples,
  MinLength extends number,
> = Tuples extends readonly unknown[]
  ? number extends Tuples["length"]
    ? Tuples
    : ClampedIntegerSubtract<MinLength, Tuples["length"]> extends 0
      ? Tuples
      : never
  : never;
