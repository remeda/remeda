import { purry2 } from "./internal/purryByArity";
import type { Concatenated } from "./internal/types/Concatenated";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

/**
 * Merge two or more arrays. This method does not change the existing arrays,
 * but instead returns a new array, even if the other array is empty.
 *
 * @param data - The first items, these would be at the beginning of the new
 * array.
 * @param other - The remaining items, these would be at the end of the new
 * array.
 * @returns A new array with the items of the first array followed by the items
 * of the second array.
 * @signature
 *    concat(data, other);
 * @example
 *    concat([1, 2, 3], ['a']) // [1, 2, 3, 'a']
 * @dataFirst
 * @category Array
 */
export function concat<
  T1 extends TupleInferringArray,
  T2 extends TupleInferringArray,
>(data: T1, other: T2): Concatenated<T1, T2>;

/**
 * Merge two or more arrays. This method does not change the existing arrays,
 * but instead returns a new array, even if the other array is empty.
 *
 * @param other - The remaining items, these would be at the end of the new
 * array.
 * @returns A new array with the items of the first array followed by the items
 * of the second array.
 * @signature
 *    concat(arr2)(arr1);
 * @example
 *    concat(['a'])([1, 2, 3]) // [1, 2, 3, 'a']
 * @dataLast
 * @category Array
 */
export function concat<T2 extends TupleInferringArray>(
  other: T2,
): DeferredFunction<
  <T1 extends TupleInferringArray>(data: T1) => Concatenated<T1, T2>,
  T2
>;

export function concat(
  dataOrOther: readonly unknown[],
  other?: readonly unknown[],
): unknown {
  return purry2(concatImplementation, arguments.length, dataOrOther, other);
}

const concatImplementation = <
  T1 extends readonly unknown[],
  T2 extends readonly unknown[],
>(
  arr1: T1,
  arr2: T2,
): [...T1, ...T2] => [...arr1, ...arr2];
