import { purry1 } from "./internal/purryByArity";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";

type Median<T extends readonly unknown[]> =
  | (T extends readonly [] ? never : number)
  | (T extends readonly [unknown, ...unknown[]] ? never : undefined);

/**
 * Returns the median of the elements of an array.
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
 *   median(data);
 * @example
 *   pipe([6, 10, 11], median()); // => 10
 *   median([]); // => undefined
 * @dataFirst
 * @category Number
 */
export function median<T extends TupleInferringArrayOf<number, T>>(
  data: T,
): Median<T>;

/**
 * Returns the median of the elements of an array.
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
 *   median()(data);
 * @example
 *   pipe([6, 10, 11], median()); // => 10
 *   pipe([], median()); // => undefined
 * @dataLast
 * @category Number
 */
export function median(): <T extends TupleInferringArrayOf<number, T>>(
  data: T,
) => Median<T>;

export function median(data?: readonly number[]): unknown {
  return purry1(medianImplementation, arguments.length, data);
}

const numberComparator = (a: number, b: number): number => a - b;

function medianImplementation<T extends readonly number[]>(
  data: T,
): T[number] | undefined {
  if (data.length === 0) {
    return undefined;
  }

  const sortedData = data.concat().sort(numberComparator);

  // For odd length, return the middle element
  if (sortedData.length % 2 !== 0) {
    return sortedData[(sortedData.length - 1) / 2];
  }

  // For even length, return the mean of the two middle elements
  const middleIndex = sortedData.length / 2;

  return (sortedData[middleIndex]! + sortedData[middleIndex - 1]!) / 2;
}
