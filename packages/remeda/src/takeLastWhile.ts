import type { ArrayCallback } from "./internal/types/Callback";
import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { NarrowedSuffixes } from "./internal/types/NarrowedSuffixes";
import type { Suffixes } from "./internal/types/Suffixes";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { WritableTuple } from "./internal/types/WritableTuple";

type TakenLastWhile<
  T extends readonly unknown[],
  IsItemIncluded extends boolean,
> = boolean extends IsItemIncluded
  ? Suffixes<T>
  : // A predicate that's always true takes the whole array, and one that's
    // always false takes nothing.
    IsItemIncluded extends true
    ? WritableTuple<T>
    : [];

/**
 * Returns elements from the end of the array until the predicate returns false.
 * The returned elements will be in the same order as in the original array.
 *
 * @param data - The array.
 * @param predicate - A function to execute for each element in the array,
 * starting from the end. It should return `true` to keep taking elements, and
 * `false` to stop. A type-predicate can also be used to narrow the result.
 * @signature
 *    takeLastWhile(data, predicate)
 * @example
 *    takeLastWhile([1, 2, 10, 3, 4, 5], x => x < 10) // => [3, 4, 5]
 * @dataFirst
 * @category Array
 */
export function takeLastWhile<T extends TupleInferringArray, Condition>(
  data: T,
  predicate: (item: T[number], index: number, data: T) => item is Condition,
): NarrowedSuffixes<T, Condition>;

export function takeLastWhile<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  data: T,
  predicate: (item: T[number], index: number, data: T) => IsItemIncluded,
): TakenLastWhile<T, IsItemIncluded>;

/**
 * Returns elements from the end of the array until the predicate returns false.
 * The returned elements will be in the same order as in the original array.
 *
 * @param predicate - A function to execute for each element in the array,
 * starting from the end. It should return `true` to keep taking elements, and
 * `false` to stop. A type-predicate can also be used to narrow the result.
 * @signature
 *    takeLastWhile(predicate)(data)
 * @example
 *    pipe([1, 2, 10, 3, 4, 5], takeLastWhile(x => x < 10))  // => [3, 4, 5]
 * @dataLast
 * @category Array
 */
export function takeLastWhile<T extends TupleInferringArray, Condition>(
  predicate: (item: T[number], index: number, data: T) => item is Condition,
): (data: T) => NarrowedSuffixes<T, Condition>;

export function takeLastWhile<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  predicate: (item: T[number], index: number, data: T) => IsItemIncluded,
): (data: T) => TakenLastWhile<T, IsItemIncluded>;

export function takeLastWhile(
  dataOrPredicate:
    readonly unknown[] | ArrayCallback<readonly unknown[], boolean>,
  predicate?: ArrayCallback<readonly unknown[], boolean>,
): unknown {
  return typeof dataOrPredicate === "function"
    ? dataLast(dataOrPredicate)
    : takeLastWhileImplementation(
        dataOrPredicate,
        // @ts-expect-error [ts2345] -- `typeof` narrows only the first parameter; the data-first overloads guarantee the rest.
        predicate,
      );
}

const dataLast: DataLastBuilder<typeof takeLastWhileImplementation> =
  (predicate) => (data) =>
    takeLastWhileImplementation(data, predicate);

function takeLastWhileImplementation<T extends readonly unknown[]>(
  data: T,
  predicate: (item: T[number], index: number, data: T) => boolean,
): T[number][] {
  for (let i = data.length - 1; i >= 0; i--) {
    if (!predicate(data[i], i, data)) {
      return data.slice(i + 1);
    }
  }
  return data.concat();
}
