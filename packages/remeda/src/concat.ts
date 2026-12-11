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
  T extends TupleInferringArray,
  Other extends TupleInferringArray,
>(data: T, other: Other): Concatenated<T, Other>;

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
export function concat<
  Other extends TupleInferringArray,
  // Nothing infers this type parameter, so it's known as soon as the call is
  // resolved. `T2` isn't when `other` is typed by a type parameter of the
  // caller, and the returned function would then never become one.
  Deferral = unknown,
>(
  other: Other,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => Concatenated<T, Other>,
  Deferral
>;

export function concat(
  dataOrOther: readonly unknown[],
  other?: readonly unknown[],
): unknown {
  return purry2(concatImplementation, arguments.length, dataOrOther, other);
}

const concatImplementation = <
  T extends readonly unknown[],
  Other extends readonly unknown[],
>(
  arr1: T,
  arr2: Other,
): [...T, ...Other] => [...arr1, ...arr2];
