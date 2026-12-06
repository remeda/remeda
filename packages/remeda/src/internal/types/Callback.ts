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
  value: PredicateValue<T>,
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
  value: ItemOf<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
) => R;

/**
 * `LazyCallback` as a type predicate.
 */
export type LazyTypePredicate<T extends readonly unknown[], S> = (
  value: PredicateValue<T>,
  index: number,
  data: Readonly<NonEmptyPrefix<T>>,
) => value is S;

/**
 * `ItemOf<T>` as an indexed access into a generic array. TypeScript checks a
 * type predicate against the constraint of its parameter's type, which for
 * this indexed access is `unknown`, so the predicate can narrow to any type,
 * including types that aren't items (supertypes, disjoint types).
 */
type PredicateValue<T extends readonly unknown[]> =
  // The conditional keeps the array generic while `T` is.
  (T extends unknown
    ? // `T[number]` resolves even while an array's items are a type parameter
      // (`readonly Item[]` in a generic function), which the data-last
      // overloads need to type an inline callback there. On a tuple with both
      // optional items and rest items it also includes `undefined`.
      (number extends T["length"] ? T[number] : ItemOf<T>)[]
    : never)[number];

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
