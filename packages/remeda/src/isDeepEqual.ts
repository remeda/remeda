import { isDeepEqual as isDeepEqualImplementation } from "./internal/isDeepEqual";
import { purry2 } from "./internal/purryByArity";

/**
 * Performs a *deep structural* comparison between two values to determine if
 * they are equivalent. For primitive values this is equivalent to `===`, for
 * arrays the check would be performed on every item recursively, in order, and
 * for objects all props will be compared recursively.
 *
 * Built-ins that hold their value outside of their properties (e.g., dates,
 * regular expressions, URLs, Temporal types, typed arrays, `Headers`) are
 * compared by that value, and errors by their name and message. Built-ins
 * that can't be compared this way (e.g., `Blob`, `Promise`) are compared only
 * by their enumerable properties. Objects with a `null` prototype are
 * comparable to plain objects by their enumerable properties.
 *
 * !IMPORTANT: Symbol properties of objects are not supported right now and
 * might result in unexpected behavior. Please open an issue in the Remeda
 * github project if you need support for them.
 *
 * The result would be narrowed to the second value so that the function can be
 * used as a type guard.
 *
 * See:
 * - `isStrictEqual` if you don't need a deep comparison and just want to
 * check for simple (`===`, `Object.is`) equality.
 * - `isShallowEqual` if you need to compare arrays and objects "by-value" but
 * don't want to recurse into their values.
 *
 * @param data - The first value to compare.
 * @param other - The second value to compare.
 * @signature
 *    isDeepEqual(data, other)
 * @example
 *    isDeepEqual(1, 1) //=> true
 *    isDeepEqual(1, '1') //=> false
 *    isDeepEqual([1, 2, 3], [1, 2, 3]) //=> true
 * @dataFirst
 * @category Guard
 */
export function isDeepEqual<T, S extends T>(
  data: T,
  other: T extends Exclude<T, S> ? S : never,
): data is S;
export function isDeepEqual<T>(data: T, other: T): boolean;

/**
 * Performs a *deep structural* comparison between two values to determine if
 * they are equivalent. For primitive values this is equivalent to `===`, for
 * arrays the check would be performed on every item recursively, in order, and
 * for objects all props will be compared recursively.
 *
 * Built-ins that hold their value outside of their properties (e.g., dates,
 * regular expressions, URLs, Temporal types, typed arrays, `Headers`) are
 * compared by that value, and errors by their name and message. Built-ins
 * that can't be compared this way (e.g., `Blob`, `Promise`) are compared only
 * by their enumerable properties. Objects with a `null` prototype are
 * comparable to plain objects by their enumerable properties.
 *
 * !IMPORTANT: Symbol properties of objects are not supported right now and
 * might result in unexpected behavior. Please open an issue in the Remeda
 * github project if you need support for them.
 *
 * The result would be narrowed to the second value so that the function can be
 * used as a type guard.
 *
 * See:
 * - `isStrictEqual` if you don't need a deep comparison and just want to
 * check for simple (`===`, `Object.is`) equality.
 * - `isShallowEqual` if you need to compare arrays and objects "by-value" but
 * don't want to recurse into their values.
 *
 * @param other - The second value to compare.
 * @signature
 *    isDeepEqual(other)(data)
 * @example
 *    pipe(1, isDeepEqual(1)); //=> true
 *    pipe(1, isDeepEqual('1')); //=> false
 *    pipe([1, 2, 3], isDeepEqual([1, 2, 3])); //=> true
 * @dataLast
 * @category Guard
 */
export function isDeepEqual<T, S extends T>(
  other: T extends Exclude<T, S> ? S : never,
): (data: T) => data is S;
export function isDeepEqual<T>(other: T): (data: T) => boolean;

export function isDeepEqual(dataOrOther: unknown, other?: unknown): unknown {
  return purry2(
    isDeepEqualImplementation,
    arguments.length,
    dataOrOther,
    other,
  );
}
