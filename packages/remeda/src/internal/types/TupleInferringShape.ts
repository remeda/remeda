/**
 * A constraint for a type parameter `T` whose items must all be `Item`s, that
 * makes TypeScript infer an array literal argument as a tuple and accepts
 * tuples with optional items (`[1, 2?]`). `T` constrains itself through it:
 * `T extends TupleInferringShape<T, number>`.
 *
 * Use it when the result's type depends on the argument's tuple shape and the
 * items are constrained to a type. An array of `Item` rejects tuples with
 * optional items, because TypeScript reads an optional item as possibly
 * `undefined`, which isn't an `Item`; this type checks each of `T`'s positions
 * against `Item` instead, so it needs `T`. When the items aren't constrained,
 * use `TupleInferringArray`, which accepts optional items because `undefined`
 * is `unknown`.
 *
 * @example
 *   function mean<T extends TupleInferringShape<T, number>>(data: T): Mean<T>;
 * @see `TupleInferringArray`
 */
export type TupleInferringShape<T, Item> =
  // Arrays with properties besides their items (tagged arrays, interfaces and
  // classes that extend an array), which the mapping below turns into items,
  // and type parameters constrained to an array of `Item`, which TypeScript
  // doesn't always match against the mapping.
  | readonly Item[]
  // Mapping `T` keeps its optional items optional. The array keeps out
  // non-array objects, and is also what keeps inference on tuples.
  | (readonly unknown[] & { readonly [Index in keyof T]: Item })
  // The empty tuple member is what switches inference to tuples.
  | readonly [];
