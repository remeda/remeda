import {
  lastLazyValue,
  LAZY_EMPTY_EVALUATOR,
  makeStoppable,
  type StoppableLazyEvaluator,
} from "./internal/makeStoppable";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { Take } from "./internal/types/Take";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

/**
 * Returns the first `n` elements of `data`.
 *
 * Related operations:
 * - `drop` - to skip past the first `n` instead.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `takeLast` - same, but from the end of the array.
 *
 * @param data - The array.
 * @param n - The number of elements to take.
 * @signature
 *    take(data, n)
 * @example
 *    take([1, 2, 3, 4, 3, 2, 1], 3) // => [1, 2, 3]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function take<T extends TupleInferringArray, N extends number>(
  data: T,
  n: N,
): Take<T, N>;

/**
 * Returns the first `n` elements of `data`.
 *
 * Related operations:
 * - `drop` - to skip past the first `n` instead.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `takeLast` - same, but from the end of the array.
 *
 * @param n - The number of elements to take.
 * @signature
 *    take(n)(data)
 * @example
 *    pipe([1, 2, 3, 4, 3, 2, 1], take(3)) // => [1, 2, 3]
 * @dataLast
 * @lazy
 * @category Array
 */
export function take<N extends number, Deferral = unknown>(
  n: N,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => Take<T, N>,
  Deferral
>;

export function take(
  dataOrN: readonly unknown[] | number,
  n?: number,
): unknown {
  return purryWithLazy2(
    takeImplementation,
    lazyImplementation,
    arguments.length,
    dataOrN,
    n,
  );
}

const takeImplementation = <T extends readonly unknown[]>(
  data: T,
  n: number,
): T[number][] => (n < 0 ? [] : data.slice(0, n));

const lazyImplementation = makeStoppable(
  <T>(n: number): StoppableLazyEvaluator<T> => {
    if (Number.isNaN(n) || n < 1) {
      return LAZY_EMPTY_EVALUATOR;
    }

    let remaining = n;
    return (value, _index, _data, slot) => {
      remaining -= 1;
      return remaining < 1 ? lastLazyValue(value, slot) : value;
    };
  },
);
