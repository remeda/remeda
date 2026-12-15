import type { IsLiteral, IsUnion } from "type-fest";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";

/**
 * A "constant" tuple is a type that has a single runtime value that can fulfil
 * it. This means that it doesn't have any variadic/rest/spread/array parts, and
 * that all it's values are singular (non-union) literals.
 *
 * We use this type to allow narrowing when checking against a set of values
 * defined as a const.
 *
 * @example
 *   IsConstantTuple<["cat", "dog", 3, true]>; //=> true;
 *   IsConstantTuple<["cat" | "dog"]>; //=> false;
 *   IsConstantTuple<["cat", ..."cat"[]]>; //=> false;
 */
type IsConstantTuple<T extends readonly unknown[]> = T extends readonly []
  ? true
  : T extends readonly [infer Head, ...infer Rest]
    ? IsUnion<Head> extends true
      ? false
      : IsConstantTuple<Rest>
    : false;

/**
 * There is no way to tell Typescript to only narrow the "accepted" side of a
 * type-predicate and so in many cases the negated side is also affected, this
 * results in over-narrowing in many cases, breaking typing. For this reason we
 * only want to use the type-predicate variant of `isIncludedIn` when we can
 * assume the result represents the expected types (closely enough). This is not
 * and ideal solution and we will still generate wrong types in some cases (see
 * tests), but it reduces the surface of this problem significantly, while still
 * keeping the utility of `isIncludedIn` for the common cases.
 *
 * TL;DR - The types are narrowable when: `T` is literal and `Values` is a pure
 * tuple, or when `T` isn't a literal, but `Values` is.
 *
 * @example
 *   const data = 1 as 1 | 2 | 3;
 *   const container = [] as (1 | 2)[];
 *   if (isIncludedIn(data, container)) {
 *     ... it makes sense to narrow data to `1 | 2` as the value `3` is not part
 *     ... of the typing of container, so will never result in being true.
 *   } else {
 *     ... but it doesn't make sense to narrow the value to 3 here, because 1
 *     ... and 2 are still valid values for data, when container doesn't include
 *     ... them **at runtime**.
 *     ... Typescript narrows the _rejected_ branch based on how it narrowed the
 *     ... _accepted_ clause, and we can't control that; because our input type
 *     ... is `1 | 2 | 3` and the accepted side is `1 | 2`, the rejected side is
 *     ... typed `Exclude<1 | 2 | 3, 1 | 2>`, which is `3`.
 *   }
 * }
 */
type IsNarrowable<T, Values extends readonly unknown[]> =
  IsLiteral<T> extends true
    ? // When `T` is literal (i.g. it isn't a primitive type like `string` or
      // `number`) then the criteria for narrowing is that the container is a
      // "pure" tuple because we *assume* that `Values` represents a constant
      // set of values, and that it's typing also represents it's runtime
      // content 1-for-1. If `Values` isn't a pure tuple it means we can't tell
      // from the typing which of it's values are actually present in runtime so
      // can't use them to narrow correctly.
      IsConstantTuple<Values>
    : // When `T` isn't a literal type but the items in `Values` are we can
      // narrow the type because it won't affect the negated side
      // (`Exclude<number, 3>` is still `number`).
      IsLiteral<ItemOf<Values>>;

/**
 * Checks if the item is included in the container. This is a wrapper around
 * `Array.prototype.includes` and `Set.prototype.has` and thus relies on the
 * same equality checks that those functions do (which is reference equality,
 * e.g. `===`). In some cases the input's type is also narrowed to the
 * container's item types.
 *
 * Notice that unlike most functions, this function takes a generic item as it's
 * data and **an array** as it's parameter.
 *
 * @param data - The item that is checked.
 * @param values - The items that are checked against.
 * @returns `true` if the item is in the container, or `false` otherwise. In
 * cases the type of `data` is also narrowed down.
 * @signature
 *   isIncludedIn(data, container);
 * @example
 *   isIncludedIn(2, [1, 2, 3]); //=> true
 *   isIncludedIn(4, [1, 2, 3]); //=> false
 *
 *   const data = "cat" as "cat" | "dog" | "mouse";
 *   isIncludedIn(
 *     data,
 *     ["cat", "dog"] as const,
 *   ); //=> true (`data` narrowed to `"cat" | "dog"`);
 * @dataFirst
 * @category Guard
 */
export function isIncludedIn<
  T,
  Values extends TupleInferringArrayOf<T, Values>,
>(
  data: T,
  values: IsNarrowable<T, Values> extends true ? Values : never,
): data is Extract<ItemOf<Values>, T>;
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- `Values` keeps the data the only inference site for `T`, so its constraint rejects container items outside `T` (typos); the suggested `readonly T[]` makes the container a second inference site. Suspected false positive: the rule treats a constraint on another type parameter as inlinable.
export function isIncludedIn<T, Values extends T>(
  data: T,
  values: readonly Values[],
): boolean;

/**
 * Checks if the item is included in the container. This is a wrapper around
 * `Array.prototype.includes` and `Set.prototype.has` and thus relies on the
 * same equality checks that those functions do (which is reference equality,
 * e.g. `===`). In some cases the input's type is also narrowed to the
 * container's item types.
 *
 * Notice that unlike most functions, this function takes a generic item as it's
 * data and **an array** as it's parameter.
 *
 * @param values - The items that are checked against.
 * @returns `true` if the item is in the container, or `false` otherwise. In
 * cases the type of `data` is also narrowed down.
 * @signature
 *   isIncludedIn(container)(data);
 * @example
 *   pipe(2, isIncludedIn([1, 2, 3])); // => true
 *   pipe(4, isIncludedIn([1, 2, 3])); // => false
 *
 *   const data = "cat" as "cat" | "dog" | "mouse";
 *   pipe(
 *     data,
 *     isIncludedIn(["cat", "dog"] as const),
 *   ); // => true (typed "cat" | "dog");
 * @dataLast
 * @category Guard
 */
export function isIncludedIn<
  T,
  Values extends TupleInferringArrayOf<T, Values>,
>(
  values: IsNarrowable<T, Values> extends true ? Values : never,
): (data: T) => data is Extract<ItemOf<Values>, T>;
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- `Values` keeps the data the only inference site for `T`, so its constraint rejects container items outside `T` (typos); the suggested `readonly T[]` makes the container a second inference site. Suspected false positive: the rule treats a constraint on another type parameter as inline-able.
export function isIncludedIn<T, Values extends T>(
  values: readonly Values[],
): (data: T) => boolean;

export function isIncludedIn(
  dataOrValues: unknown,
  values?: readonly unknown[],
): unknown {
  if (values === undefined) {
    // === dataLast ===
    // We don't use `purry2` here because we can optimize the dataLast case by
    // memoizing a set and accessing it in O(1) time instead of scanning the
    // array **each time** (O(n)) each time.
    const asSet = new Set(dataOrValues as readonly unknown[]);
    return (data: unknown) => asSet.has(data);
  }

  // === dataFirst ===
  return values.includes(dataOrValues);
}
