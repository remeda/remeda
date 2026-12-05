import { withLazyImplementation } from "./internal/lazyDataLastImplementation";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import { requireDataByArity } from "./internal/requireData";
import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { ItemOf } from "./internal/types/ItemOf";
import type { Mapped } from "./internal/types/Mapped";
import type { NonEmptyPrefix } from "./internal/types/NonEmptyPrefix";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";

type FeedbackCallback<
  T extends readonly unknown[] = readonly unknown[],
  U = unknown,
  Data = T,
> = (
  previousValue: U,
  currentValue: ItemOf<T>,
  currentIndex: number,
  data: Data,
) => U;

/**
 * Applies a function on each element of the array, using the result of the
 * previous application, and returns an array of the successively computed
 * values.
 *
 * @param data - The array to map over.
 * @param callbackfn - The callback function that receives the previous value,
 * the current element.
 * @param initialValue - The initial value to start the computation with.
 * @returns An array of successively computed values from the left side of the
 * array.
 * @signature
 *    mapWithFeedback(data, callbackfn, initialValue);
 * @example
 *    mapWithFeedback(
 *      [1, 2, 3, 4, 5],
 *      (prev, x) => prev + x,
 *      100,
 *    ); // => [101, 103, 106, 110, 115]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function mapWithFeedback<T extends TupleInferringArray, U>(
  data: T,
  callbackfn: FeedbackCallback<T, U>,
  initialValue: U,
): Mapped<T, U>;

/**
 * Applies a function on each element of the array, using the result of the
 * previous application, and returns an array of the successively computed
 * values.
 *
 * @param callbackfn - The callback function that receives the previous value,
 * the current element. Inside a `pipe`, its `data` argument might hold only the
 * items processed so far; see `pipe`.
 * @param initialValue - The initial value to start the computation with.
 * @returns An array of successively computed values from the left side of the
 * array.
 * @signature
 *    mapWithFeedback(callbackfn, initialValue)(data);
 * @example
 *    pipe(
 *      [1, 2, 3, 4, 5],
 *      mapWithFeedback((prev, x) => prev + x, 100),
 *    ); // => [101, 103, 106, 110, 115]
 * @dataLast
 * @lazy
 * @category Array
 */
export function mapWithFeedback<T extends TupleInferringArray, U>(
  callbackfn: FeedbackCallback<T, U, Readonly<NonEmptyPrefix<T>>>,
  initialValue: U,
): (data: T) => Mapped<T, U>;

export function mapWithFeedback(
  dataOrCallbackfn:
    | readonly unknown[]
    | FeedbackCallback<
        readonly unknown[],
        unknown,
        Readonly<NonEmptyPrefix<readonly unknown[]>>
      >,
  callbackfnOrInitialValue: unknown,
  initialValue?: unknown,
): unknown {
  return typeof dataOrCallbackfn === "function"
    ? withLazyImplementation(
        dataLast(
          // @ts-expect-error [ts2345] -- Run eagerly, the data-last function hands the callback the complete input, a valid non-empty prefix whenever the callback is invoked (it never is for an empty input); TypeScript can't relate `T` to `NonEmptyPrefix<T>`.
          dataOrCallbackfn,
          callbackfnOrInitialValue,
        ),
        lazyImplementation,
        [
          // @ts-expect-error [ts2322] -- `lazyImplementation` invokes the callback only once the input has an item, so the prefix it passes is never empty; TypeScript can't tell from its `readonly T[]` type.
          dataOrCallbackfn,
          callbackfnOrInitialValue,
        ],
      )
    : mapWithFeedbackImplementation(
        dataOrCallbackfn,
        // @ts-expect-error [ts2345] -- `typeof` narrows only the first parameter; the data-first overloads guarantee the rest.
        callbackfnOrInitialValue,
        initialValue,
      );
}

const dataLast: DataLastBuilder<typeof mapWithFeedbackImplementation> =
  (callbackfn, initialValue) => (data) =>
    mapWithFeedbackImplementation(data, callbackfn, initialValue);

function mapWithFeedbackImplementation<T, U>(
  data: readonly T[],
  callbackfn: FeedbackCallback<readonly T[], U>,
  initialValue: U,
): U[] {
  let previousValue = initialValue;

  const result: U[] = [];
  for (const currentValue of data) {
    previousValue = callbackfn(
      previousValue,
      currentValue,
      result.length,
      data,
    );
    result.push(previousValue);
  }

  return result;
}

function lazyImplementation<T, U>([callbackfn, initialValue]: readonly [
  callbackfn: FeedbackCallback<readonly T[], U>,
  initialValue: U,
]): LazyEvaluator<T, U> {
  let previousValue = initialValue;

  return requireDataByArity(callbackfn, 3, (currentValue, index, data) => {
    previousValue = callbackfn(previousValue, currentValue, index, data);
    return previousValue;
  });
}
