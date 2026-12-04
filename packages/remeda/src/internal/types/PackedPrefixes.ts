import type { PartialArray } from "./PartialArray";
import type { Prefixes } from "./Prefixes";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible prefix shapes of `T` like `Prefixes`, but packs the
 * prefixes of a fixed tuple into a single tuple with all its items optional.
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
      ? Prefixes<T>
      : // When the tuple doesn't have a rest item, its set of prefixes is
        // equivalent to making all its items optional.
        T extends Required<T>
        ? PackedParts<T>
        : { -readonly [I in keyof T]?: T[I] } extends infer Packed extends
              readonly unknown[]
          ? Packed
          : // Mapping an intersection with a tuple (e.g., a tagged tuple)
            // results in an object, but its parts see through it.
            PackedParts<T>
    : never;

type PackedParts<T extends readonly unknown[]> = PartialArray<
  [...TupleParts<T>["required"], ...TupleParts<T>["optional"]]
>;
