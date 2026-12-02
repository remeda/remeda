/**
 * The valid indices of a tuple, as a union of numeric literals; `number` for
 * arrays of unknown length.
 *
 * Based on type-fest's `ArrayIndices`.
 */
export type ArrayIndices<T extends readonly unknown[]> = T extends unknown
  ? number extends T["length"]
    ? number
    : // A tuple's own numeric keys are its indices, as strings.
      keyof T & `${number}` extends infer Key
      ? Key extends `${infer Index extends number}`
        ? Index
        : never
      : never
  : never;
