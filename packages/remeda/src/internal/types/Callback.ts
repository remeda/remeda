import type { EnumerableStringKeyOf } from "./EnumerableStringKeyOf";
import type { EnumerableStringKeyedValueOf } from "./EnumerableStringKeyedValueOf";
import type { ItemOf } from "./ItemOf";
import type { NonEmptyPrefix } from "./NonEmptyPrefix";

/**
 * The callback the native array methods take.
 */
export type ArrayCallback<
  T extends readonly unknown[] = readonly unknown[],
  R = unknown,
> = (value: ItemOf<T>, index: number, data: T) => R;

/**
 * `ArrayCallback` as a type predicate; TypeScript has no
 * `ArrayCallback<T, is S>` syntax.
 */
export type ArrayTypePredicate<T extends readonly unknown[], S> = (
  value: ItemOf<T>,
  index: number,
  data: T,
  // @ts-expect-error [ts2677] -- `S` is inferred from the caller's type predicate, which
  // TypeScript already checks against the item type where it's written.
) => value is S;

/**
 * `ArrayCallback` for the data-last overloads of lazy utilities: `pipe` might
 * hand them only a prefix of the input.
 *
 * @see NonEmptyPrefix
 */
export type LazyCallback<T extends readonly unknown[], R = unknown> = (
  value: ItemOf<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
) => R;

/**
 * `LazyCallback` as a type predicate.
 */
export type LazyTypePredicate<T extends readonly unknown[], S> = (
  value: ItemOf<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
  // @ts-expect-error [ts2677] -- `S` is inferred from the caller's type predicate, which
  // TypeScript already checks against the item type where it's written.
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
