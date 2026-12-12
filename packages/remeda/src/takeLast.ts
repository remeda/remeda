import { purry2 } from "./internal/purryByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { TakeLast } from "./internal/types/TakeLast";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

/**
 * Takes the last `n` elements from `data`.
 *
 * Related operations:
 * - `dropLast` - to skip past the last `n` instead.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `take` - same, but from the start of the array.
 *
 * @param data - The target array.
 * @param n - The number of elements to take.
 * @signature
 *    takeLast(data, n)
 * @example
 *    takeLast([1, 2, 3, 4, 5], 2) // => [4, 5]
 * @dataFirst
 * @category Array
 */
export function takeLast<T extends TupleInferringArray, N extends number>(
  data: T,
  n: N,
): TakeLast<T, N>;

/**
 * Take the last `n` elements from `data`.
 *
 * Related operations:
 * - `dropLast` - to skip past the last `n` instead.
 * - `splice` - to remove or insert at an arbitrary index.
 * - `take` - same, but from the start of the array.
 *
 * @param n - The number of elements to take.
 * @signature
 *    takeLast(n)(data)
 * @example
 *    takeLast(2)([1, 2, 3, 4, 5]) // => [4, 5]
 * @dataLast
 * @category Array
 */
export function takeLast<N extends number, Deferral = unknown>(
  n: N,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => TakeLast<T, N>,
  Deferral
>;

export function takeLast(
  dataOrN: readonly unknown[] | number,
  n?: number,
): unknown {
  return purry2(takeLastImplementation, arguments.length, dataOrN, n);
}

const takeLastImplementation = <T extends readonly unknown[]>(
  data: T,
  n: number,
): T[number][] => (n > 0 ? data.slice(Math.max(0, data.length - n)) : []);
