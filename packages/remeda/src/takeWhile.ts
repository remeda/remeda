import { withLazyImplementation } from "./internal/lazyDataLastImplementation";
import {
  makeStoppable,
  STOP,
  type StoppableLazyEvaluator,
} from "./internal/makeStoppable";
import { requireDataByArity } from "./internal/requireData";
import type {
  ArrayCallback,
  LazyCallback,
  LazyTypePredicate,
} from "./internal/types/Callback";
import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { NarrowedPrefixes } from "./internal/types/NarrowedPrefixes";
import type { PackedPrefixes } from "./internal/types/PackedPrefixes";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { WritableTuple } from "./internal/types/WritableTuple";

type TakenWhile<
  T extends readonly unknown[],
  IsItemIncluded extends boolean,
> = boolean extends IsItemIncluded
  ? PackedPrefixes<T>
  : // A predicate that's always true takes the whole array, and one that's
    // always false takes nothing.
    IsItemIncluded extends true
    ? WritableTuple<T>
    : [];

/**
 * Returns elements from the array until predicate returns false.
 *
 * @param data - The array.
 * @param predicate - A function to execute for each element in the array. It
 * should return `true` to keep taking elements, and `false` to stop. A
 * type-predicate can also be used to narrow the result.
 * @signature
 *    takeWhile(data, predicate)
 * @example
 *    takeWhile([1, 2, 3, 4, 3, 2, 1], x => x !== 4) // => [1, 2, 3]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function takeWhile<T extends TupleInferringArray, Condition>(
  data: T,
  predicate: (item: T[number], index: number, data: T) => item is Condition,
): NarrowedPrefixes<T, Condition>;

export function takeWhile<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  data: T,
  predicate: (item: T[number], index: number, data: T) => IsItemIncluded,
): TakenWhile<T, IsItemIncluded>;

/**
 * Returns elements from the array until predicate returns false.
 *
 * @param predicate - A function to execute for each element in the array. It
 * should return `true` to keep taking elements, and `false` to stop. A
 * type-predicate can also be used to narrow the result. Inside a `pipe`, its
 * `data` argument might hold only the items processed so far; see `pipe`.
 * @signature
 *    takeWhile(predicate)(data)
 * @example
 *    pipe([1, 2, 3, 4, 3, 2, 1], takeWhile(x => x !== 4))  // => [1, 2, 3]
 * @dataLast
 * @lazy
 * @category Array
 */
export function takeWhile<T extends TupleInferringArray, Condition>(
  predicate: LazyTypePredicate<T, Condition>,
): (data: T) => NarrowedPrefixes<T, Condition>;

export function takeWhile<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  predicate: LazyCallback<T, IsItemIncluded>,
): (data: T) => TakenWhile<T, IsItemIncluded>;

export function takeWhile(
  dataOrPredicate:
    readonly unknown[] | LazyCallback<readonly unknown[], boolean>,
  predicate?: ArrayCallback<readonly unknown[], boolean>,
): unknown {
  return typeof dataOrPredicate === "function"
    ? withLazyImplementation(
        dataLast(
          // @ts-expect-error [ts2345] -- Run eagerly, the data-last function hands the callback the complete input, a valid non-empty prefix whenever the callback is invoked (it never is for an empty input); TypeScript can't relate `T` to `NonEmptyPrefix<T>`.
          dataOrPredicate,
        ),
        lazyImplementation,
        // @ts-expect-error [ts2345] -- `lazyImplementation` invokes the callback only once the input has an item, so the prefix it passes is never empty; TypeScript can't tell from its `readonly T[]` type.
        dataOrPredicate,
      )
    : takeWhileImplementation(
        dataOrPredicate,
        // @ts-expect-error [ts2345] -- `typeof` narrows only the first parameter; the data-first overloads guarantee the rest.
        predicate,
      );
}

const dataLast: DataLastBuilder<typeof takeWhileImplementation> =
  (predicate) => (data) =>
    takeWhileImplementation(data, predicate);

function takeWhileImplementation<T>(
  data: readonly T[],
  predicate: (item: T, index: number, data: readonly T[]) => boolean,
): T[] {
  const ret: T[] = [];
  let index = 0;
  for (const item of data) {
    if (!predicate(item, index, data)) {
      break;
    }
    ret.push(item);
    index += 1;
  }
  return ret;
}

const lazyImplementation = makeStoppable(
  <T>(
    predicate: (item: T, index: number, data: readonly T[]) => boolean,
  ): StoppableLazyEvaluator<T> =>
    requireDataByArity(predicate, 2, (item, index, data) =>
      predicate(item, index, data) ? item : STOP,
    ),
);
