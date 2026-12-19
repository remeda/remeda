import { SKIP_ITEM } from "./internal/lazyControl";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import { purryWithLazy3 } from "./internal/purryWithLazyByArity";
import type { ArrayOfItems } from "./internal/types/ArrayOfItems";
import type { IsEqualFunction } from "./internal/types/IsEqualFunction";
import type { ItemOf } from "./internal/types/ItemOf";

/**
 * Returns a list of intersecting values based on a custom
 * comparator function that compares elements of both arrays.
 *
 * @param data - The source data.
 * @param other - The other data.
 * @param isEqual - The custom comparator.
 * @signature
 *    intersectionWith(data, other, isEqual)
 * @example
 *    intersectionWith(
 *      [
 *        { id: 1, name: 'Ryan' },
 *        { id: 3, name: 'Emma' },
 *      ],
 *      [3, 5],
 *      (a, b) => a.id === b,
 *    ) // => [{ id: 3, name: 'Emma' }]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function intersectionWith<
  T extends readonly unknown[],
  Other extends readonly unknown[],
>(
  data: T,
  other: Other,
  isEqual: IsEqualFunction<ItemOf<T>, ItemOf<Other>>,
): ArrayOfItems<T>;

/**
 * Returns a list of intersecting values based on a custom
 * comparator function that compares elements of both arrays.
 *
 * @param other - The other data.
 * @param isEqual - The custom comparator.
 * @signature
 *    intersectionWith(other, isEqual)(data)
 * @example
 *    intersectionWith(
 *      [3, 5],
 *      (a, b) => a.id === b
 *      )([
 *        { id: 1, name: 'Ryan' },
 *        { id: 3, name: 'Emma' },
 *      ]); // => [{ id: 3, name: 'Emma' }]
 * @dataLast
 * @lazy
 * @category Array
 */
export function intersectionWith<
  T extends readonly unknown[],
  Other extends readonly unknown[],
>(
  other: Other,
  /**
   * Type inference doesn't work properly for the comparator's first parameter
   * in data last variant.
   */
  isEqual: IsEqualFunction<ItemOf<T>, ItemOf<Other>>,
): (data: T) => ArrayOfItems<T>;

export function intersectionWith(
  dataOrOther: readonly unknown[],
  otherOrIsEqual?: readonly unknown[] | IsEqualFunction,
  isEqual?: IsEqualFunction,
): unknown {
  return purryWithLazy3(
    intersectionWithImplementation,
    lazyImplementation,
    arguments.length,
    dataOrOther,
    otherOrIsEqual,
    isEqual,
  );
}

function intersectionWithImplementation<T, Other>(
  data: readonly T[],
  other: readonly Other[],
  isEqual: IsEqualFunction<T, Other>,
): T[] {
  const result: T[] = [];
  for (const value of data) {
    if (other.some((otherValue) => isEqual(value, otherValue))) {
      result.push(value);
    }
  }

  return result;
}

const lazyImplementation =
  <T, Other>([other, isEqual]: readonly [
    other: readonly Other[],
    isEqual: IsEqualFunction<T, Other>,
  ]): LazyEvaluator<T> =>
  (value) =>
    other.some((otherValue) => isEqual(value, otherValue)) ? value : SKIP_ITEM;
