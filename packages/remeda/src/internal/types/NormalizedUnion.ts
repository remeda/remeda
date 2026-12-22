/**
 * Add to `Base` only the union members of `Added` that aren't assignable to it
 * (e.g., `[number, ...number[]]` is dropped because it's assignable to
 * `number[]`).
 *
 * @example
 *   NormalizedUnion<number[], [number, ...number[]] | [string]>;
 *   // => number[] | [string]
 */
export type NormalizedUnion<Base, Added> =
  | Base
  // `Exclude` forces TypeScript to check which of `Added`'s union members
  // aren't already satisfied by `Base` so it can exclude them from the result.
  | Exclude<Added, Base>;
