import type { IsEqual } from "type-fest";
import type { Assignability } from "./Assignability";
import type { Narrowed } from "./Narrowed";
import type { TupleParts } from "./TupleParts";
import type { WritableTuple } from "./WritableTuple";

/**
 * The prefixes of `T` whose items all match `Condition`, narrowed to it, as a
 * union of mutable tuples (`takeWhile`). A prefix ends before the first item
 * that doesn't match, so it never goes past an item that can't match, and
 * always includes an item that's sure to match.
 *
 * @example
 *   NarrowedPrefixes<[number, number | string, string], number>;
 *   // => [number] | [number, number]
 */
export type NarrowedPrefixes<T extends readonly unknown[], Condition> =
  // We distribute the array type to support unions of arrays/tuples.
  T extends unknown
    ? Assignability<
        T[number],
        Condition,
        {
          full: WritableTuple<T>;
          partial: RunFromStart<
            TupleParts<T>["required"],
            TupleParts<T>["optional"],
            TupleParts<T>["item"],
            TupleParts<T>["suffix"],
            Condition
          >;
          none: [];
        }
      >
    : never;

type RunFromStart<Required, Optional, Item, Suffix, Condition> =
  Required extends readonly [infer Head, ...infer Rest]
    ? WithItem<
        Head,
        false,
        RunFromStart<Rest, Optional, Item, Suffix, Condition>,
        Condition
      >
    : Optional extends readonly [infer Head, ...infer Rest]
      ? WithItem<
          Head,
          true,
          RunFromStart<[], Rest, Item, Suffix, Condition>,
          Condition
        >
      : [Item] extends [never]
        ? []
        : RunFromStart<
              Suffix,
              [],
              never,
              [],
              Condition
            > extends infer Runs extends unknown[]
          ? Assignability<
              Item,
              Condition,
              {
                full: NarrowedItems<Item, Condition, Runs>;
                partial: NarrowedItems<Item, Condition, Runs>;
                // Any rest item ends the run, but without rest items the run
                // goes on into the suffix.
                none: [] | Runs;
              }
            >
          : never;

// The run either stops before `Head` or includes it and goes on with `Next`.
type WithItem<Head, IsOptional, Next, Condition> =
  Next extends infer NextRuns extends unknown[]
    ? Assignability<
        Head,
        Condition,
        {
          full: IsOptional extends true
            ? OrEmpty<Head, NextRuns>
            : [Head, ...NextRuns];
          partial: OrEmpty<Narrowed<Head, Condition>, NextRuns>;
          none: [];
        }
      >
    : never;

type OrEmpty<Head, NextRuns extends unknown[]> =
  IsEqual<NextRuns, Head[]> extends true
    ? // `[] | [Head, ...Head[]]` is `Head[]` spelled out.
      Head[]
    : [] | [Head, ...NextRuns];

// Runs that go through the rest items and on into the suffix; a run that only
// adds suffix items that also match as rest items is already covered.
type NarrowedItems<Item, Condition, SuffixRuns extends unknown[]> =
  | Narrowed<Item, Condition>[]
  | Exclude<
      [...Narrowed<Item, Condition>[], ...SuffixRuns],
      Narrowed<Item, Condition>[]
    >;
