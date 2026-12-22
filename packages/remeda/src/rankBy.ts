import {
  purryOrderRulesWithArgument,
  type OrderRules,
} from "./internal/purryOrderRules";
import type { CompareFunction } from "./internal/types/CompareFunction";
import type { ItemOf } from "./internal/types/ItemOf";

/**
 * Calculates the rank of an item in an array based on `rules`. The rank is the position where the item would appear in the sorted array. This function provides an efficient way to determine the rank in *O(n)* time, compared to *O(nlogn)* for the equivalent `sortedIndex(sortBy(data, ...rules), item)`.
 *
 * @param data - The input array.
 * @param item - The item whose rank is to be determined.
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns The rank of the item in the sorted array in the range [0..data.length].
 * @signature
 *   rankBy(data, item, ...rules)
 * @example
 *   const DATA = [{ a: 5 }, { a: 1 }, { a: 3 }] as const;
 *   rankBy(DATA, { a: 0 }, prop('a')) // => 0
 *   rankBy(DATA, { a: 1 }, prop('a')) // => 0
 *   rankBy(DATA, { a: 2 }, prop('a')) // => 1
 *   rankBy(DATA, { a: 3 }, prop('a')) // => 1
 * @dataFirst
 * @category Array
 */
export function rankBy<T extends readonly unknown[]>(
  // We first try to infer T from the data alone, to support unions of arrays.
  data: T,
  item: ItemOf<T>,
  ...rules: OrderRules<ItemOf<T>>
): number;

export function rankBy<T>(
  // Otherwise we allow T to be inferred from both the data and the item, for
  // items that aren't assignable to the data's items.
  data: readonly T[],
  item: T,
  ...rules: OrderRules<T>
): number;

/**
 * Calculates the rank of an item in an array based on `rules`. The rank is the position where the item would appear in the sorted array. This function provides an efficient way to determine the rank in *O(n)* time, compared to *O(nlogn)* for the equivalent `sortedIndex(sortBy(data, ...rules), item)`.
 *
 * @param item - The item whose rank is to be determined.
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns The rank of the item in the sorted array in the range [0..data.length].
 * @signature
 *   rankBy(item, ...rules)(data)
 * @example
 *   const DATA = [{ a: 5 }, { a: 1 }, { a: 3 }] as const;
 *   pipe(DATA, rankBy({ a: 0 }, prop('a'))) // => 0
 *   pipe(DATA, rankBy({ a: 1 }, prop('a'))) // => 0
 *   pipe(DATA, rankBy({ a: 2 }, prop('a'))) // => 1
 *   pipe(DATA, rankBy({ a: 3 }, prop('a'))) // => 1
 * @dataLast
 * @category Array
 */
export function rankBy<T extends readonly unknown[] = never>(
  // We first try to infer T through the callback to allow the type to be pulled
  // from the call site it is used in (like `pipe`).
  item: ItemOf<T>,
  ...rules: OrderRules<ItemOf<T>>
): (data: T) => number;

export function rankBy<T>(
  // Otherwise we allow T to be inferred directly from the operand.
  item: T,
  ...rules: OrderRules<NoInfer<T>>
): (data: readonly NoInfer<T>[]) => number;

export function rankBy(...args: readonly unknown[]): unknown {
  return purryOrderRulesWithArgument(rankByImplementation, args);
}

function rankByImplementation<T>(
  data: readonly T[],
  compareFn: CompareFunction<T>,
  targetItem: T,
): number {
  let rank = 0;
  for (const item of data) {
    if (compareFn(targetItem, item) > 0) {
      // The rank of the item is equivalent to the number of items that would
      // come before it if the array was sorted. We assume that the
      rank += 1;
    }
  }
  return rank;
}
