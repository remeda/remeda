import type { EnumerableStringKeyOf } from "./EnumerableStringKeyOf";
import type { EnumerableStringKeyedValueOf } from "./EnumerableStringKeyedValueOf";
import type { ItemOf } from "./ItemOf";
import type { NonEmptyPrefix } from "./NonEmptyPrefix";
import type { TupleParts } from "./TupleParts";

/**
 * The callback the native array methods take.
 */
export type ArrayCallback<
  T extends readonly unknown[] = readonly unknown[],
  R = unknown,
> = (value: DeferredCallbackValue<T>, index: number, data: T) => R;

/**
 * `ArrayCallback` as a type predicate; TypeScript has no
 * `ArrayCallback<T, is S>` syntax.
 */
export type ArrayTypePredicate<T extends readonly unknown[], S> = (
  value: DeferredCallbackValue<T>,
  index: number,
  data: T,
) => value is S;

/**
 * `ArrayCallback` for the data-last overloads of lazy utilities: `pipe` might
 * hand them only a prefix of the input.
 *
 * @see NonEmptyPrefix
 */
export type LazyCallback<T extends readonly unknown[], R = unknown> = (
  value: DeferredCallbackValue<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
) => R;

/**
 * `LazyCallback` as a type predicate.
 */
export type LazyTypePredicate<T extends readonly unknown[], S> = (
  value: DeferredCallbackValue<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
) => value is S;

/**
 * The callback for each enumerable string-keyed entry of an object, the ones
 * `Object.entries` lists.
 */
export type ObjectCallback<T = object, R = unknown> = (
  value: EnumerableStringKeyedValueOf<T>,
  key: EnumerableStringKeyOf<T>,
  data: T,
) => R;

/**
 * `ObjectCallback` as a type predicate.
 */
export type ObjectTypePredicate<
  T,
  S extends EnumerableStringKeyedValueOf<T>,
> = (
  value: EnumerableStringKeyedValueOf<T>,
  key: EnumerableStringKeyOf<T>,
  data: T,
) => value is S;

type DeferredCallbackValue<T extends readonly unknown[]> =
  // Stays deferred while `T` is a type parameter, so a type predicate isn't
  // limited to the item types: it can narrow to a supertype or a disjoint
  // type. The other callbacks share it so that every overload types an inline
  // callback the same way.
  (T extends unknown ? CallbackValue<T>[] : never)[number];

type CallbackValue<T extends readonly unknown[]> =
  TupleParts<T>["optional"] extends readonly []
    ? // For optional items TypeScript adds `undefined` to `T[number]` although
      // it isn't actually a valid value of the tuple.
      T[number]
    : ItemOf<T>;
