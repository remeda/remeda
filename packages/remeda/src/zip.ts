import {
  lastLazyValue,
  LAZY_EMPTY_EVALUATOR,
  makeStoppable,
  type StoppableLazyEvaluator,
} from "./internal/makeStoppable";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

type Zipped<
  Left extends readonly unknown[],
  Right extends readonly unknown[],
  // The output is built in accumulators to keep the recursion in tail position,
  // which TypeScript evaluates past its depth limit for long tuples.
  RequiredPairs extends readonly unknown[] = [],
  // Once either input might end, every pair after it is optional.
  OptionalPairs extends readonly unknown[] = [],
> = Left extends readonly []
  ? [...RequiredPairs, ...Partial<OptionalPairs>]
  : Right extends readonly []
    ? [...RequiredPairs, ...Partial<OptionalPairs>]
    : [HasFirstItem<Left>, HasFirstItem<Right>] extends [false, false]
      ? // Both inputs start with a rest element, so the output's length is
        // unknown from here on.
        [
          ...RequiredPairs,
          ...Partial<OptionalPairs>,
          ...[ItemOf<Left>, ItemOf<Right>][],
        ]
      : Left extends readonly [infer LeftHead, ...infer LeftRest]
        ? Right extends readonly [infer RightHead, ...infer RightRest]
          ? Zipped<
              LeftRest,
              RightRest,
              [...RequiredPairs, [LeftHead, RightHead]]
            >
          : Zipped<
              LeftRest,
              Rest<Right>,
              RequiredPairs,
              [...OptionalPairs, [LeftHead, First<Right>]]
            >
        : Zipped<
            Rest<Left>,
            Rest<Right>,
            RequiredPairs,
            [...OptionalPairs, [First<Left>, First<Right>]]
          >;

// Whether the tuple starts with a fixed item, required or optional, and not
// with a rest element.
type HasFirstItem<T extends readonly unknown[]> = "0" extends keyof T
  ? true
  : false;

// The type of the first item; an array that starts with a rest element can
// have any of its items there.
type First<T extends readonly unknown[]> =
  HasFirstItem<T> extends true
    ? T extends readonly [(infer Item)?, ...unknown[]]
      ? Item
      : never
    : ItemOf<T>;

// The items after the first; an array that starts with a rest element stays as
// it is.
type Rest<T extends readonly unknown[]> =
  HasFirstItem<T> extends true
    ? T extends readonly [unknown?, ...infer Items]
      ? Items
      : never
    : T;

/**
 * Creates a new list from two supplied lists by pairing up equally-positioned
 * items. The length of the returned list will match the shortest of the two
 * inputs.
 *
 * @param data - The first input list.
 * @param other - The second input list.
 * @signature
 *   zip(data, other)
 * @example
 *   zip([1, 2], ['a', 'b']) // => [[1, 'a'], [2, 'b']]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function zip<
  T extends TupleInferringArray,
  S extends TupleInferringArray,
>(data: T, other: S): Zipped<T, S>;

/**
 * Creates a new list from two supplied lists by pairing up equally-positioned
 * items. The length of the returned list will match the shortest of the two
 * inputs.
 *
 * @param other - The second input list.
 * @signature
 *   zip(other)(data)
 * @example
 *   zip(['a', 'b'])([1, 2]) // => [[1, 'a'], [2, 'b']]
 * @dataLast
 * @lazy
 * @category Array
 */
export function zip<S extends TupleInferringArray, Deferral = unknown>(
  other: S,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => Zipped<T, S>,
  Deferral
>;

export function zip(
  dataOrOther: readonly unknown[],
  other?: readonly unknown[],
): unknown {
  return purryWithLazy2(
    zipImplementation,
    lazyImplementation,
    arguments.length,
    dataOrOther,
    other,
  );
}

const zipImplementation = <
  T extends readonly unknown[],
  S extends readonly unknown[],
>(
  data: T,
  other: S,
): Zipped<T, S> =>
  (data.length < other.length
    ? data.map((item, index) => [item, other[index]])
    : other.map((item, index) => [data[index], item])) as Zipped<T, S>;

const lazyImplementation = makeStoppable(
  <T extends readonly unknown[], S extends readonly unknown[]>(
    other: S,
  ): StoppableLazyEvaluator<T[number], [T[number], S[number]]> =>
    other.length === 0
      ? LAZY_EMPTY_EVALUATOR
      : (value, index, _data, slot) => {
          const pair: [T[number], S[number]] = [value, other[index]];
          return index >= other.length - 1 ? lastLazyValue(pair, slot) : pair;
        },
);
