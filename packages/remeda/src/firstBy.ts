import { purryOrderRules, type OrderRules } from "./internal/purryOrderRules";
import type { CompareFunction } from "./internal/types/CompareFunction";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

const WAITING_FOR_FIRST_ITEM_SENTINEL = Symbol("firstBy/waitingForFirstItem");

type FirstBy<T extends readonly unknown[]> =
  | ItemOf<T>
  | (T extends readonly [unknown, ...(readonly unknown[])]
      ? never
      : T extends readonly [...(readonly unknown[]), unknown]
        ? never
        : undefined);

/**
 * Find the first element in the array that adheres to the order rules provided. This is a superset of what a typical `maxBy` or `minBy` function would do as it allows defining "tie-breaker" rules when values are equal, and allows comparing items using any logic. This function is equivalent to calling `first(sortBy(...))` but runs at *O(n)* instead of *O(nlogn)*.
 *
 * Use `nthBy` if you need an element other that the first, or `takeFirstBy` if you more than just the first element.
 *
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns The first element by the order criteria, or `undefined` if the array
 * is empty. (The function provides strong typing if the input type assures the
 * array isn't empty).
 * @signature
 *   firstBy(...rules)(data);
 * @example
 *   const max = pipe([1,2,3], firstBy([identity(), "desc"])); // => 3;
 *   const min = pipe([1,2,3], firstBy(identity())); // => 1;
 *
 *   const data = [{ a: "a" }, { a: "aa" }, { a: "aaa" }] as const;
 *   const maxBy = pipe(data, firstBy([(item) => item.a.length, "desc"])); // => { a: "aaa" };
 *   const minBy = pipe(data, firstBy((item) => item.a.length)); // => { a: "a" };
 *
 *   const data = [{type: "cat", size: 1}, {type: "cat", size: 2}, {type: "dog", size: 3}] as const;
 *   const multi = pipe(data, firstBy(prop('type'), [prop('size'), 'desc'])); // => {type: "cat", size: 2}
 * @dataLast
 * @category Array
 */
export function firstBy<T extends TupleInferringArray>(
  ...rules: OrderRules<ItemOf<T>>
): (data: T) => FirstBy<T>;

/**
 * Find the first element in the array that adheres to the order rules provided. This is a superset of what a typical `maxBy` or `minBy` function would do as it allows defining "tie-breaker" rules when values are equal, and allows comparing items using any logic. This function is equivalent to calling `first(sortBy(...))` but runs at *O(n)* instead of *O(nlogn)*.
 *
 * Use `nthBy` if you need an element other that the first, or `takeFirstBy` if you more than just the first element.
 *
 * @param data - An array of items.
 * @param rules - A variadic array of order rules defining the sorting criteria. Each order rule is a projection function that extracts a comparable value from the data. Sorting is based on these extracted values using the native `<` and `>` operators. Earlier rules take precedence over later ones. Use the syntax `[projection, "desc"]` for descending order.
 * @returns The first element by the order criteria, or `undefined` if the array
 * is empty. (The function provides strong typing if the input type assures the
 * array isn't empty).
 * @signature
 *   firstBy(data, ...rules);
 * @example
 *   const max = firstBy([1,2,3], [identity(), "desc"]); // => 3;
 *   const min = firstBy([1,2,3], identity()); // => 1;
 *
 *   const data = [{ a: "a" }, { a: "aa" }, { a: "aaa" }] as const;
 *   const maxBy = firstBy(data, [(item) => item.a.length, "desc"]); // => { a: "aaa" };
 *   const minBy = firstBy(data, (item) => item.a.length); // => { a: "a" };
 *
 *   const data = [{type: "cat", size: 1}, {type: "cat", size: 2}, {type: "dog", size: 3}] as const;
 *   const multi = firstBy(data, prop('type'), [prop('size'), 'desc']); // => {type: "cat", size: 2}
 * @dataFirst
 * @category Array
 */
export function firstBy<T extends TupleInferringArray>(
  data: T,
  ...rules: OrderRules<ItemOf<T>>
): FirstBy<T>;

export function firstBy(...args: readonly unknown[]): unknown {
  return purryOrderRules(firstByImplementation, args);
}

function firstByImplementation<T>(
  data: readonly T[],
  compareFn: CompareFunction<T>,
): T | undefined {
  let currentFirst: T | typeof WAITING_FOR_FIRST_ITEM_SENTINEL =
    WAITING_FOR_FIRST_ITEM_SENTINEL;

  for (const item of data) {
    if (
      currentFirst === WAITING_FOR_FIRST_ITEM_SENTINEL ||
      compareFn(item, currentFirst) < 0
    ) {
      currentFirst = item;
    }
  }

  return currentFirst === WAITING_FOR_FIRST_ITEM_SENTINEL
    ? undefined
    : currentFirst;
}
