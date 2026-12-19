import type { IsNever, Simplify } from "type-fest";
import { purry1 } from "./internal/purryByArity";
import type { IsBounded } from "./internal/types/IsBounded";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";
import type { TupleParts } from "./internal/types/TupleParts";
import type { WidePropertyKey } from "./internal/types/WidePropertyKey";

type Entry<Key extends PropertyKey = PropertyKey, Value = unknown> = readonly [
  key: Key,
  value: Value,
];

type FromEntries<T extends readonly unknown[]> =
  // Distributing over `T` lets TypeScript resolve the result through `T`'s
  // constraint inside generic functions, where `T` is still a type parameter.
  T extends unknown
    ? IsNever<WideKeyOfAllEntries<T[number]>> extends true
      ? FromEntriesFromParts<
          TupleParts<T>["required"],
          TupleParts<T>["optional"][number] | TupleParts<T>["item"],
          TupleParts<T>["suffix"]
        >
      : IsNever<NonWideKeyEntries<T[number]>> extends true
        ? // When every key is *wide* (`string`, `number`, or `symbol`), any
          // entry might set any key, so the result is a simple record of all
          // the values, whether the input is a tuple or an array.
          Record<WideKeyOfAllEntries<T[number]>, Extract<T[number], Entry>[1]>
        : FromEntriesFromParts<
            TupleParts<T>["required"],
            TupleParts<T>["optional"][number] | TupleParts<T>["item"],
            TupleParts<T>["suffix"]
          >
    : never;

// Each key gets its value from the *last* entry that sets it, so the entries
// are read from the last to the first.
type FromEntriesFromParts<
  Required extends readonly unknown[],
  OptionalItems,
  Suffix extends readonly unknown[],
  // The literal keys that a later entry is certain to set.
  CertainKeys = never,
  // The later entries that might set a key: those with a pattern key, and the
  // rest and optional items.
  UncertainEntries = never,
  // A required prop for each certain key.
  CertainProps = unknown,
> = Suffix extends readonly [
  ...infer Remaining extends readonly unknown[],
  infer Tail,
]
  ? // We start from the end of the input and go backwards because the latest
    // entries overwrite the earlier ones.
    Tail extends readonly [infer Key extends PropertyKey, infer Value]
    ? Key extends CertainKeys
      ? // A later entry overrides this one so we simply skip it.
        FromEntriesFromParts<
          Required,
          OptionalItems,
          Remaining,
          CertainKeys,
          UncertainEntries,
          CertainProps
        >
      : IsBounded<Key> extends true
        ? // Bounded keys which aren't already certain become certain the first
          // time we see them.
          FromEntriesFromParts<
            Required,
            OptionalItems,
            Remaining,
            CertainKeys | Key,
            UncertainEntries,
            CertainProps &
              // The value of a certain key is its own entry's, or that of a
              // later entry that might set it.
              Record<Key, Value | ValuesForKey<UncertainEntries, Key>>
          >
        : // Unbounded keys that aren't  already certain are tracked for
          // handling at the end after we finished building the certain parts.
          FromEntriesFromParts<
            Required,
            OptionalItems,
            Remaining,
            CertainKeys,
            UncertainEntries | readonly [Key, Value],
            CertainProps
          >
    : never
  : Required extends readonly []
    ? // We're done with the certain parts and need to add the type that
      // represents all uncertain props.
      CertainProps &
        UncertainProps<UncertainEntries | OptionalItems, CertainKeys>
    : // Handle the required items via the same loop we did for the suffix, but
      // include all optional items as uncertain.
      FromEntriesFromParts<
        [] /* Required */,
        never /* OptionalItems */,
        Required /* Suffix */,
        CertainKeys,
        UncertainEntries | OptionalItems,
        CertainProps
      >;

// Keys that only uncertain entries set might not be set at all.
type UncertainProps<T, CertainKeys> =
  IsBounded<Extract<T, Entry>[0]> extends true
    ? // If all uncertain keys are bounded we remove any of the certain keys
      // that are overwritten by later entries and add all of them to a single
      // partial object.
      {
        [Key in Exclude<Extract<T, Entry>[0], CertainKeys>]?: ValuesForKey<
          T,
          Key
        >;
      }
    : // The uncertain entries have unbounded keys too. We split our keys to
      // bounded and unbounded ones.
      {
        // We remove the certain keys from the bounded ones and build a single
        // partial object.
        [Key in Exclude<BoundedKeys<T>, CertainKeys>]?: ValuesForKey<T, Key>;
      } &
        // And then we add an index signature for all remaining unbounded
        // entries.
        IndexSignatures<UnboundedEntries<T>>;

// Find all entries which match the key and provide their value.
type ValuesForKey<T, Key> = T extends Entry
  ? Key extends T[0]
    ? T[1]
    : never
  : never;

// An entry with a union of keys splits into an entry for each of them.
type UnboundedEntries<T> = T extends readonly [
  infer Key extends PropertyKey,
  infer Value,
]
  ? Key extends unknown
    ? IsBounded<Key> extends true
      ? never
      : readonly [Key, Value]
    : never
  : never;

type IndexSignatures<T> =
  IsNever<WideKeyOfAllEntries<T>> extends true
    ? // Template literal keys don't absorb each other, so each one gets the
      // values of the entries whose keys it matches.
      { [Key in Extract<T, Entry>[0]]: Extract<T, Entry<Key>>[1] }
    : // There is at least one entry typed as a wide unbounded key (e.g.,
      // `string`, `number`, or `symbol`), these result in a single wide record.
      Record<WideKeyOfAllEntries<T>, Extract<T, Entry>[1]>;

// Extract the bounded keys from the entry.
type BoundedKeys<T> = T extends readonly [
  infer Key extends PropertyKey,
  unknown,
]
  ? Key extends unknown
    ? // distribute unions of keys.
      IsBounded<Key> extends true
      ? Key
      : never
    : never
  : never;

type NonWideKeyEntries<T> = T extends Entry
  ? IsNever<WidePropertyKey<T[0]>> extends true
    ? T
    : never
  : never;

type WideKeyOfAllEntries<T> = WidePropertyKey<Extract<T, Entry>[0]>;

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
  Entries extends TupleInferringArrayOf<Entry, Entries>,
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
  Entries extends TupleInferringArrayOf<Entry, Entries>,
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
