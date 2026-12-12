import type { PartialArray } from "./PartialArray";
import type { Prefixes } from "./Prefixes";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible prefix shapes of `T` like `Prefixes`, but packs the
 * prefixes of a tuple without a rest item into a single tuple with all its
 * items optional.
 *
 * @example
 *   PackedPrefixes<[1, 2, 3]>; // => [1?, 2?, 3?]
 *   PackedPrefixes<[string, number?]>; // => [string?, number?]
 *   PackedPrefixes<[string, ...number[]]>; // => [] | [string, ...number[]]
 * @see `take`
 */
export type PackedPrefixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? number extends T["length"]
      ? // TypeScript can't make the rest item, or the items after it, optional
        // (a mapping adds `undefined` to them instead), so their prefixes
        // can't be packed into one tuple.
        Prefixes<T>
      : { -readonly [I in keyof T]?: T[I] } extends infer Packed extends
            readonly unknown[]
        ? // Tuples set of prefixes is equivalent to making all their items
          // optional.
          Packed
        : // Tagged tuples (intersections with a tuple): mapping them results
          // in an object, but their parts see through the intersection.
          PartialArray<
            [...TupleParts<T>["required"], ...TupleParts<T>["optional"]]
          >
    : never;
