import type { IsEqual } from "type-fest";
import type { Assignability } from "./Assignability";
import type { FixedLengthTuples } from "./FixedLengthTuples";
import type { Narrowed } from "./Narrowed";
import type { PartialArray } from "./PartialArray";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * The suffixes of `T` whose items all match `Condition`, narrowed to it, as a
 * union of mutable tuples (`takeLastWhile`). A suffix starts after the last
 * item that doesn't match, so it never goes back past an item that can't
 * match, and always includes an item that's sure to match.
 *
 * @example
 *   NarrowedSuffixes<[string, number | string, number], number>;
 *   // => [number] | [number, number]
 */
export type NarrowedSuffixes<T extends readonly unknown[], Condition> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? Assignability<
        T[number],
        Condition,
        {
          full: WritableTuple<T>;
          partial: [TupleParts<T>["item"]] extends [never]
            ? // Without a rest item the input is one of a few fixed tuples,
              // each ending with a different item.
              FixedRuns<T, Condition>
            : TupleParts<T>["suffix"] extends readonly [unknown, ...unknown[]]
              ? RunFromEnd<
                  TupleParts<T>["suffix"],
                  Condition,
                  // Runs that reach the start of the suffix go on into the
                  // rest items, and from there into the required items.
                  WithRestItems<
                    TupleParts<T>["required"],
                    TupleParts<T>["item"],
                    Condition
                  >
                >
              : // The input ends with its rest items, or, when it has none,
                // with its last required or optional item.
                WithRestItems<
                    [
                      ...TupleParts<T>["required"],
                      ...TupleParts<T>["optional"],
                    ],
                    TupleParts<T>["item"],
                    Condition
                  > extends infer WithRest
                ? | Exclude<
                      FixedRuns<
                        [
                          ...TupleParts<T>["required"],
                          ...PartialArray<TupleParts<T>["optional"]>,
                        ],
                        Condition
                      >,
                      WithRest
                    >
                  | WithRest
                : never;
          none: [];
        }
      >
    : never;

type FixedRuns<T extends readonly unknown[], Condition> =
  FixedLengthTuples<T> extends infer Fixed
    ? Fixed extends unknown
      ? RunFromEnd<Fixed, Condition, []>
      : never
    : never;

// Runs over a fixed tuple, from its end, that continue into `Before` when all
// of its items match.
type RunFromEnd<Fixed, Condition, Before> = Fixed extends readonly [
  ...infer Init,
  infer Last,
]
  ? RunFromEnd<Init, Condition, Before> extends infer Previous extends unknown[]
    ? Assignability<
        Last,
        Condition,
        {
          full: [...Previous, Last];
          partial: OrEmpty<Narrowed<Last, Condition>, Previous>;
          none: [];
        }
      >
    : never
  : Before;

type OrEmpty<Last, Previous extends unknown[]> =
  IsEqual<Previous, Last[]> extends true
    ? // `[] | [...Last[], Last]` is `Last[]` spelled out.
      Last[]
    : [] | [...Previous, Last];

// Runs that end with rest items, going back into the fixed items before them
// when all the rest items match; a run that only adds fixed items that also
// match as rest items is already covered.
type WithRestItems<Fixed, Item, Condition> =
  RunFromEnd<Fixed, Condition, []> extends infer Runs extends unknown[]
    ? Assignability<
        Item,
        Condition,
        {
          full: RestRuns<Runs, Narrowed<Item, Condition>>;
          partial: RestRuns<Runs, Narrowed<Item, Condition>>;
          // Any rest item ends the run, but without rest items the run goes on
          // into the fixed items.
          none: [] | Runs;
        }
      >
    : never;

type RestRuns<Runs extends unknown[], Item> =
  Item[] | Exclude<[...Runs, ...Item[]], Item[]>;
