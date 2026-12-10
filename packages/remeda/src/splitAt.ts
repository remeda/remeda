import type { IsInteger, IsNegative, IsNumericLiteral } from "type-fest";
import { purry2 } from "./internal/purryByArity";
import type { FixedTuplePrefixes } from "./internal/types/FixedTuplePrefixes";
import type { PartialArray } from "./internal/types/PartialArray";
import type { RestItemsOf } from "./internal/types/RestItemsOf";
import type { Splits } from "./internal/types/Splits";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { TupleParts } from "./internal/types/TupleParts";

type SplitAt<T extends readonly unknown[], Index extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // index to support unions of indices.
  T extends unknown
    ? Index extends unknown
      ? // `IsInteger` also accepts a branded `number` (e.g.,
        // `Tagged<number, "brand">`), which isn't a literal.
        [IsNumericLiteral<Index>, IsInteger<Index>] extends [true, true]
        ? IsNegative<Index> extends true
          ? // A negative index counts from the end of the array.
            `${Index}` extends `-${infer Count extends number}`
            ? SplitAtLastFromParts<
                TupleParts<T>["required"],
                TupleParts<T>["optional"],
                RestItemsOf<T>,
                TupleParts<T>["suffix"],
                Count
              >
            : never
          : SplitAtFromParts<
              TupleParts<T>["required"],
              TupleParts<T>["optional"],
              RestItemsOf<T>,
              TupleParts<T>["suffix"],
              Index
            >
        : // Without an integer literal index the split can be at any position.
          Splits<T>
      : never
    : never;

// Splits the input after its first `N` items. It assumes `N` is a single
// (non-union) literal integer!
type SplitAtFromParts<
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  RestItems extends readonly unknown[],
  Suffix extends readonly unknown[],
  N,
  Taken extends readonly unknown[] = [],
  // The splits of inputs that end before the item being taken.
  PreviousSplits = never,
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Taken["length"]
    ? | PreviousSplits
      | [
          Taken,
          [...Required, ...PartialArray<Optional>, ...RestItems, ...Suffix],
        ]
    : Required extends readonly [infer Head, ...infer Remaining]
      ? SplitAtFromParts<
          Remaining,
          Optional,
          RestItems,
          Suffix,
          N,
          [...Taken, Head],
          PreviousSplits
        >
      : Optional extends readonly [infer Head, ...infer Remaining]
        ? SplitAtFromParts<
            [] /* Required */,
            Remaining,
            RestItems,
            Suffix,
            N,
            [...Taken, Head],
            // The input might end before this item.
            PreviousSplits | [Taken, []]
          >
        : // At the rest items (or the end of the input) the split could be
          // after any of the items left.
          | PreviousSplits
          // Splits whose first part has more than `N` items never happen,
          // and neither do those with fewer whose second part isn't empty. We
          // deliberately don't narrow them out, as the narrower type's type-
          // checking cost grows with the index.
          | Splits<[...RestItems, ...Suffix], Taken>;

// Splits the input before its last `N` items. It assumes `N` is a single
// (non-union) literal integer!
type SplitAtLastFromParts<
  Required extends readonly unknown[],
  Optional extends readonly unknown[],
  RestItems extends readonly unknown[],
  Suffix extends readonly unknown[],
  N,
  Taken extends readonly unknown[] = [],
> =
  // A branded literal count (e.g., `Tagged<2, "brand">`) only matches the
  // length from its own side.
  N extends Taken["length"]
    ? [[...Required, ...PartialArray<Optional>, ...RestItems, ...Suffix], Taken]
    : Suffix extends readonly [
          ...infer Remaining extends readonly unknown[],
          infer Tail,
        ]
      ? SplitAtLastFromParts<
          Required,
          Optional,
          RestItems,
          Remaining,
          N,
          [Tail, ...Taken]
        >
      : RestItems extends readonly []
        ? // Without rest items the input is a fixed tuple with an optional
          // part (which could be empty), so we split each way the optional
          // part plays out.
          SplitAtLastFixedTuple<
            [...Required, ...FixedTuplePrefixes<Optional>],
            N,
            Taken
          >
        : // At the rest items the split could be before any of the items
          // left.
          // Splits whose second part has more than `N` items never happen,
          // and neither do those with fewer whose first part isn't empty. We
          // deliberately don't narrow them out, as the narrower type's type-
          // checking cost grows with the index.
          Splits<
            [...Required, ...PartialArray<Optional>, ...RestItems],
            [],
            Taken
          >;

// Splits a fixed tuple before its last `N` items, adding them to the items
// already taken from the suffix.
type SplitAtLastFixedTuple<
  T,
  N,
  Taken extends readonly unknown[],
> = N extends Taken["length"]
  ? [T, Taken]
  : T extends readonly [...infer Remaining, infer Tail]
    ? SplitAtLastFixedTuple<Remaining, N, [Tail, ...Taken]>
    : [T, Taken];

/**
 * Splits a given array at a given index.
 *
 * @param data - The array to split.
 * @param index - The index to split at.
 * @signature
 *    splitAt(data, index)
 * @example
 *    splitAt([1, 2, 3], 1) // => [[1], [2, 3]]
 *    splitAt([1, 2, 3, 4, 5], -1) // => [[1, 2, 3, 4], [5]]
 * @dataFirst
 * @category Array
 */
export function splitAt<T extends TupleInferringArray, I extends number>(
  data: T,
  index: I,
): SplitAt<T, I>;

/**
 * Splits a given array at a given index.
 *
 * @param index - The index to split at.
 * @signature
 *    splitAt(index)(data)
 * @example
 *    splitAt(1)([1, 2, 3]) // => [[1], [2, 3]]
 *    splitAt(-1)([1, 2, 3, 4, 5]) // => [[1, 2, 3, 4], [5]]
 * @dataLast
 * @category Array
 */
export function splitAt<I extends number>(
  index: I,
): <T extends TupleInferringArray>(data: T) => SplitAt<T, I>;

// TODO [>2]: Consider removing this function. It's the pair of `take` and `drop` (`dropLast` and `takeLast` for a negative index) with no runtime benefit over calling them; in a `pipe` that pair needs `as const` to stay a tuple. Removing it also means pointing the Ramda `splitAt` mapping page at the pair.
export function splitAt(
  dataOrIndex: readonly unknown[] | number,
  index?: number,
): unknown {
  return purry2(splitAtImplementation, arguments.length, dataOrIndex, index);
}

function splitAtImplementation<T>(
  data: readonly T[],
  index: number,
): [T[], T[]] {
  const effectiveIndex = Math.max(
    Math.min(index < 0 ? data.length + index : index, data.length),
    0,
  );
  return [data.slice(0, effectiveIndex), data.slice(effectiveIndex)];
}
