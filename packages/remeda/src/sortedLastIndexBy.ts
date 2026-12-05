/* eslint-disable @typescript-eslint/no-empty-object-type --
 * The value function can return anything other than `null` and `undefined`,
 * which is exactly what `{}` means.
 */

import { binarySearchCutoffIndex } from "./internal/binarySearchCutoffIndex";
import { purry3 } from "./internal/purryByArity";
import type { ItemOf } from "./internal/types/ItemOf";

type ValueFunction<T extends readonly unknown[] = readonly unknown[]> = (
  item: ItemOf<T>,
  index: number | undefined,
  data: T,
) => {};

/**
 * Find the insertion position (index) of an item in an array with items sorted
 * in ascending order using a value function; so that
 * `splice(sortedIndex, 0, item)` would result in maintaining the arrays sort-
 * ness. The array can contain duplicates.
 * If the item already exists in the array the index would be of the *last*
 * occurrence of the item.
 *
 * Runs in O(logN) time.
 *
 * See also:
 * * `findIndex` - scans a possibly unsorted array in-order (linear search).
 * * `sortedLastIndex` - a simplified version of this function, without a callbackfn.
 * * `sortedIndexBy` - like this function, but returns the first suitable index.
 * * `sortedIndex` - like `sortedLastIndex` but without a callbackfn.
 * * `rankBy` - scans a possibly unsorted array in-order, returning the index based on a sorting criteria.
 *
 * @param data - The (ascending) sorted array.
 * @param item - The item to insert.
 * @param valueFunction - All comparisons would be performed on the result of
 * calling this function on each compared item. Preferably this function should
 * return a `number` or `string`. This function should be the same as the one
 * provided to sortBy to sort the array. The function is called exactly once on
 * each items that is compared against in the array, and once at the beginning
 * on `item`. When called on `item` the `index` argument is `undefined`.
 * @returns Insertion index (In the range 0..data.length).
 * @signature
 *    sortedLastIndexBy(data, item, valueFunction)
 * @example
 *    sortedLastIndexBy([{age:20},{age:22}],{age:21},prop('age')) // => 1
 * @dataFirst
 * @category Array
 */
export function sortedLastIndexBy<T extends readonly unknown[]>(
  // We first try to infer T from the data alone, to support unions of arrays.
  data: T,
  item: ItemOf<T>,
  valueFunction: ValueFunction<T>,
): number;

export function sortedLastIndexBy<T>(
  // Otherwise we allow T to be inferred from both the data and the item, for
  // items that aren't assignable to the data's items.
  data: readonly T[],
  item: T,
  valueFunction: ValueFunction<readonly T[]>,
): number;

/**
 * Find the insertion position (index) of an item in an array with items sorted
 * in ascending order using a value function; so that
 * `splice(sortedIndex, 0, item)` would result in maintaining the arrays sort-
 * ness. The array can contain duplicates.
 * If the item already exists in the array the index would be of the *last*
 * occurrence of the item.
 *
 * Runs in O(logN) time.
 *
 * See also:
 * * `findIndex` - scans a possibly unsorted array in-order (linear search).
 * * `sortedLastIndex` - a simplified version of this function, without a callbackfn.
 * * `sortedIndexBy` - like this function, but returns the first suitable index.
 * * `sortedIndex` - like `sortedLastIndex` but without a callbackfn.
 * * `rankBy` - scans a possibly unsorted array in-order, returning the index based on a sorting criteria.
 *
 * @param item - The item to insert.
 * @param valueFunction - All comparisons would be performed on the result of
 * calling this function on each compared item. Preferably this function should
 * return a `number` or `string`. This function should be the same as the one
 * provided to sortBy to sort the array. The function is called exactly once on
 * each items that is compared against in the array, and once at the beginning
 * on `item`. When called on `item` the `index` argument is `undefined`.
 * @returns Insertion index (In the range 0..data.length).
 * @signature
 *    sortedLastIndexBy(item, valueFunction)(data)
 * @example
 *    pipe([{age:20},{age:22}],sortedLastIndexBy({age:21},prop('age'))) // => 1
 * @dataLast
 * @category Array
 * @see sortedIndex, sortedIndexBy, sortedIndexWith, sortedLastIndex
 */
export function sortedLastIndexBy<T extends readonly unknown[] = never>(
  // We first try to infer T through the callback to allow the type to be pulled
  // from the call site it is used in (like `pipe`).
  item: ItemOf<T>,
  valueFunction: NoInfer<ValueFunction<T>>,
): (data: T) => number;

export function sortedLastIndexBy<T>(
  // Otherwise we allow T to be inferred directly from the operand.
  item: T,
  valueFunction: ValueFunction<readonly NoInfer<T>[]>,
): (data: readonly NoInfer<T>[]) => number;

export function sortedLastIndexBy(
  dataOrItem: unknown,
  itemOrValueFunction?: unknown,
  valueFunction?: ValueFunction,
): unknown {
  return purry3(
    sortedLastIndexByImplementation,
    arguments.length,
    dataOrItem,
    itemOrValueFunction,
    valueFunction,
  );
}

function sortedLastIndexByImplementation<T>(
  data: readonly T[],
  item: T,
  valueFunction: (item: T, index: number | undefined, data: readonly T[]) => {},
): number {
  const value = valueFunction(item, undefined /* index */, data);
  return binarySearchCutoffIndex(
    data,
    // The only difference between the regular implementation and the "last"
    // variation is that we consider the pivot with equality too, so that we
    // skip all equal values in addition to the lower ones.
    (pivot, index) => valueFunction(pivot, index, data) <= value,
  );
}
