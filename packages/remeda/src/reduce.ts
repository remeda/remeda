import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { ItemOf } from "./internal/types/ItemOf";

type Reducer<T extends readonly unknown[] = readonly unknown[], U = unknown> = (
  previousValue: U,
  currentValue: ItemOf<T>,
  currentIndex: number,
  data: T,
) => U;

/**
 * Executes a user-supplied "reducer" callback function on each element of the
 * array, in order, passing in the return value from the calculation on the
 * preceding element. The final result of running the reducer across all
 * elements of the array is a single value. Equivalent to
 * `Array.prototype.reduce`.
 *
 * @param data - The items to reduce.
 * @param callbackfn - A function to execute for each element in the array. Its
 * return value becomes the value of the accumulator parameter on the next
 * invocation of callbackFn. For the last invocation, the return value becomes
 * the return value of reduce().
 * @param initialValue - A value to which accumulator is initialized the first
 * time the callback is called. CallbackFn starts executing with the first value
 * in the array as currentValue.
 * @returns The value that results from running the "reducer" callback function
 * to completion over the entire array.
 * @signature
 *    reduce(data, callbackfn, initialValue)
 * @example
 *    reduce([1, 2, 3, 4, 5], (acc, x) => acc + x, 100) // => 115
 * @dataFirst
 * @category Array
 */
export function reduce<T extends readonly unknown[], U>(
  data: T,
  callbackfn: Reducer<T, U>,
  initialValue: U,
): U;

/**
 * Executes a user-supplied "reducer" callback function on each element of the
 * array, in order, passing in the return value from the calculation on the
 * preceding element. The final result of running the reducer across all
 * elements of the array is a single value. Equivalent to
 * `Array.prototype.reduce`.
 *
 * @param callbackfn - A function to execute for each element in the array. Its
 * return value becomes the value of the accumulator parameter on the next
 * invocation of callbackFn. For the last invocation, the return value becomes
 * the return value of reduce().
 * @param initialValue - A value to which accumulator is initialized the first
 * time the callback is called. CallbackFn starts executing with the first value
 * in the array as currentValue.
 * @returns The value that results from running the "reducer" callback function
 * to completion over the entire array.
 * @signature
 *    reduce(callbackfn, initialValue)(data)
 * @example
 *    pipe([1, 2, 3, 4, 5], reduce((acc, x) => acc + x, 100)) // => 115
 * @dataLast
 * @category Array
 */
export function reduce<T extends readonly unknown[], U>(
  callbackfn: Reducer<T, U>,
  initialValue: U,
): (data: T) => U;

export function reduce(
  dataOrCallbackfn: readonly unknown[] | Reducer,
  callbackfnOrInitialValue: unknown,
  initialValue?: unknown,
): unknown {
  return typeof dataOrCallbackfn === "function"
    ? dataLast(dataOrCallbackfn, callbackfnOrInitialValue)
    : reduceImplementation(
        dataOrCallbackfn,
        // @ts-expect-error [ts2345] -- `typeof` narrows only the first parameter; the data-first overloads guarantee the rest.
        callbackfnOrInitialValue,
        initialValue,
      );
}

const dataLast: DataLastBuilder<typeof reduceImplementation> =
  (callbackfn, initialValue) => (data) =>
    reduceImplementation(data, callbackfn, initialValue);

const reduceImplementation = <T, U>(
  data: readonly T[],
  callbackfn: (
    previousValue: U,
    currentValue: T,
    currentIndex: number,
    data: readonly T[],
  ) => U,
  initialValue: U,
): U =>
  // eslint-disable-next-line unicorn/no-array-reduce -- Our function wraps the built-in reduce.
  data.reduce(callbackfn, initialValue);
