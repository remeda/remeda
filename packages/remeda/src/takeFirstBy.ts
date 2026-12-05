import { heapify, heapMaybeInsert } from "./internal/heap";
import {
  purryOrderRulesWithArgument,
  type OrderRules,
} from "./internal/purryOrderRules";
import type { ArrayOfItems } from "./internal/types/ArrayOfItems";
import type { CompareFunction } from "./internal/types/CompareFunction";
import type { ItemOf } from "./internal/types/ItemOf";

/**
 * Take the first `n` items from `data` based on the provided ordering criteria. This allows you to avoid sorting the array before taking the items. The complexity of this function is *O(Nlogn)* where `N` is the length of the array.
 *
 * For the opposite operation (to drop `n` elements) see `dropFirstBy`.
 *
 * @param data - The input array.
 * @param n - The number of items to take. If `n` is non-positive no items would be returned, if `n` is bigger then data.length a *clone* of `data` would be returned.
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns A subset of the input array.
 * @signature
 *   takeFirstBy(data, n, ...rules);
 * @example
 *   takeFirstBy(['aa', 'aaaa', 'a', 'aaa'], 2, x => x.length); // => ['aa', 'a']
 * @dataFirst
 * @category Array
 */
export function takeFirstBy<T extends readonly unknown[]>(
  data: T,
  n: number,
  ...rules: OrderRules<ItemOf<T>>
): ArrayOfItems<T>;

/**
 * Take the first `n` items from `data` based on the provided ordering criteria. This allows you to avoid sorting the array before taking the items. The complexity of this function is *O(Nlogn)* where `N` is the length of the array.
 *
 * For the opposite operation (to drop `n` elements) see `dropFirstBy`.
 *
 * @param n - The number of items to take. If `n` is non-positive no items would be returned, if `n` is bigger then data.length a *clone* of `data` would be returned.
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns A subset of the input array.
 * @signature
 *   takeFirstBy(n, ...rules)(data);
 * @example
 *   pipe(['aa', 'aaaa', 'a', 'aaa'], takeFirstBy(2, x => x.length)); // => ['aa', 'a']
 * @dataLast
 * @category Array
 */
export function takeFirstBy<T extends readonly unknown[]>(
  n: number,
  ...rules: OrderRules<ItemOf<T>>
): (data: T) => ArrayOfItems<T>;

export function takeFirstBy(...args: readonly unknown[]): unknown {
  return purryOrderRulesWithArgument(takeFirstByImplementation, args);
}

function takeFirstByImplementation<T>(
  data: readonly T[],
  compareFn: CompareFunction<T>,
  n: number,
): T[] {
  if (n <= 0) {
    return [];
  }

  if (n >= data.length) {
    return data.concat();
  }

  const heap = data.slice(0, n);
  heapify(heap, compareFn);

  for (let index = heap.length; index < data.length; index += 1) {
    heapMaybeInsert(heap, compareFn, data[index]!);
  }

  return heap;
}
