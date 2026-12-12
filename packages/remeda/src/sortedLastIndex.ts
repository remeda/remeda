import { binarySearchCutoffIndex } from "./internal/binarySearchCutoffIndex";
import { purry2 } from "./internal/purryByArity";
import type { ItemOf } from "./internal/types/ItemOf";

/**
 * Find the insertion position (index) of an item in an array with items sorted
 * in ascending order; so that `splice(sortedIndex, 0, item)` would result in
 * maintaining the array's sort-ness. The array can contain duplicates.
 * If the item already exists in the array the index would be of the *last*
 * occurrence of the item.
 *
 * Runs in O(logN) time.
 *
 * @param data - The (ascending) sorted array.
 * @param item - The item to insert.
 * @returns Insertion index (In the range 0..data.length).
 * @signature
 *    sortedLastIndex(data, item)
 * @example
 *    sortedLastIndex(['a','a','b','c','c'], 'c') // => 5
 * @dataFirst
 * @category Array
 * @see sortedIndex, sortedIndexBy, sortedIndexWith, sortedLastIndexBy
 */
export function sortedLastIndex<T extends readonly unknown[]>(
  // We first try to infer T from the data alone, to support unions of arrays.
  data: T,
  item: ItemOf<T>,
): number;

export function sortedLastIndex<T>(
  // Otherwise we allow T to be inferred from both the data and the item, for
  // items that aren't assignable to the data's items.
  data: readonly T[],
  item: T,
): number;

/**
 * Find the insertion position (index) of an item in an array with items sorted
 * in ascending order; so that `splice(sortedIndex, 0, item)` would result in
 * maintaining the array's sort-ness. The array can contain duplicates.
 * If the item already exists in the array the index would be of the *last*
 * occurrence of the item.
 *
 * Runs in O(logN) time.
 *
 * @param item - The item to insert.
 * @returns Insertion index (In the range 0..data.length).
 * @signature
 *    sortedLastIndex(item)(data)
 * @example
 *    pipe(['a','a','b','c','c'], sortedLastIndex('c')) // => 5
 * @dataLast
 * @category Array
 * @see sortedIndex, sortedIndexBy, sortedIndexWith, sortedLastIndexBy
 */
export function sortedLastIndex<T extends readonly unknown[] = never>(
  // We first try to infer T through the callback to allow the type to be pulled
  // from the call site it is used in (like `pipe`).
  item: ItemOf<T>,
): (data: T) => number;

export function sortedLastIndex<T>(
  // Otherwise we allow T to be inferred directly from the operand.
  item: T,
): (data: readonly NoInfer<T>[]) => number;

export function sortedLastIndex(dataOrItem: unknown, item?: unknown): unknown {
  return purry2(
    sortedLastIndexImplementation,
    arguments.length,
    dataOrItem,
    item,
  );
}

const sortedLastIndexImplementation = <T>(
  data: readonly T[],
  item: T,
): number =>
  binarySearchCutoffIndex(
    data,
    // The only difference between the regular implementation and the "last"
    // variation is that we consider the pivot with equality too, so that we
    // skip all equal values in addition to the lower ones.
    (pivot) => pivot <= item,
  );
