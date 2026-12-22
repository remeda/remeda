import { purry1 } from "./internal/purryByArity";
import type { First } from "./internal/types/First";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

type Only<T extends readonly unknown[]> =
  | (T extends
      | readonly []
      | readonly [unknown, unknown, ...unknown[]]
      | readonly [unknown, ...unknown[], unknown]
      | readonly [...unknown[], unknown, unknown]
      ? // Empty tuples and arrays with at least 2 required items always fail
        // the "only" check.
        never
      : T extends readonly [infer Head, ...unknown[]]
        ? Head
        : T extends Required<T>
          ? // The input doesn't have a prefix (required or optional) so the
            // only item will come from the rest item or the suffix.
            ItemOf<T>
          : // If the input has an optional item, that would be the only item.
            First<T>)
  // Only tuples with exactly 1 item always succeed the "only" check.
  | (T extends readonly [unknown] ? never : undefined);

/**
 * Returns the first and only element of `data`, or undefined otherwise.
 *
 * @param data - The target array.
 * @signature
 *    only(data)
 * @example
 *    only([]) // => undefined
 *    only([1]) // => 1
 *    only([1, 2]) // => undefined
 * @dataFirst
 * @category Array
 */
export function only<T extends TupleInferringArray>(data: T): Only<T>;

/**
 * Returns the first and only element of `data`, or undefined otherwise.
 *
 * @signature
 *    only()(data)
 * @example
 *    pipe([], only()); // => undefined
 *    pipe([1], only()); // => 1
 *    pipe([1, 2], only()); // => undefined
 * @dataLast
 * @category Array
 */
export function only<T extends TupleInferringArray>(): (data: T) => Only<T>;

export function only(data?: readonly unknown[]): unknown {
  return purry1(onlyImplementation, arguments.length, data);
}

const onlyImplementation = <T>(data: readonly T[]): T | undefined =>
  data.length === 1 ? data[0] : undefined;
