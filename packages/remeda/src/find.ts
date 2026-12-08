import { SKIP_ITEM } from "./internal/lazyControl";
import { withLazyImplementation } from "./internal/lazyDataLastImplementation";
import { makeReducing } from "./internal/makeReducing";
import {
  lastLazyValue,
  makeStoppable,
  type StoppableLazyEvaluator,
} from "./internal/makeStoppable";
import { requireDataByArity } from "./internal/requireData";
import type { Assignability } from "./internal/types/Assignability";
import type {
  ArrayCallback,
  ArrayTypePredicate,
  LazyCallback,
  LazyTypePredicate,
} from "./internal/types/Callback";
import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { First } from "./internal/types/First";
import type { ItemOf } from "./internal/types/ItemOf";
import type { Narrowed } from "./internal/types/Narrowed";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { TupleParts } from "./internal/types/TupleParts";

type Found<T extends readonly unknown[], Condition> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? FoundInFixedTuple<
        TupleParts<T>["required"],
        Condition,
        // When the required part doesn't have any item that would always match
        // we fall back to the optional parts of the tuple which might match.
        | Narrowed<TupleParts<T>["optional"][number], Condition>
        | Narrowed<TupleParts<T>["item"], Condition>
        // A non-trivial suffix part can only show up if a non-trivial optional
        // part or a non-trivial item exists, so it is always part of the
        // fallback of the required part.
        | FoundInFixedTuple<
            TupleParts<T>["suffix"],
            Condition,
            // When an item isn't found we need to return `undefined`, but
            // because it might still always exist in the suffix we set this
            // return value as the fallback of the suffix part, this way if the
            // suffix has a match the fallback isn't reached and we don't add
            // the `undefined`, and in any other case the fallback would make
            // sure we cover this case too.
            undefined
          >
      >
    : never;

// This type only works under the assumption that T is a simple fixed tuple (no
// optional items and no rest items)!
//
// The items that might be found before the current one are collected in
// `Matches`, which keeps every recursive call in tail position, so that
// TypeScript allows it to go much deeper, as needed for long tuples.
type FoundInFixedTuple<
  T,
  Condition,
  Fallback,
  Matches = never,
> = T extends readonly [infer Head, ...infer Rest]
  ? Assignability<Head, Condition> extends "full"
    ? Matches | Head
    : Assignability<Head, Condition> extends "partial"
      ? // Because the match isn't full we need to also consider the rest of the
        // items too because in runtime we might skip the current item.
        FoundInFixedTuple<
          Rest,
          Condition,
          Fallback,
          Matches | Narrowed<Head, Condition>
        >
      : FoundInFixedTuple<Rest, Condition, Fallback, Matches>
  : Matches | Fallback;

// For non-type-narrowing predicates, we can only provide more refined type when
// we know the predicate returns a constant literal boolean value.
type FoundNonRefined<
  T extends readonly unknown[],
  IsItemIncluded extends boolean,
> = boolean extends IsItemIncluded
  ? ItemOf<T> | undefined
  : IsItemIncluded extends true
    ? // `find(data, constant(true))` is equivalent to `first(data)`.
      First<T>
    : undefined;

/**
 * Returns the first element in the provided array that satisfies the provided
 * testing function. If no values satisfy the testing function, `undefined` is
 * returned.
 *
 * Similar functions:
 * * `findLast` - If you need the last element that satisfies the provided testing function.
 * * `findIndex` - If you need the index of the found element in the array.
 * * `indexOf` - If you need to find the index of a value.
 * * `includes` - If you need to find if a value exists in an array.
 * * `some` - If you need to find if any element satisfies the provided testing function.
 * * `filter` - If you need to find all elements that satisfy the provided testing function.
 *
 * @param data - The items to search in.
 * @param predicate - A function to execute for each element in the array. It
 * should return `true` to indicate a matching element has been found, and
 * `false` otherwise. A type-predicate can also be used to narrow the result.
 * @returns The first element in the array that satisfies the provided testing
 * function. Otherwise, `undefined` is returned.
 * @signature
 *    find(data, predicate)
 * @example
 *    find([1, 3, 4, 6], n => n % 2 === 0) // => 4
 * @dataFirst
 * @lazy
 * @category Array
 */
export function find<T extends TupleInferringArray, Condition>(
  data: T,
  predicate: ArrayTypePredicate<T, Condition>,
): Found<T, Condition>;

export function find<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  data: T,
  predicate: ArrayCallback<T, IsItemIncluded>,
): FoundNonRefined<T, IsItemIncluded>;

/**
 * Returns the first element in the provided array that satisfies the provided
 * testing function. If no values satisfy the testing function, `undefined` is
 * returned.
 *
 * Similar functions:
 * * `findLast` - If you need the last element that satisfies the provided testing function.
 * * `findIndex` - If you need the index of the found element in the array.
 * * `indexOf` - If you need to find the index of a value.
 * * `includes` - If you need to find if a value exists in an array.
 * * `some` - If you need to find if any element satisfies the provided testing function.
 * * `filter` - If you need to find all elements that satisfy the provided testing function.
 *
 * @param predicate - A function to execute for each element in the array. It
 * should return `true` to indicate a matching element has been found, and
 * `false` otherwise. A type-predicate can also be used to narrow the result.
 * Inside a `pipe`, its `data` argument might hold only the items processed so
 * far; see `pipe`.
 * @returns The first element in the array that satisfies the provided testing
 * function. Otherwise, `undefined` is returned.
 * @signature
 *    find(predicate)(data)
 * @example
 *    pipe(
 *      [1, 3, 4, 6],
 *      find(n => n % 2 === 0)
 *    ) // => 4
 * @dataLast
 * @lazy
 * @category Array
 */
export function find<T extends TupleInferringArray, Condition>(
  predicate: LazyTypePredicate<T, Condition>,
): (data: T) => Found<T, Condition>;

export function find<
  T extends TupleInferringArray,
  IsItemIncluded extends boolean,
>(
  predicate: LazyCallback<T, IsItemIncluded>,
): (data: T) => FoundNonRefined<T, IsItemIncluded>;

export function find(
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
    : findImplementation(
        dataOrPredicate,
        // @ts-expect-error [ts2345] -- `typeof` narrows only the first parameter; the data-first overloads guarantee the rest.
        predicate,
      );
}

const dataLast: DataLastBuilder<typeof findImplementation> =
  (predicate) => (data) =>
    findImplementation(data, predicate);

const findImplementation = <T>(
  data: readonly T[],
  predicate: (value: T, index: number, data: readonly T[]) => boolean,
): T | undefined => data.find(predicate);

const lazyImplementation = makeReducing(
  makeStoppable(
    <T>(
      predicate: (value: T, index: number, data: readonly T[]) => boolean,
    ): StoppableLazyEvaluator<T> =>
      requireDataByArity(predicate, 2, (value, index, data, slot) =>
        predicate(value, index, data) ? lastLazyValue(value, slot) : SKIP_ITEM,
      ),
  ),
);
