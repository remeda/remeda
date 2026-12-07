import type { ItemOf } from "./ItemOf";
import type { TupleParts } from "./TupleParts";

/**
 * The result of a function that takes T and returns all of its items back in a
 * new order (e.g., sorting or shuffling), without dropping or mutating any of
 * them. Any item can end up in any slot, but T's length constraints are kept.
 *
 * @see `ArrayOfItems` which works for utilities which can also drop items.
 */
export type ReorderedArray<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? undefined extends T[number]
      ? // Only arrays whose items include `undefined` can have optional items,
        // so the others skip the checks for them.
        number extends T["length"]
        ? // Only a rest element covers optional items: in a fixed tuple they
          // encode its possible lengths. Wrapping `T` keeps `any` from
          // resolving to both branches.
          [T] extends [Required<T>]
          ? SameShape<T, T[number]>
          : // Any item can end up in any slot, so the rest element already
            // covers the optional items before it; mapping them would leave a
            // redundant optional slot for each.
            [
              ...SameShape<TupleParts<T>["required"], RelatableItemOf<T>>,
              ...RelatableItemOf<T>[],
            ]
        : SameShape<T, RelatableItemOf<T>>
      : // Without optional items, `T[number]` is already exact.
        SameShape<T, T[number]>
    : never;

// The item type is a parameter instead of being read from `T` inside the
// template: TypeScript can instantiate the template for a rest element with `T`
// bound to just the rest array, typing that element by the rest items alone.
type SameShape<T extends readonly unknown[], Item> = {
  -readonly [P in keyof T]: Item;
};

// `ItemOf<T>`, taken out of `T[number]` so that TypeScript can still relate it
// to the items of a `T` that is generic (e.g., inside a generic function).
type RelatableItemOf<T extends readonly unknown[]> = Extract<
  T[number],
  ItemOf<T>
>;
