import { purry1 } from "./internal/purryByArity";
import type { RestItemsOf } from "./internal/types/RestItemsOf";
import type { TupleParts } from "./internal/types/TupleParts";

type Reverse<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? ReversedWithOptionals<
        Reversed<TupleParts<T>["required"]>,
        TupleParts<T>["optional"],
        [...Reversed<TupleParts<T>["suffix"]>, ...RestItemsOf<T>]
      >
    : never;

// Reversing moves the optional items to the start, where TypeScript can't
// express them, so the output has a member for each number of optional items
// present, each built from the one before it. The items after the optional
// ones are only there when all of them are.
type ReversedWithOptionals<
  Output extends readonly unknown[],
  Optional extends readonly unknown[],
  Trailing extends readonly unknown[],
  Shorter = never,
> = Optional extends readonly [infer Head, ...infer Rest]
  ? ReversedWithOptionals<[Head, ...Output], Rest, Trailing, Shorter | Output>
  : Shorter | [...Trailing, ...Output];

// Reverses a tuple without rest or optional items.
type Reversed<
  T extends readonly unknown[],
  Output extends readonly unknown[] = [],
> = T extends readonly [infer Head, ...infer Rest]
  ? Reversed<Rest, [Head, ...Output]>
  : Output;

/**
 * Reverses array.
 *
 * @param data - The array.
 * @signature
 *    reverse(data);
 * @example
 *    reverse([1, 2, 3]); // [3, 2, 1]
 * @dataFirst
 * @category Array
 */
export function reverse<T extends readonly unknown[]>(data: T): Reverse<T>;

/**
 * Reverses array.
 *
 * @signature
 *    reverse()(data);
 * @example
 *    reverse()([1, 2, 3]); // [3, 2, 1]
 * @dataLast
 * @category Array
 */
export function reverse<T extends readonly unknown[]>(): (
  data: T,
) => Reverse<T>;

export function reverse(data?: readonly unknown[]): unknown {
  return purry1(reverseImplementation, arguments.length, data);
}

const reverseImplementation = <T>(data: readonly T[]): T[] =>
  // eslint-disable-next-line unicorn/no-array-reverse -- `reverse` only mutates our own copy here, and `toReversed` is slower on larger arrays.
  data.concat().reverse();
