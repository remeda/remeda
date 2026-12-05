/**
 * `TupleInferringArray<Item>` for a constraint that references the type
 * parameter it constrains (`T extends TupleInferringShape<T, number>`). It
 * also accepts tuples with optional items (`[1?, 2?]`), which TypeScript
 * doesn't consider arrays of their item type because it reads an optional
 * item as possibly `undefined`.
 */
export type TupleInferringShape<T, Item> =
  // Mapping `T` keeps its optional items optional. The array keeps out
  // non-array objects, and is also what keeps inference on tuples.
  | (readonly unknown[] & { readonly [Index in keyof T]: Item })
  // The empty tuple member is what switches inference to tuples.
  | readonly [];
