import { purry1 } from "./internal/purryByArity";
import type { EnumerableStringKeyOf } from "./internal/types/EnumerableStringKeyOf";
import type { MapsRestItemsAtIndex } from "./internal/types/MapsRestItemsAtIndex";
import type { ToString } from "./internal/types/ToString";
import type { TupleParts } from "./internal/types/TupleParts";

type Keys<T> = T extends readonly unknown[] ? ArrayKeys<T> : ObjectKeys<T>;

// The keys output can mirror the input when it is an array/tuple. We do this by
// "mapping" each item "key" (which is actually an index) as its own value. This
// would maintain the shape, even including labels.
type ArrayKeys<T extends readonly unknown[]> = {
  -readonly [Index in keyof T]: Index extends number | string
    ? // Notice that we coalesce the values as strings, this is because in JS,
      // Object.keys always returns strings, even for arrays.
      ToString<
        MapsRestItemsAtIndex extends true
          ? IsIndexAfterSpread<T, Index> extends true
            ? number
            : Index
          : Index
      >
    : // Index is typed as a symbol, this can't happen, but we need to guard
      // against it for typescript.
      never;
};

type IsIndexAfterSpread<
  T extends readonly unknown[],
  Index extends number | string,
> =
  // Only arrays with a rest element have indices after it.
  number extends T["length"]
    ? Index extends ToString<
        IndicesFromRest<
          [...TupleParts<T>["required"], ...TupleParts<T>["optional"]],
          TupleParts<T>["suffix"]
        >
      >
      ? true
      : false
    : false;

// The index of the rest element, which follows the `Prefix` items, and the
// indices of the `Suffix` items after it.
type IndicesFromRest<
  Prefix extends readonly unknown[],
  Suffix extends readonly unknown[],
> =
  | Prefix["length"]
  | (Suffix extends readonly [unknown, ...infer Rest]
      ? IndicesFromRest<[...Prefix, unknown], Rest>
      : never);

type ObjectKeys<T> =
  T extends Record<PropertyKey, never> ? [] : EnumerableStringKeyOf<T>[];

/**
 * Returns a new array containing the keys of the array or object.
 *
 * @param data - Either an array or an object.
 * @signature
 *    keys(source)
 * @example
 *    keys(['x', 'y', 'z']); // => ['0', '1', '2']
 *    keys({ a: 'x', b: 'y', 5: 'z' }); // => ['a', 'b', '5']
 * @dataFirst
 * @category Object
 */
export function keys<T extends object>(data: T): Keys<T>;

/**
 * Returns a new array containing the keys of the array or object.
 *
 * @signature
 *    keys()(source)
 * @example
 *    pipe(['x', 'y', 'z'], keys()); // => ['0', '1', '2']
 *    pipe({ a: 'x', b: 'y', 5: 'z' } as const, keys()) // => ['a', 'b', '5']
 * @dataLast
 * @category Object
 */
export function keys(): <T extends object>(data: T) => Keys<T>;

export function keys(data?: object): unknown {
  return purry1(Object.keys, arguments.length, data);
}
