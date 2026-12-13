import type { IsEqual, Join } from "type-fest";
import { purry3 } from "./internal/purryByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { IsIntegerLiteral } from "./internal/types/IsIntegerLiteral";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { TupleParts } from "./internal/types/TupleParts";

type Difference<A extends number, B extends number> =
  TupleOfLength<A> extends [...infer U, ...TupleOfLength<B>]
    ? U["length"]
    : never;

type isLessThan<A extends number, B extends number> =
  IsEqual<A, B> extends true
    ? false
    : 0 extends A
      ? true
      : 0 extends B
        ? false
        : isLessThan<Difference<A, 1>, Difference<B, 1>>;

type TupleOfLength<
  L extends number,
  T extends readonly unknown[] = [],
> = T["length"] extends L ? T : TupleOfLength<L, [...T, unknown]>;

type IsNonNegativeIntegerLiteral<T extends number> = `${T}` extends `-${string}`
  ? false
  : IsIntegerLiteral<T>;

type CharactersTuple<T extends string> = string extends T
  ? string[]
  : T extends `${infer C}${infer R}`
    ? [C, ...CharactersTuple<R>]
    : [];

type SwapArrayInternal<
  T extends readonly unknown[],
  Index1 extends number,
  Index2 extends number,
  Position extends readonly unknown[] = [],
  Original extends readonly unknown[] = T,
> = T extends readonly [infer AtPosition, ...infer Rest]
  ? [
      Position["length"] extends Index1
        ? Original[Index2]
        : Position["length"] extends Index2
          ? Original[Index1]
          : AtPosition,
      ...SwapArrayInternal<
        Rest,
        Index1,
        Index2,
        [unknown, ...Position],
        Original
      >,
    ]
  : T;

type SwapString<T extends string, K1 extends number, K2 extends number> = Join<
  SwapArray<CharactersTuple<T>, K1, K2>,
  ""
>;

type SwapArray<
  T extends readonly unknown[],
  K1 extends number,
  K2 extends number,
> =
  // Whether the indices are in range depends on how many optional items are
  // there.
  TupleParts<T>["optional"] extends readonly []
    ? SwapArrayInRange<T, K1, K2>
    : ItemOf<T>[];

type SwapArrayInRange<
  T extends readonly unknown[],
  K1 extends number,
  K2 extends number,
> =
  IsNonNegativeIntegerLiteral<K1> extends true
    ? IsNonNegativeIntegerLiteral<K2> extends true
      ? isLessThan<K1, T["length"]> extends true
        ? isLessThan<K2, T["length"]> extends true
          ? SwapArrayInternal<T, K1, K2>
          : // If the indices are not within the input arrays range the result
            // would be trivially the same as the input array.
            T
        : T
      : // TODO [>3]: Because of limitations on the typescript version used in Remeda we can't build a proper Absolute number type so we can't implement proper typing for negative indices and have to opt for a less-strict type instead. Check out the history for the PR that introduced this TODO to see how it could be implemented.
        ItemOf<T>[]
    : ItemOf<T>[];

type SwappedIndices<
  T extends readonly unknown[] | string,
  K1 extends number,
  K2 extends number,
> = T extends string
  ? SwapString<T, K1, K2>
  : T extends readonly unknown[]
    ? SwapArray<T, K1, K2>
    : never;

/**
 * Swaps the positions of two elements in an array or string at the provided indices.
 *
 * Negative indices are supported and would be treated as an offset from the end of the array. The resulting type thought would be less strict than when using positive indices.
 *
 * If either index is out of bounds the result would be a shallow copy of the input, as-is.
 *
 * Related operations:
 * - `splice` - for more general positional edits (remove a slice, insert at an index).
 *
 * @param data - The item to be manipulated. This can be an array, or a string.
 * @param index1 - The first index.
 * @param index2 - The second index.
 * @returns Returns the manipulated array or string.
 * @signature
 *   swapIndices(data, index1, index2)
 * @example
 *   swapIndices(['a', 'b', 'c'], 0, 1) // => ['b', 'a', 'c']
 *   swapIndices(['a', 'b', 'c'], 1, -1) // => ['a', 'c', 'b']
 *   swapIndices('abc', 0, 1) // => 'bac'
 * @dataFirst
 * @category Array
 */
export function swapIndices<
  T extends TupleInferringArray | string,
  K1 extends number,
  K2 extends number,
>(data: T, index1: K1, index2: K2): SwappedIndices<T, K1, K2>;

/**
 * Swaps the positions of two elements in an array or string at the provided indices.
 *
 * Negative indices are supported and would be treated as an offset from the end of the array. The resulting type thought would be less strict than when using positive indices.
 *
 * If either index is out of bounds the result would be a shallow copy of the input, as-is.
 *
 * Related operations:
 * - `splice` - for more general positional edits (remove a slice, insert at an index).
 *
 * @param index1 - The first index.
 * @param index2 - The second index.
 * @returns Returns the manipulated array or string.
 * @signature
 *   swapIndices(index1, index2)(data)
 * @example
 *   swapIndices(0, 1)(['a', 'b', 'c']) // => ['b', 'a', 'c']
 *   swapIndices(0, -1)('abc') // => 'cba'
 * @dataLast
 * @category Array
 */
export function swapIndices<
  K1 extends number,
  K2 extends number,
  Deferral = unknown,
>(
  index1: K1,
  index2: K2,
): DeferredFunction<
  <T extends TupleInferringArray | string>(
    data: T,
  ) => SwappedIndices<T, K1, K2>,
  Deferral
>;

export function swapIndices(
  dataOrIndex1: readonly unknown[] | string | number,
  index1OrIndex2?: number,
  index2?: number,
): unknown {
  return purry3(
    swapIndicesImplementation,
    arguments.length,
    dataOrIndex1,
    index1OrIndex2,
    index2,
  );
}

const swapIndicesImplementation = (
  data: readonly unknown[] | string,
  index1: number,
  index2: number,
): unknown =>
  typeof data === "string"
    ? // eslint-disable-next-line @typescript-eslint/no-misused-spread -- TODO: I'm not sure what the right way to split the string here, there are multiple "correct" answers and each one is meaningfully different: https://github.com/sindresorhus/eslint-plugin-unicorn/issues/2521
      swapArray([...data], index1, index2).join("")
    : swapArray(data, index1, index2);

function swapArray(
  data: readonly unknown[],
  index1: number,
  index2: number,
): unknown[] {
  const result = data.concat();

  if (Number.isNaN(index1) || Number.isNaN(index2)) {
    return result;
  }

  // Non-integer indices are truncated before counting from the end, like
  // `Array.prototype.at` does.
  const integerIndexA = Math.trunc(index1);
  const positiveIndexA =
    integerIndexA < 0 ? data.length + integerIndexA : integerIndexA;
  if (positiveIndexA < 0 || positiveIndexA >= data.length) {
    return result;
  }

  const integerIndexB = Math.trunc(index2);
  const positiveIndexB =
    integerIndexB < 0 ? data.length + integerIndexB : integerIndexB;
  if (positiveIndexB < 0 || positiveIndexB >= data.length) {
    return result;
  }

  result[positiveIndexA] = data[positiveIndexB];
  result[positiveIndexB] = data[positiveIndexA];

  return result;
}
