import type { IsEqual } from "type-fest";
import type { NormalizedUnion } from "./NormalizedUnion";
import type { RestItemsOf } from "./RestItemsOf";
import type { TupleParts } from "./TupleParts";

/**
 * Computes all possible prefix shapes of `T` from the empty tuple to `T`
 * itself.
 *
 * @example
 *   Prefixes<[1, 2, 3]>; // => [1, 2, 3] | [1, 2] | [1] | []
 *   Prefixes<[string, number?]>; // => [string, number] | [string] | []
 * @see `take`
 */
export type Prefixes<T extends readonly unknown[]> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? PrefixesFromParts<
        // A prefix can only end after an optional item when that item is
        // present, so it's required in that prefix; when it isn't, the prefix
        // ends before it. Rest items only come after all the optional items
        // are present, so we can treat the required and optional prefixes as
        // a single fixed one.
        [...TupleParts<T>["required"], ...TupleParts<T>["optional"]],
        RestItemsOf<T>,
        TupleParts<T>["suffix"]
      >
    : never;

// Each step adds the prefix ending before the first remaining item.
type PrefixesFromParts<
  Required,
  RestItems extends readonly unknown[] = [],
  Suffix = [],
> = Required extends readonly [infer Head, ...infer Rest]
  ? // We build the prefixes from the end backwards, so we first peel every
    // fixed item recursively.
    PrefixesFromParts<
      Rest,
      RestItems,
      Suffix
    > extends infer RestPrefixes extends unknown[]
    ? [IsEqual<Head[], RestItems>, RestItems] extends [true, RestPrefixes]
      ? // So `[] | [Head, ...RestItems]` is `RestItems` spelled out, which
        // would make the prefixes of non-empty arrays harder to read.
        // `RestItems` covers every prefix except those ending inside the
        // suffix.
        NormalizedUnion<RestItems, [] | [Head, ...RestPrefixes]>
      : // The empty tuple is always a prefix of `T`, and every other prefix
        // starts with `Head`.
        [] | [Head, ...RestPrefixes]
    : never
  : RestItems extends readonly []
    ? // At this point the input doesn't have a fixed prefix, and now we also
      // know it doesn't have a rest item, and therefore also no suffix
      // (because those only come after a rest item), so the input must be the
      // empty tuple whose only prefix is itself.
      []
    : // Our input is an array with a (possibly empty) suffix.
      NormalizedUnion<
        // Already one of the prefixes below; as the base it also drops those
        // it covers (e.g., `[...number[], 1]`).
        RestItems,
        // Each prefix is a run of the rest items followed by a prefix of
        // `Suffix`; the empty one covers the prefixes ending inside the rest
        // items.
        [...RestItems, ...PrefixesFromParts<Suffix>]
      >;
