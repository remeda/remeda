import type { IsInteger, IsNegative } from "type-fest";
import { purry2 } from "./internal/purryByArity";
import type { Drop } from "./internal/types/Drop";
import type { DropLast } from "./internal/types/DropLast";
import type { PackedPrefixes } from "./internal/types/PackedPrefixes";
import type { Suffixes } from "./internal/types/Suffixes";
import type { Take } from "./internal/types/Take";
import type { TakeLast } from "./internal/types/TakeLast";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

type SplitAt<T extends readonly unknown[], Index extends number> =
  // We distribute the array type to support unions of arrays/tuples, and the
  // index to support unions of indices.
  T extends unknown
    ? Index extends unknown
      ? IsInteger<Index> extends true
        ? IsNegative<Index> extends true
          ? // A negative index counts from the end of the array.
            `${Index}` extends `-${infer Count extends number}`
            ? [DropLast<T, Count>, TakeLast<T, Count>]
            : never
          : [Take<T, Index>, Drop<T, Index>]
        : // Without an integer literal index the split can be at any position.
          [PackedPrefixes<T>, Suffixes<T>]
      : never
    : never;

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
