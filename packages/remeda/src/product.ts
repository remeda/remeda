import { purry1 } from "./internal/purryByArity";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";

type Product<T extends readonly unknown[]> =
  // Empty arrays would always result in a product of (a non-bigint) 1
  T extends readonly []
    ? 1
    : // Non-empty bigint arrays will always result in a bigint product.
      T extends readonly [bigint, ...(readonly unknown[])]
      ? bigint
      : // But an empty bigint array would result in a non-bigint 1.
        ItemOf<T> extends bigint
        ? bigint | 1
        : // Non-bigint arrays are always handled correctly.
          number;

/**
 * Compute the product of the numbers in the array, or return 1 for an empty
 * array.
 *
 * Works for both `number` and `bigint` arrays, but not arrays that contain both
 * types.
 *
 * IMPORTANT: The result for empty arrays would be 1 (`number`) regardless of
 * the type of the array; to avoid adding this to the return type for cases
 * where the array is known to be non-empty you can use `hasAtLeast` or
 * `isEmpty` to guard against this case.
 *
 * @param data - The array of numbers.
 * @signature
 *   product(data);
 * @example
 *   product([1, 2, 3]); // => 6
 *   product([1n, 2n, 3n]); // => 6n
 *   product([]); // => 1
 * @dataFirst
 * @category Number
 */
export function product<
  T extends TupleInferringArrayOf<bigint, T> | TupleInferringArrayOf<number, T>,
>(data: T): Product<T>;

/**
 * Compute the product of the numbers in the array, or return 1 for an empty
 * array.
 *
 * Works for both `number` and `bigint` arrays, but not arrays that contain both
 * types.
 *
 * IMPORTANT: The result for empty arrays would be 1 (`number`) regardless of
 * the type of the array; to avoid adding this to the return type for cases
 * where the array is known to be non-empty you can use `hasAtLeast` or
 * `isEmpty` to guard against this case.
 *
 * @signature
 *   product()(data);
 * @example
 *   pipe([1, 2, 3], product()); // => 6
 *   pipe([1n, 2n, 3n], product()); // => 6n
 *   pipe([], product()); // => 1
 * @dataLast
 * @category Number
 */
export function product(): <
  T extends TupleInferringArrayOf<bigint, T> | TupleInferringArrayOf<number, T>,
>(
  data: T,
) => Product<T>;

export function product(data?: readonly bigint[] | readonly number[]): unknown {
  return purry1(productImplementation, arguments.length, data);
}

function productImplementation<T extends readonly bigint[] | readonly number[]>(
  data: T,
): T[number] {
  // eslint-disable-next-line @typescript-eslint/no-magic-numbers -- The rule differentiates 1 and 1n :(
  let out = typeof data[0] === "bigint" ? 1n : 1;
  for (const value of data) {
    // @ts-expect-error [ts2365] -- Typescript can't infer that all elements will be a number of the same type.
    out *= value;
  }
  return out;
}
