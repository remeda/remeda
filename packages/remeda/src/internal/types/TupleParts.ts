import type { Simplify, TupleOf } from "type-fest";
import type { RemedaTypeError } from "./RemedaTypeError";

/**
 * Takes a tuple and returns the types that make up its parts. These parts
 * follow TypeScript's only supported format for arrays/tuples:
 * [<required>, <optional>, ...<rest>[], <suffix>].
 *
 * There are some limitations to what shapes TypeScript supports:
 * tuples can only have a suffix if they also have a non-never rest element,
 * **and** tuples cannot have both an optional part and a suffix; this means
 * there are only 10 possible shapes for tuples:
 *   1.  Empty Tuples: `[]`.
 *   2.  Fixed Tuples: `[string, number]`.
 *   3.  Optional Tuples: `[string?, number?]`.
 *   4.  Mixed Tuples: `[string, number?]`.
 *   5.  Arrays: `string[]`.
 *   6.  Fixed-Prefix Arrays: `[string, ...string[]]`.
 *   7.  Optional-Prefix Arrays: `[number?, ...boolean[]]`.
 *   8.  Mixed-Prefix Arrays: `[string, number?, ...boolean[]]`.
 *   9.  Fixed-Suffix Arrays: `[...string[], string]`.
 *   10. Fixed-Elements Arrays: `[string, ...string[], string]`.
 *
 * @example [
 *   ...TupleParts<T>["required"],
 *   ...PartialArray<TupleParts<T>["optional"]>,
 *   ...RestItemsOf<T>,
 *   ...TupleParts<T>["suffix"],
 * ].
 */
export type TupleParts<T extends readonly unknown[]> =
  number extends T["length"]
    ? TuplePartsByItem<T>
    : // Inferring the items also unwraps tuples that TypeScript otherwise
      // keeps wrapped, like `NoInfer<T>` in a type predicate.
      T extends readonly [...infer Items]
      ? number extends Items["length"]
        ? IntersectionParts<T>
        : // A fixed tuple without optional items is all required items, so
          // it's taken whole: walking it item by item hits TypeScript's
          // recursion limit on tuples longer than 1000 items.
          T extends Required<T>
          ? { required: Items; optional: []; item: never; suffix: [] }
          : TuplePartsByItem<T>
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

// The items of `T` at each index of the tuple `Indices`. A mapped type only
// keeps the shape of a tuple it maps through a type parameter, so `Indices` is
// one.
type ItemsAt<T, Indices extends readonly unknown[]> = {
  [Index in keyof Indices]: T[Index & keyof T];
};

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

type TuplePartsByItem<
  T extends readonly unknown[],
  Prefix extends readonly unknown[] = [],
> = T extends readonly [infer Head, ...infer Tail]
  ? // The first step to building the tuple parts is to remove the extract (and
    // remove) the required prefix from the tuple.
    TuplePartsByItem<Tail, [...Prefix, Head]>
  : // We wrap everything with `Simplify` to flatten all the intersections we
    // use to construct the type.
    Simplify<
      {
        /**
         * A fixed tuple that defines the part of the tuple where all its
         * elements are required. This will always be the first part of the
         * tuple and will never contain any optional or rest elements. When the
         * array doesn't have a required part this will be an empty tuple
         * (`[]`).
         */
        required: Prefix;
      } & TuplePartsWithoutRequired<T>
    >;

// This is an internal type and assumes that the tuple has no required prefix!
type TuplePartsWithoutRequired<
  T extends readonly unknown[],
  Suffix extends readonly unknown[] = [],
> = T extends readonly [...infer Head, infer Tail]
  ? // Our tuple has no required prefix, now we extract (and remove) the
    // required suffix from the tuple.
    TuplePartsWithoutRequired<Head, [Tail, ...Suffix]>
  : (Suffix extends readonly []
      ? // By definition the tuple can only have an optional part when the
        // suffix is *empty*.
        TuplePartsWithoutFixed<T>
      : // When the suffix is not empty we can skip the optional part and go
        // directly to the rest part.
        { optional: [] } & TuplePartsRest<T>) & {
      /**
       * A *fixed* tuple that defines the part of a tuple **after** a non-never
       * rest parameter. These could never be optional elements, and could
       * never contain another rest element. When the array doesn't have a
       * required part this will be an empty tuple (`[]`).
       */
      suffix: Suffix;
    };

// This is an internal type and assumes that the tuple has no required parts
// (neither prefix nor suffix).
type TuplePartsWithoutFixed<
  T extends readonly unknown[],
  Optional extends readonly unknown[] = [],
> =
  // Don't infer the head yet: for arrays of TypeScript's internal `missing`
  // type, TypeScript strips `missing` from an inferred optional element but
  // not from the array's items, so the array would fail to match. Inferring is
  // safe once we know the head is an optional tuple element.
  // @see `$missingPropertyType`
  T extends readonly [unknown?, ...infer Tail]
    ? // Arrays match with themselves as the tail, and the empty tuple matches
      // with `unknown[]`; either way all of T's items fit in the tail, which
      // means there are no optional elements left to extract.
      T[number][] extends Tail
      ? {
          /**
           * A *fixed* tuple that defines the part of a tuple where all its
           * elements are suffixed with the optional operator (`?`); but with
           * the optional operator removed (e.g. `[string?]` would be
           * represented as `[string]`). These elements can only follow the
           * `required` part (which could be empty).
           * To add the optional operator back, wrap the result with the
           * `PartialArray` type.
           * When the array doesn't have a required part this will be an empty
           * tuple (`[]`).
           *
           * @example PartialArray<TupleParts<T>["optional"]>
           */
          optional: Optional;
        } & TuplePartsRest<T>
      : T extends readonly [(infer Head)?, ...unknown[]]
        ? TuplePartsWithoutFixed<Tail, [...Optional, Head]>
        : RemedaTypeError<
            "TupleParts",
            "Could not infer optional tuple element",
            { type: never; metadata: T }
          >
    : // Interfaces that extend an array (e.g., `RegExpMatchArray`) don't match
      // tuple shapes, even though they are arrays.
      { optional: Optional } & TuplePartsRest<T>;

// This is an internal type and assumes that the tuple is either an empty tuple
// `[]` or a simple array, all other parts of the tuple should be stripped
// before using it.
type TuplePartsRest<T extends readonly unknown[]> = {
  /**
   * The type for the rest parameter of the tuple, if any. Unlike the
   * other parts of the tuple, this is a single type and not
   * represented as an array/tuple. When a tuple doesn't have a rest
   * element, this will be `never`. To spread the rest items into a new
   * type use `RestItemsOf<T>`, which is `[]` when there aren't any.
   */
  item: T extends readonly [] ? never : T[number];
};
