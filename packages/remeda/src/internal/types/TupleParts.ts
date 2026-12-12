import type { TupleOf } from "type-fest";

/**
 * Takes a tuple and returns the types that make up its parts. These parts
 * follow TypeScript's only supported format for arrays/tuples:
 * [<required>, <optional>, ...<item>[], <suffix>].
 *
 * The parts are:
 * - `required`: A fixed tuple of the required items at the start of the tuple.
 * - `optional`: A fixed tuple of the optional items that follow `required`,
 *   without the optional modifier (`[string?]` is `[string]`); wrap it with
 *   `PartialArray` to add it back.
 * - `item`: The type of the rest element's items: a single type, not a tuple;
 *   `never` when there is no rest element. Use `RestItemsOf` to spread the rest
 *   items into a new tuple.
 * - `suffix`: A fixed tuple of the required items after the rest element.
 *
 * Each tuple part is `[]` when the tuple doesn't have that part.
 *
 * TypeScript only allows a suffix after a rest element, and not together with
 * optional items, so there are only 10 possible shapes for tuples:
 *   1.  Empty Tuples (none): `[]`.
 *   2.  Fixed Tuples (required): `[string, number]`.
 *   3.  Optional Tuples (optional): `[string?, number?]`.
 *   4.  Mixed Tuples (required, optional): `[string, number?]`.
 *   5.  Arrays (item): `string[]`.
 *   6.  Fixed-Prefix Arrays (required, item): `[string, ...number[]]`.
 *   7.  Optional-Prefix Arrays (optional, item): `[string?, ...number[]]`.
 *   8.  Mixed-Prefix Arrays (required, optional, item): `[string, number?, ...boolean[]]`.
 *   9.  Fixed-Suffix Arrays (item, suffix): `[...string[], number]`.
 *   10. Fixed-Elements Arrays (required, item, suffix): `[string, ...number[], boolean]`.
 *
 * @example [
 *   ...TupleParts<T>["required"],
 *   ...PartialArray<TupleParts<T>["optional"]>,
 *   ...RestItemsOf<T>,
 *   ...TupleParts<T>["suffix"],
 * ].
 */
export type TupleParts<T extends readonly unknown[]> =
  // Inferring the items also unwraps tuples that TypeScript otherwise keeps
  // wrapped, like `NoInfer<T>` in a type predicate.
  T extends readonly [...infer Items]
    ? number extends T["length"]
      ? // Arrays types (shapes 5-10), including intersection or interfaces.
        [Items] extends [T]
        ? // Simple array shapes.
          ArrayParts<T>
        : // Intersections (e.g., a tagged array), and interfaces that extend
          // an array (e.g., `RegExpMatchArray`): TypeScript infers `unknown[]`
          // for their items.
          {
            // Only the first item of an array that TypeScript can't infer
            // whole is still inferred, when it's required.
            required: T extends readonly [infer Item, ...unknown[]]
              ? [Item]
              : [];
            optional: [];
            // The other items are typed as any of the array's items.
            item: T[number];
            // The suffix only keeps whether there is one.
            suffix: T extends readonly [...unknown[], unknown]
              ? [T[number]]
              : [];
          }
      : // Fixed tuples (shapes 1-4), including intersection or interfaces.
        number extends Items["length"]
        ? // Intersections (e.g., a tagged tuple) and interfaces that extend
          // one: TypeScript infers `unknown[]` for their items, but their
          // length is still fixed.
          IntersectionParts<T>
        : // Simple tuple shapes.
          T extends Required<T>
          ? // A (possibly empty) fixed tuple (shapes 1-2).
            { required: Items; optional: []; item: never; suffix: [] }
          : // With optional items (shapes 3-4).
            StrictRequired<Items> extends readonly [
                ...ShortestLength<Items>,
                ...infer OptionalItems,
              ]
            ? {
                required: ItemsAt<Items, ShortestLength<Items>>;
                optional: OptionalItems;
                item: never;
                suffix: [];
              }
            : // The items always start with as many items as the shortest
              // length, so this branch should be unreachable.
              never
    : never;

// Build the tuple parts for array shapes (5-10). We assume that `T` is already
// narrowed and checked to a single (non-union) tuple with a rest item.
type ArrayParts<
  T extends readonly unknown[],
  Required extends readonly unknown[] = [],
> = T extends readonly [infer Head, ...infer Remaining]
  ? // Strip out the required items from the prefix.
    ArrayParts<Remaining, [...Required, Head]>
  : ArraySuffixParts<T, Required>;

// Build the tuple parts for array shapes (5, 7, and 9). We assume that `T` is
// already narrowed and checked to a single (non-union) tuple with a rest item.
type ArraySuffixParts<
  T extends readonly unknown[],
  Required,
  Suffix extends readonly unknown[] = [],
> = T extends readonly [...infer Remaining, infer Tail]
  ? // Strip out the suffix items.
    ArraySuffixParts<Remaining, Required, [Tail, ...Suffix]>
  : ArrayOptionalParts<T, Required, Suffix>;

// Build the tuple parts for array shapes (5 and 7). We assume that `T` is
// already narrowed and checked to a single (non-union) tuple with a rest item.
type ArrayOptionalParts<
  T extends readonly unknown[],
  Required,
  Suffix,
  Optional extends readonly unknown[] = [],
  // Don't infer the head yet: for arrays of TypeScript's internal `missing`
  // type, TypeScript strips `missing` from an inferred optional element but
  // not from the array's items, so the array would fail to match. Inferring
  // is safe once we know the head is an optional tuple element.
  // @see `$missingPropertyType`
> = T extends readonly [unknown?, ...infer Remaining]
  ? T[number][] extends Remaining
    ? // Only simple arrays (shape 5) can have their first optional item removed
      // and still extend the remaining shape. At this point our input has been
      // fully processed and we can return all accumulated parts.
      {
        required: Required;
        optional: Optional;
        item: T[number];
        suffix: Suffix;
      }
    : T extends readonly [(infer Head)?, ...unknown[]]
      ? // Strip out the optional items.
        ArrayOptionalParts<Remaining, Required, Suffix, [...Optional, Head]>
      : // We already know `T` extends this shape, we just wanted to infer the
        // type of the optional part, so this branch should be unreachable.
        never
  : // We assume that `T` is a simple array with an optional part (that might
    // be empty); it should always extend the optional shape above, making this
    // branch unreachable.
    never;

// TypeScript infers `unknown[]` for an intersection with a tuple (e.g., a
// tagged tuple), but its length and the item at each index still resolve, so
// the parts are read from them: the items up to its shortest length are
// required, the rest are optional.
type IntersectionParts<
  T extends readonly unknown[],
  Lengths extends readonly unknown[] = TupleOf<T["length"]>,
  // TODO [>2]: The array constraint lets the items be spread below; TypeScript 5.3 and earlier can't derive one from the mapped type.
  RequiredItems extends readonly unknown[] = ItemsAt<T, ShortestOf<Lengths>>,
> =
  // Reading an optional item adds `undefined` to its type, unless it's read
  // through `Required`.
  ItemsAt<Required<T>, LongestOf<Lengths>> extends readonly [
    ...RequiredItems,
    ...infer OptionalItems extends readonly T[number][],
  ]
    ? {
        required: RequiredItems;
        optional: OptionalItems;
        item: never;
        suffix: [];
      }
    : never;

// The shortest tuple in a union of tuples of `unknown` items: all the tuples
// start with its items.
type ShortestOf<
  Tuples extends readonly unknown[],
  All extends readonly unknown[] = Tuples,
> = Tuples extends unknown
  ? [All] extends [readonly [...Tuples, ...unknown[]]]
    ? Tuples
    : never
  : never;

// The longest tuple in a union of tuples of `unknown` items: none of the tuples
// has more items.
type LongestOf<
  Tuples extends readonly unknown[],
  All extends readonly unknown[] = Tuples,
> = Tuples extends unknown
  ? [Extract<All, readonly [...Tuples, unknown, ...unknown[]]>] extends [never]
    ? Tuples
    : never
  : never;

// A stricter version of the built-in `Required` where optional items keep
// their type exactly as declared (e.g., `[a?: string | undefined]` results in
// `[string | undefined]`). We assume that `T` is a tuple without a rest item.
type StrictRequired<T extends readonly unknown[]> = UnwrappedItems<{
  // Removing the optional modifier (`-?`) also strips `undefined` from an item
  // that declares it, so each item is wrapped in a tuple that the modifier
  // leaves alone.
  [Index in keyof T]-?: T extends Readonly<Partial<Record<Index, infer Item>>>
    ? // Reading an optional item adds `undefined` to its type, inferring it
      // doesn't.
      [Item]
    : never;
}>;

// Undo the wrapping of each item of `StrictRequired`.
type UnwrappedItems<T> = {
  [Index in keyof T]: T[Index] extends readonly [infer Item] ? Item : never;
};

// A tuple of `unknown` items as long as the shortest of `T`'s lengths: growing
// it one item at a time reaches that length first.
type ShortestLength<
  T extends readonly unknown[],
  Counter extends readonly unknown[] = [],
> = Counter["length"] extends T["length"]
  ? Counter
  : ShortestLength<T, [...Counter, unknown]>;

// The items of `T` at each index of the tuple `Indices`. A mapped type only
// keeps the shape of a tuple it maps through a type parameter, so `Indices` is
// one.
type ItemsAt<T, Indices> = {
  [Index in keyof Indices]: T[Index & keyof T];
};
