import { SKIP_ITEM } from "./internal/lazyControl";
import {
  lastLazyValue,
  LAZY_EMPTY_EVALUATOR,
  makeStoppable,
  type StoppableLazyEvaluator,
} from "./internal/makeStoppable";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { ItemOf } from "./internal/types/ItemOf";

type Intersected<
  T extends readonly unknown[],
  Other extends readonly unknown[],
> =
  // We distribute the array type so that each array in a union of arrays keeps
  // its own items.
  T extends unknown ? (ItemOf<T> & ItemOf<Other>)[] : never;

/**
 * Returns a list of elements that exist in both array. The output maintains the
 * same order as the input. The inputs are treated as multi-sets/bags (multiple
 * copies of items are treated as unique items).
 *
 * @param data - The input items.
 * @param other - The items to compare against.
 * @signature
 *    intersection(data, other)
 * @example
 *    intersection([1, 2, 3], [2, 3, 5]); // => [2, 3]
 *    intersection([1, 1, 2, 2], [1]); // => [1]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function intersection<
  T extends readonly unknown[],
  Other extends readonly unknown[],
>(data: T, other: Other): Intersected<T, Other>;

/**
 * Returns a list of elements that exist in both array. The output maintains the
 * same order as the input. The inputs are treated as multi-sets/bags (multiple
 * copies of items are treated as unique items).
 *
 * @param other - The items to compare against.
 * @signature
 *    intersection(other)(data)
 * @example
 *    pipe([1, 2, 3], intersection([2, 3, 5])); // => [2, 3]
 *    pipe([1, 1, 2, 2], intersection([1])); // => [1]
 * @dataLast
 * @lazy
 * @category Array
 */
export function intersection<
  Other extends readonly unknown[],
  Deferral = unknown,
>(
  other: Other,
): DeferredFunction<
  <T extends readonly unknown[]>(data: T) => Intersected<T, Other>,
  Deferral
>;

export function intersection(
  dataOrOther: readonly unknown[],
  other?: readonly unknown[],
): unknown {
  return purryWithLazy2(
    intersectionImplementation,
    lazyImplementation,
    arguments.length,
    dataOrOther,
    other,
  );
}

function intersectionImplementation<T, Other>(
  data: readonly T[],
  other: readonly Other[],
): (T & Other)[] {
  // Each copy in `other` matches a single occurrence in `data`, so the map
  // counts the copies that are still unmatched. A value leaves the map once
  // all its copies are matched, so an empty map ends the search early.
  const remaining = new Map<T | Other, number>();
  for (const value of other) {
    remaining.set(value, (remaining.get(value) ?? 0) + 1);
  }

  const result: (T & Other)[] = [];
  for (const value of data) {
    if (remaining.size === 0) {
      return result;
    }

    const copies = remaining.get(value);
    if (copies === undefined) {
      continue;
    }

    result.push(
      // @ts-expect-error [ts2345] -- `value` is `T & Other` here semantically, but TypeScript can't infer it via this implementation.
      value,
    );

    if (copies === 1) {
      remaining.delete(value);
    } else {
      remaining.set(value, copies - 1);
    }
  }

  return result;
}

const lazyImplementation = makeStoppable(
  <T, Other>(other: readonly Other[]): StoppableLazyEvaluator<T, T & Other> => {
    if (other.length === 0) {
      return LAZY_EMPTY_EVALUATOR;
    }

    // We need to build a more efficient data structure that would allow us
    // to keep track of the number of times we've seen a value in the other
    // array.
    const remaining = new Map<T | Other, number>();
    for (const value of other) {
      remaining.set(value, (remaining.get(value) ?? 0) + 1);
    }

    return (value, _index, _data, slot) => {
      const copies = remaining.get(value);

      if (copies === undefined) {
        // The item is either not part of the other array or all its copies
        // were already matched (they leave the map below), so we skip it.
        return SKIP_ITEM;
      }

      // The item is equal to an item in the other array and there are still
      // copies of it to "account" for so we return this one and remove it
      // from our ongoing tally.
      if (copies === 1) {
        remaining.delete(value);
      } else {
        remaining.set(value, copies - 1);
      }

      // @ts-expect-error [ts2333] -- TypeScript can't infer through the implementation that `value` is `T & Other`.
      const result: T & Other = value;
      return remaining.size === 0
        ? // We can stop the iteration if the remaining map is empty.
          lastLazyValue(result, slot)
        : result;
    };
  },
);
