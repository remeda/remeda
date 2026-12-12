import { SKIP_ITEM } from "./internal/lazyControl";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { DropLast } from "./internal/types/DropLast";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

/**
 * Removes last `n` elements from `data`.
 *
 * Related operations:
 * - `drop` - same, but from the start of the array.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `takeLast` - to keep the last `n` instead.
 *
 * @param data - The target array.
 * @param n - The number of elements to drop, rounded up. If `n` is 0 or less (or `NaN`) no elements are dropped and a *clone* of the input is returned.
 * @signature
 *    dropLast(data, n)
 * @example
 *    dropLast([1, 2, 3, 4, 5], 2) // => [1, 2, 3]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function dropLast<T extends TupleInferringArray, N extends number>(
  data: T,
  n: N,
): DropLast<T, N>;

/**
 * Removes last `n` elements from `data`.
 *
 * Related operations:
 * - `drop` - same, but from the start of the array.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `takeLast` - to keep the last `n` instead.
 *
 * @param n - The number of elements to drop, rounded up. If `n` is 0 or less (or `NaN`) no elements are dropped and a *clone* of the input is returned.
 * @signature
 *    dropLast(n)(data)
 * @example
 *    dropLast(2)([1, 2, 3, 4, 5]) // => [1, 2, 3]
 * @dataLast
 * @lazy
 * @category Array
 */
export function dropLast<N extends number, Deferral = unknown>(
  n: N,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => DropLast<T, N>,
  Deferral
>;

export function dropLast(
  dataOrN: readonly unknown[] | number,
  n?: number,
): unknown {
  return purryWithLazy2(
    dropLastImplementation,
    lazyImplementation,
    arguments.length,
    dataOrN,
    n,
  );
}

const dropLastImplementation = <T extends readonly unknown[]>(
  data: T,
  n: number,
): T[number][] =>
  n > 0
    ? data.slice(
        0,
        // Rounded up because we can't drop an item partially!
        -Math.ceil(n),
      )
    : data.concat();

function lazyImplementation<T>(n: number): LazyEvaluator<T> {
  if (Number.isNaN(n) || n <= 0) {
    // Trivially dropping nothing...
    return (item) => item;
  }

  const heldBackCount = Math.ceil(n);
  const heldBack: T[] = [];
  return (item, index) => {
    if (index < heldBackCount) {
      heldBack.push(item);
      return SKIP_ITEM;
    }

    // A ring buffer of the latest items: the current item proves the oldest
    // one isn't among the last `n`, so it's passed on and its slot reused.
    const oldestPosition = index % heldBackCount;
    const oldest = heldBack[oldestPosition]!;
    heldBack[oldestPosition] = item;
    return oldest;
  };
}
