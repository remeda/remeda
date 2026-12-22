import { purry1 } from "./internal/purryByArity";
import type { EnumerableStringKeyOf } from "./internal/types/EnumerableStringKeyOf";
import type { MapsRestItemsAtIndex } from "./internal/types/MapsRestItemsAtIndex";
import type { ToString } from "./internal/types/ToString";
import type { TupleParts } from "./internal/types/TupleParts";

type Keys<T> = T extends readonly unknown[]
  ? ArrayKeys<T>
  : T extends Record<PropertyKey, never>
    ? // Objects that are typed as empty (e.g., `{}` or `Record<string, never>`)
      // have no keys, even when the type of their keys is `string`.
      []
    : EnumerableStringKeyOf<T>[];

// The keys output can mirror the input when it is an array/tuple. We do this by
// "mapping" each item "key" (which is actually an index) as its own value. This
// would maintain the shape, even including labels.
type ArrayKeys<T extends readonly unknown[]> = {
  // Notice that we coalesce the values as strings, this is because in JS,
  // Object.keys always returns strings, even for arrays.
  -readonly [Index in keyof T]: ToString<
    MapsRestItemsAtIndex extends true
      ? number extends T["length"]
        ? Index extends keyof [
            ...TupleParts<T>["required"],
            ...TupleParts<T>["optional"],
          ]
          ? Index
          : // Only items at or after the rest item don't have a literal index.
            number
        : Index
      : Index
  >;
};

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
