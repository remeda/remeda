import { SKIP_ITEM } from "./internal/lazyControl";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { Drop } from "./internal/types/Drop";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

/**
 * Removes first `n` elements from `data`.
 *
 * Related operations:
 * - `dropLast` - same, but from the end of the array.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `take` - to keep the first `n` instead.
 *
 * @param data - The target array.
 * @param n - The number of elements to skip.
 * @signature
 *    drop(data, n)
 * @example
 *    drop([1, 2, 3, 4, 5], 2) // => [3, 4, 5]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function drop<T extends TupleInferringArray, N extends number>(
  data: T,
  n: N,
): Drop<T, N>;

/**
 * Removes first `n` elements from `data`.
 *
 * Related operations:
 * - `dropLast` - same, but from the end of the array.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `take` - to keep the first `n` instead.
 *
 * @param n - The number of elements to skip.
 * @signature
 *    drop(n)(data)
 * @example
 *    drop(2)([1, 2, 3, 4, 5]) // => [3, 4, 5]
 * @dataLast
 * @lazy
 * @category Array
 */
export function drop<N extends number, Deferral = unknown>(
  n: N,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => Drop<T, N>,
  Deferral
>;

export function drop(
  dataOrN: readonly unknown[] | number,
  n?: number,
): unknown {
  return purryWithLazy2(
    dropImplementation,
    lazyImplementation,
    arguments.length,
    dataOrN,
    n,
  );
}

const dropImplementation = <T extends readonly unknown[]>(
  data: T,
  n: number,
): T[number][] => (n < 0 ? data.concat() : data.slice(n));

function lazyImplementation<T>(n: number): LazyEvaluator<T> {
  if (Number.isNaN(n) || n < 1) {
    return (value) => value;
  }

  let left = n;
  return (value) => {
    if (left >= 1) {
      left -= 1;
      return SKIP_ITEM;
    }
    return value;
  };
}
