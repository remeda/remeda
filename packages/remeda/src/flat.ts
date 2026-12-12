import type { IsInteger } from "type-fest";
import {
  manyLazyValues,
  type LazyResult,
  type LazySlot,
} from "./internal/lazyControl";
import { withLazyImplementation } from "./internal/lazyDataLastImplementation";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import type { Concatenated } from "./internal/types/Concatenated";
import type { DataLastBuilder } from "./internal/types/DataLastBuilder";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { ExpandedOptionals } from "./internal/types/ExpandedOptionals";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { TupleParts } from "./internal/types/TupleParts";

type FlatArray<
  T extends readonly unknown[],
  Depth extends number,
  Iteration extends readonly unknown[] = [],
> = Depth extends Iteration["length"]
  ? // Stopping condition for the recursion when the array is a tuple.
    T
  : T extends readonly []
    ? // Trivial result when the array is empty.
      []
    : T extends readonly [infer Item, ...infer Rest]
      ? // Tuples could be special-cased by "iterating" over each item
        // separately so that we maintain more information from the input type,
        // instead of putting all values in a union.
        Concatenated<
          Item extends readonly unknown[]
            ? // If the item itself is an array we continue going deeper
              FlatArray<Item, Depth, [...Iteration, unknown]>
            : // But if it isn't we add it to the output tuple
              [Item],
          // And we merge this with the result from the rest of the tuple.
          FlatArray<Rest, Depth, Iteration>
        >
      : TupleParts<T>["optional"] extends readonly []
        ? // For simple arrays we compute the item type, and wrap it with an
          // array.
          FlatSimpleArrayItems<T, Depth, Iteration>[]
        : // A tuple that starts with an optional item is flattened for each
          // number of optional items present.
          FlatArray<ExpandedOptionals<T>, Depth, Iteration>;

// This type is based on the built-in type for `Array.prototype.flat` from the
// ES2019 Array typescript library, but we improved it to handle any depth
// (avoiding the fixed `20` in the built-in type).
// @see https://github.com/microsoft/TypeScript/blob/main/src/lib/es2019.array.d.ts#L1-L5
type FlatSimpleArrayItems<
  T,
  Depth extends number,
  Iteration extends readonly unknown[] = [],
  IsDone extends boolean = false,
> = {
  done: T;
  recur: T extends readonly (infer InnerArr)[]
    ? FlatSimpleArrayItems<
        InnerArr,
        Depth,
        [...Iteration, unknown],
        // This trick allows us to continue 1 iteration more than the depth,
        // which is required to flatten the array up to depth.
        Iteration["length"] extends Depth ? true : false
      >
    : T;
}[IsDone extends true ? "done" : "recur"];

/**
 * Creates a new array with all sub-array elements concatenated into it
 * recursively up to the specified depth. Equivalent to the built-in
 * `Array.prototype.flat` method.
 *
 * @param data - The items to flatten.
 * @param depth - The depth level specifying how deep a nested array structure
 * should be flattened. Defaults to 1. Only integer literals can be used:
 * fractions (`0.5`) and values typed as `number` can't. `Infinity`,
 * `Number.POSITIVE_INFINITY` and `Number.MAX_VALUE` are all typed as `number`
 * and can't be used either. For "unlimited" depth use a literal value that
 * would exceed your expected practical maximum nesting level (for TypeScript
 * type checking efficiency the number should still be _small_, e.g., 10).
 * @signature
 *   flat(data)
 *   flat(data, depth)
 * @example
 *   flat([[1, 2], [3, 4], [5], [[6]]]); // => [1, 2, 3, 4, 5, [6]]
 *   flat([[[1]], [[2]]], 2); // => [1, 2]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function flat<T extends TupleInferringArray, Depth extends number = 1>(
  data: T,
  depth?: IsInteger<Depth> extends true ? Depth : never,
): FlatArray<T, Depth>;

/**
 * Creates a new array with all sub-array elements concatenated into it
 * recursively up to the specified depth. Equivalent to the built-in
 * `Array.prototype.flat` method.
 *
 * @param depth - The depth level specifying how deep a nested array structure
 * should be flattened. Defaults to 1. Only integer literals can be used:
 * fractions (`0.5`) and values typed as `number` can't. `Infinity`,
 * `Number.POSITIVE_INFINITY` and `Number.MAX_VALUE` are all typed as `number`
 * and can't be used either. For "unlimited" depth use a literal value that
 * would exceed your expected practical maximum nesting level (for TypeScript
 * type checking efficiency the number should still be _small_, e.g., 10).
 * @signature
 *   flat()(data)
 *   flat(depth)(data)
 * @example
 *   pipe([[1, 2], [3, 4], [5], [[6]]], flat()); // => [1, 2, 3, 4, 5, [6]]
 *   pipe([[[1]], [[2]]], flat(2)); // => [1, 2]
 * @dataLast
 * @lazy
 * @category Array
 */
export function flat<Depth extends number = 1, Deferral = unknown>(
  depth?: IsInteger<Depth> extends true ? Depth : never,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => FlatArray<T, Depth>,
  Deferral
>;

export function flat(
  dataOrDepth?: readonly unknown[] | number,
  depth?: number,
): unknown {
  return typeof dataOrDepth === "object"
    ? flatImplementation(dataOrDepth, depth)
    : withLazyImplementation(
        dataLast(dataOrDepth),
        lazyImplementation,
        dataOrDepth,
      );
}

const dataLast: DataLastBuilder<typeof flatImplementation> =
  (depth) => (data) =>
    flatImplementation(data, depth);

const flatImplementation = (
  data: readonly unknown[],
  depth?: number,
): readonly unknown[] => (depth === undefined ? data.flat() : data.flat(depth));

const lazyImplementation = (depth?: number): LazyEvaluator =>
  depth === undefined || depth === 1
    ? lazyShallow
    : depth >= 1
      ? (value, _index, _data, slot) =>
          Array.isArray(value)
            ? manyLazyValues(value.flat(depth - 1), slot)
            : value
      : (value) => value;

// Pulled out to module scope because, unlike the deeper-than-one branch, it
// doesn't close over `depth`, so one function serves every `flat()` /
// `flat(1)` call instead of allocating a closure per call.
const lazyShallow = <T>(
  value: T,
  _index: number,
  _data: readonly T[],
  slot: LazySlot,
): LazyResult<T> =>
  Array.isArray(value) ? manyLazyValues(value, slot) : value;
