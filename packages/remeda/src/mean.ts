import { purry1 } from "./internal/purryByArity";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";

type Mean<T extends readonly unknown[]> =
  | (T extends readonly [] ? never : number)
  | (T extends readonly [unknown, ...unknown[]] ? never : undefined);

/**
 * Returns the mean of the elements of an array.
 *
 * Only `number` arrays are supported, as `bigint` is unable to represent fractional values.
 *
 * IMPORTANT: The result for empty arrays would be `undefined`, regardless of
 * the type of the array. This approach improves type-checking and ensures that
 * cases where `NaN` might occur are handled properly. To avoid adding this to
 * the return type for cases where the array is known to be non-empty you can use
 * `hasAtLeast` or `isEmpty` to guard against this case.
 *
 * @param data - The array of numbers.
 * @signature
 *   mean(data);
 * @example
 *   mean([1, 2, 3]); // => 2
 *   mean([]); // => undefined
 * @dataFirst
 * @category Number
 */
export function mean<T extends TupleInferringArrayOf<number, T>>(
  data: T,
): Mean<T>;

/**
 * Returns the mean of the elements of an array.
 *
 * Only `number` arrays are supported, as `bigint` is unable to represent fractional values.
 *
 * IMPORTANT: The result for empty arrays would be `undefined`, regardless of
 * the type of the array. This approach improves type-checking and ensures that
 * cases where `NaN` might occur are handled properly. To avoid adding this to
 * the return type for cases where the array is known to be non-empty you can use
 * `hasAtLeast` or `isEmpty` to guard against this case.
 *
 * @signature
 *   mean()(data);
 * @example
 *   pipe([1, 2, 3], mean()); // => 2
 *   pipe([], mean()); // => undefined
 * @dataLast
 * @category Number
 */
export function mean(): <T extends TupleInferringArrayOf<number, T>>(
  data: T,
) => Mean<T>;

export function mean(data?: readonly number[]): unknown {
  return purry1(meanImplementation, arguments.length, data);
}

const meanImplementation = <T extends readonly number[]>(
  data: T,
): T[number] | undefined => {
  if (data.length === 0) {
    return;
  }

  let total = 0;
  for (const value of data) {
    total += value;
  }

  return total / data.length;
};
