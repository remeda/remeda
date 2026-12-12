import { purry1 } from "./internal/purryByArity";
import type { First } from "./internal/types/First";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

type Only<T extends readonly unknown[]> = T extends
  | readonly [...unknown[], unknown, unknown]
  | readonly []
  | readonly [unknown, ...unknown[], unknown]
  | readonly [unknown, unknown, ...unknown[]]
  ? undefined
  : T extends readonly [unknown]
    ? ItemOf<T>
    : T extends Required<T>
      ? ItemOf<T> | undefined
      : // An optional item is only present when all the items before it are,
        // so the only item is always the first one.
        First<T> | undefined;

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
