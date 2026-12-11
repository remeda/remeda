import type { TupleOf } from "type-fest";
import type { RemedaTypeError } from "./RemedaTypeError";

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
      ? // Arrays and tuples with a rest element (shapes 5-10), including
        // intersection or interfaces.
        [Items] extends [T]
        ? // Arrays and tuples with a rest element.
          ArrayParts<T>
        : // Intersections with an array or with a tuple with a rest element
          // (e.g., a tagged array), and interfaces that extend an array
          // (e.g., `RegExpMatchArray`): TypeScript infers `unknown[]` for
          // their items.
          {
            // Only the first item of an array that TypeScript can't infer
            // whole is still inferred, when it's required. The other items are
            // typed as any of the array's items, and the suffix only keeps
            // whether there is one.
            required: T extends readonly [infer Item, ...unknown[]]
              ? [Item]
              : [];
            optional: [];
            item: T[number];
            suffix: T extends readonly [...unknown[], unknown]
              ? [T[number]]
              : [];
          }
      : // Fixed tuples (shapes 1-4), including intersection or interfaces.
        number extends Items["length"]
        ? // Intersections with a fixed tuple (e.g., a tagged tuple) and
          // interfaces that extend one: TypeScript infers `unknown[]` for their
          // items, but their length is still fixed.
          IntersectionParts<T>
        : // Fixed tuples.
          T extends Required<T>
          ? {
              // A fixed tuple without optional items is all required items, so
              // it's taken whole: walking it item by item hits TypeScript's
              // recursion limit on tuples longer than 1000 items.
              required: Items;
              optional: [];
              item: never;
              suffix: [];
            }
          : // Fixed tuples with optional items (shapes 3-4).
            FixedTupleParts<Items>
    : never;

// The parts of an array are taken in three walks, one per kind of item, so that
// each item is only matched against the pattern for its own kind: the required
// items at the start, then the required items at the end, then the optional
// items.
type ArrayParts<
  T extends readonly unknown[],
  Required extends readonly unknown[] = [],
> = T extends readonly [infer Head, ...infer Remaining]
  ? ArrayParts<Remaining, [...Required, Head]>
  : ArraySuffixParts<T, Required>;

type ArraySuffixParts<
  T extends readonly unknown[],
  Required,
  Suffix extends readonly unknown[] = [],
> = T extends readonly [...infer Remaining, infer Tail]
  ? ArraySuffixParts<Remaining, Required, [Tail, ...Suffix]>
  : ArrayOptionalParts<T, Required, Suffix>;

// TypeScript doesn't allow optional items in a tuple with a suffix, so the
// items left at the start of the array are optional.
type ArrayOptionalParts<
  T extends readonly unknown[],
  Required,
  Suffix,
  Optional extends readonly unknown[] = [],
> =
  // Don't infer the head yet: for arrays of TypeScript's internal `missing`
  // type, TypeScript strips `missing` from an inferred optional element but
  // not from the array's items, so the array would fail to match. Inferring is
  // safe once we know the head is an optional tuple element.
  // @see `$missingPropertyType`
  T extends readonly [unknown?, ...infer Remaining]
    ? // An array matches with itself as the remaining items, so when
      // `Remaining` can hold all of T's items, only the rest items are left.
      T[number][] extends Remaining
      ? {
          required: Required;
          optional: Optional;
          item: T[number];
          suffix: Suffix;
        }
      : T extends readonly [(infer Head)?, ...unknown[]]
        ? ArrayOptionalParts<Remaining, Required, Suffix, [...Optional, Head]>
        : RemedaTypeError<
            "TupleParts",
            "Could not infer optional tuple element",
            { type: never; metadata: T }
          >
    : never;

// TypeScript infers `unknown[]` for an intersection with a tuple (e.g., a
// tagged tuple), but its length and the item at each index still resolve, so
// the parts are read from them: the items up to its shortest length are
// required, the rest are optional.
type IntersectionParts<
  T extends readonly unknown[],
  Lengths extends readonly unknown[] = TupleOf<T["length"]>,
> =
  // TODO [>2]: The array constraint lets the items be spread below; TypeScript
  // 5.3 and earlier can't derive one from the mapped type.
  ItemsAt<T, ShortestOf<Lengths>> extends infer RequiredItems extends
    readonly unknown[]
    ? // Reading an optional item adds `undefined` to its type, unless it's read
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
      : never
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

// A fixed tuple with optional items is split at its shortest length: the items
// before it are required, the rest are optional. Reading all the items in one
// pass keeps the cost linear in the tuple's length.
type FixedTupleParts<
  T extends readonly unknown[],
  Items extends readonly unknown[] = ExactItems<T>,
  Shortest extends readonly unknown[] = ShortestLength<T>,
> = Items extends readonly [...Shortest, ...infer OptionalItems]
  ? {
      required: ItemsAt<Items, Shortest>;
      optional: OptionalItems;
      item: never;
      suffix: [];
    }
  : never;

// The items of a fixed tuple, all required, each typed as declared. Removing
// the optional modifier (`-?`) also strips `undefined` from an optional item
// that declares it, so each item is inferred on its own and wrapped in a tuple
// that the modifier leaves alone.
type ExactItems<T extends readonly unknown[]> = UnwrappedItems<{
  [Index in keyof T]-?: T extends Readonly<Partial<Record<Index, infer Item>>>
    ? [Item]
    : never;
}>;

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
type ItemsAt<T, Indices extends readonly unknown[]> = {
  [Index in keyof Indices]: T[Index & keyof T];
};
