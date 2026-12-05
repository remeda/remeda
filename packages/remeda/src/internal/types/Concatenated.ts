import type { WithoutOptionalItems } from "./WithoutOptionalItems";

/**
 * The array made of the items of `Left` followed by the items of `Right`.
 * Unlike spreading both (`[...Left, ...Right]`), it keeps each item at the
 * positions it can be in when `Left` has optional items or rest items.
 *
 * @example
 *   Concatenated<[1?, 2?], ["a"]>; // => ["a"] | [1, "a"] | [1, 2, "a"]
 *   Concatenated<string[], [1?]>; // => string[] | [...string[], 1]
 *   Concatenated<[1, 2], ["a"?]>; // => [1, 2, "a"?]
 */
export type Concatenated<
  Left extends readonly unknown[],
  Right extends readonly unknown[],
> = Right extends readonly []
  ? [...Left]
  : // We distribute the array type to support unions of arrays/tuples.
    Left extends unknown
    ? [
        ...WithoutOptionalItems<Left>,
        // Optional items keep track of which items are present only when the
        // items before them are fixed.
        ...(number extends Left["length"]
          ? WithoutOptionalItems<Right>
          : Right),
      ]
    : never;
