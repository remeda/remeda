import type { ExpandedOptionals } from "./ExpandedOptionals";

/**
 * Fixing the built-in `[...Left, ...Right]` type to also support optional items
 * in `Left`.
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
  ? // We re-spread `Left` to remove any readonly-ness.
    [...Left]
  : // We distribute the array type to support unions of arrays/tuples.
    Left extends unknown
    ? [
        ...ExpandedOptionals<Left>,
        // Optional items keep track of which items are present only when the
        // items before them are fixed.
        ...(number extends Left["length"] ? ExpandedOptionals<Right> : Right),
      ]
    : never;
