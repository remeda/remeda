import { SKIP_ITEM } from "./internal/lazyControl";
import type { LazyEvaluator } from "./internal/lazyEvaluator";
import { purryWithLazy2 } from "./internal/purryWithLazyByArity";
import type { IsNever } from "type-fest";
import type { ArrayOfItems } from "./internal/types/ArrayOfItems";

type SharingTypes<
  T extends readonly unknown[],
  Other extends readonly unknown[],
> =
  IsNever<
    Extract<Other[number], T[number]> | Extract<T[number], Other[number]>
  > extends true
    ? IsNever<T[number]> extends true
      ? // Data without items has nothing to exclude, whatever the values are.
        unknown
      : // Values that share no type with the items can't exclude any of them.
        never
    : unknown;

/**
 * Excludes the values from `other` array. The output maintains the same order
 * as the input. The inputs are treated as multi-sets/bags (multiple copies of
 * items are treated as unique items).
 *
 * @param data - The input items.
 * @param other - The values to exclude.
 * @signature
 *    difference(data, other)
 * @example
 *    difference([1, 2, 3, 4], [2, 5, 3]); // => [1, 4]
 *    difference([1, 1, 2, 2], [1]); // => [1, 2, 2]
 * @dataFirst
 * @lazy
 * @category Array
 */
export function difference<T extends readonly unknown[]>(
  data: T,
  other: readonly T[number][],
): ArrayOfItems<T>;

export function difference<
  T extends readonly unknown[],
  // When the values aren't all items we infer them on their own, and only
  // require them to share a type with the items.
  Other extends readonly unknown[],
>(
  data: T,
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- `Other` is readonly and `SharingTypes` is `unknown` or `never`; the rule doesn't resolve the conditional type (suspected typescript-eslint limitation).
  other: Other & SharingTypes<T, Other>,
): ArrayOfItems<T>;

/**
 * Excludes the values from `other` array. The output maintains the same order
 * as the input. The inputs are treated as multi-sets/bags (multiple copies of
 * items are treated as unique items).
 *
 * @param other - The values to exclude.
 * @signature
 *    difference(other)(data)
 * @example
 *    pipe([1, 2, 3, 4], difference([2, 5, 3])); // => [1, 4]
 *    pipe([1, 1, 2, 2], difference([1])); // => [1, 2, 2]
 * @dataLast
 * @lazy
 * @category Array
 */
export function difference<T extends readonly unknown[] = never>(
  // We first try to infer T through the callback to allow the type to be pulled
  // from the call site it is used in (like `pipe`).
  other: readonly NoInfer<T[number]>[],
): (data: T) => ArrayOfItems<T>;

export function difference<Other extends readonly unknown[]>(
  // Otherwise we allow `Other` to be inferred directly from the operand.
  other: Other,
): <T extends readonly unknown[]>(
  // The values don't have to be items, they only need to share a type with
  // them.
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- `T` is readonly and `SharingTypes` is `unknown` or `never`; the rule doesn't resolve the conditional type (suspected typescript-eslint limitation).
  data: T & SharingTypes<T, Other>,
) => ArrayOfItems<T>;

export function difference(
  dataOrOther: readonly unknown[],
  other?: readonly unknown[],
): unknown {
  return purryWithLazy2(
    differenceImplementation,
    lazyImplementation,
    arguments.length,
    dataOrOther,
    other,
  );
}

function differenceImplementation<T>(
  data: readonly T[],
  other: readonly T[],
): T[] {
  // Each copy in `other` excludes a single occurrence from `data`, so the map
  // counts the copies that are still unused.
  const remaining = new Map<T, number>();
  for (const value of other) {
    remaining.set(value, (remaining.get(value) ?? 0) + 1);
  }

  const result: T[] = [];
  for (const value of data) {
    const copies = remaining.get(value);
    if (copies === undefined || copies === 0) {
      result.push(value);
    } else {
      remaining.set(value, copies - 1);
    }
  }
  return result;
}

function lazyImplementation<T>(other: readonly T[]): LazyEvaluator<T> {
  if (other.length === 0) {
    return (value) => value;
  }

  // We need to build a more efficient data structure that would allow us to
  // keep track of the number of times we've seen a value in the other array.
  const remaining = new Map<T, number>();
  for (const value of other) {
    remaining.set(value, (remaining.get(value) ?? 0) + 1);
  }

  return (value) => {
    const copies = remaining.get(value);

    if (copies === undefined || copies === 0) {
      // The item is either not part of the other array or we've dropped enough
      // copies of it so we return it.
      return value;
    }

    // The item is equal to an item in the other array and there are still
    // copies of it to "account" for so we skip this one and remove it from our
    // ongoing tally.
    remaining.set(value, copies - 1);
    return SKIP_ITEM;
  };
}
