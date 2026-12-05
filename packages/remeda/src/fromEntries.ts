import type { IsNever, Simplify } from "type-fest";
import { purry1 } from "./internal/purryByArity";
import type { RemedaTypeError } from "./internal/types/RemedaTypeError";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringShape } from "./internal/types/TupleInferringShape";
import type { WidePropertyKey } from "./internal/types/WidePropertyKey";

type Entry<Key extends PropertyKey = PropertyKey, Value = unknown> = readonly [
  key: Key,
  value: Value,
];

type FromEntries<T extends readonly unknown[]> =
  // Distributing over `T` lets TypeScript resolve the result through `T`'s
  // constraint inside generic functions, where `T` is still a type parameter.
  T extends unknown
    ? IsNever<WidePropertyKey<AllKeys<T>>> extends true
      ? FromLiteralEntries<T>
      : // When any of the keys is *wide* (`string`, `number`, or `symbol`),
        // the result is a simple record of all the values, whether the input
        // is a tuple or an array. TypeScript considers
        // `Record<string, unknown>` to be **implicitly** partial, whereas
        // `Record<"a", unknown>` is not, so there are no required keys to
        // compute. Inline entries like `["a", 1]` infer with wide keys, and
        // intersecting their records would result in `never` values when the
        // values differ (`number & string`).
        Record<WidePropertyKey<AllKeys<T>>, Extract<ItemOf<T>, Entry>[1]>
    : never;

// The 2 kinds of arrays we accept result in different kinds of outputs:
// 1. If the input is a *tuple*, we know exactly what entries it would hold,
// and thus can type the result so that the keys are required. We will then run
// recursively on the rest of the tuple.
// 2. If the input is an *array* then any keys defined in the array might not
// actually show up in runtime, and thus need to be optional. (e.g. if the input
// is an empty array).
// TODO: Migrate this type to TupleParts!
type FromLiteralEntries<T> = T extends readonly [
  infer Item extends Entry,
  ...infer Rest,
]
  ? // For strict tuples we build the result by intersecting each entry as a
    // record between its key and value, recursively.
    FromLiteralEntries<Rest> & EntryRecord<Item>
  : T extends readonly [...infer Rest, infer Item extends Entry]
    ? FromLiteralEntries<Rest> & EntryRecord<Item>
    : T extends TupleInferringShape<T, Entry>
      ? // For the array case we need to make the record partial (because those
        // props are explicit), and we need to match each key its specific
        // possible value, as defined by the entries.
        {
          // All properties of the output are optional because we can't ensure
          // that an entry will exist for every possible prop/key of the input.
          [P in AllKeys<T>]?: IsNever<Extract<T[number], Entry<P>>> extends true
            ? // I tried and failed to simplify the type here! What the ternary
              // does here is to support the cases where the entries are defined
              // by a single type that defines all entries, but it defines the
              // keys as a union of literals (`['a' | 'b', number]`); which is
              // different from the output of the `entries` function which would
              // define a separate tuple literal for each key
              // (`['a', number] | ['b', number]`). We need to support both
              // cases!
              Extract<T[number], Entry>[1]
            : Extract<T[number], Entry<P>>[1];
        }
      : RemedaTypeError<
          "fromEntries",
          "Entries array-like could not be inferred",
          { metadata: T }
        >;

// An entry adds only one key, so a union of entries, or an entry with a union of
// keys, adds one of several records.
type EntryRecord<E extends Entry> = E extends unknown
  ? E[0] extends infer Key extends PropertyKey
    ? Key extends unknown
      ? Record<Key, E[1]>
      : never
    : never
  : never;

type AllKeys<T extends readonly unknown[]> = Extract<T[number], Entry>[0];

/**
 * Creates a new object from an array of tuples by pairing up first and second
 * elements as `{ [key]: value }`.
 * If duplicate keys exist, the tuple with the greatest index in the input
 * array is preferred.
 *
 * There are several other functions that could be used to build an object from
 * an array:
 * * `fromKeys` - Builds an object from an array of *keys* and a mapper for
 * values.
 * * `indexBy` - Builds an object from an array of *values* and a mapper for
 * keys.
 * * `pullObject` - Builds an object from an array of items with mappers for
 * *both* keys and values.
 * Refer to the docs for more details.
 *
 * @param data - An array of key-value pairs.
 * @signature
 *   fromEntries(data)
 * @example
 *   fromEntries([['a', 'b'], ['c', 'd']]); // => {a: 'b', c: 'd'}
 * @dataFirst
 * @category Object
 */
export function fromEntries<
  Entries extends TupleInferringShape<Entries, Entry>,
>(data: Entries): Simplify<FromEntries<Entries>>;

/**
 * Creates a new object from an array of tuples by pairing up first and second
 * elements as `{ [key]: value }`.
 * If duplicate keys exist, the tuple with the greatest index in the input
 * array is preferred.
 *
 * There are several other functions that could be used to build an object from
 * an array:
 * * `fromKeys` - Builds an object from an array of *keys* and a mapper for
 * values.
 * * `indexBy` - Builds an object from an array of *values* and a mapper for
 * keys.
 * * `pullObject` - Builds an object from an array of items with mappers for
 * *both* keys and values.
 * Refer to the docs for more details.
 *
 * @signature
 *   fromEntries()(data)
 * @example
 *   pipe(
 *     [['a', 'b'], ['c', 'd']] as const,
 *     fromEntries(),
 *   ); // => {a: 'b', c: 'd'}
 * @dataLast
 * @category Object
 */
export function fromEntries(): <
  Entries extends TupleInferringShape<Entries, Entry>,
>(
  data: Entries,
) => Simplify<FromEntries<Entries>>;

export function fromEntries(data?: readonly Entry[]): unknown {
  return purry1(fromEntriesImplementation, arguments.length, data);
}

function fromEntriesImplementation(
  entries: readonly Entry[],
): Record<PropertyKey, unknown> {
  const result: Record<PropertyKey, unknown> = {};

  for (const entry of entries) {
    const key = entry[0];
    const value = entry[1];

    if (key === "__proto__") {
      // We want `__proto__` to act just like any other key, but assigning it
      // runs the setter inherited from `Object.prototype` instead of creating
      // a property. Defining it directly creates the same own data property
      // that assigning creates for all *other* keys.
      Object.defineProperty(result, "__proto__", {
        value,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    } else {
      result[key] = value;
    }
  }

  return result;
}
