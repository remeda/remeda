import type { IsNever, Simplify } from "type-fest";
import { purry1 } from "./internal/purryByArity";
import type { ItemOf } from "./internal/types/ItemOf";
import type { TupleInferringArrayOf } from "./internal/types/TupleInferringArrayOf";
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
      ? FromEntriesWalk<T>
      : IsNever<NonWideKeyEntries<ItemOf<T>>> extends true
        ? // When every key is *wide* (`string`, `number`, or `symbol`), any
          // entry might set any key, so the result is a simple record of all
          // the values, whether the input is a tuple or an array. Inline
          // entries like `["a", 1]` infer with wide keys.
          Record<WidePropertyKey<AllKeys<T>>, Extract<ItemOf<T>, Entry>[1]>
        : FromEntriesWalk<T>
    : never;

// Each key gets its value from the *last* entry that sets it, so the walk goes
// from the last entry to the first.
type FromEntriesWalk<
  // The items still to walk. They come off the end while it's a required item.
  Items extends readonly unknown[],
  // The required items before rest or optional items, taken off the front of
  // `Items`, and walked once `Items` runs out.
  Prefix extends readonly unknown[] = [],
  // The literal keys that a later entry is certain to set.
  CertainKeys = never,
  // The later entries that might set a key: those with a pattern key, and the
  // rest and optional items.
  UncertainEntries = never,
  // A required prop for each certain key.
  CertainProps = unknown,
> = Items extends readonly [
  ...infer Remaining extends readonly unknown[],
  infer Tail,
]
  ? // A union of entries splits here, and each entry continues as a walk of
    // its own.
    Tail extends readonly [infer Key extends PropertyKey, infer Value]
    ? // A union of keys splits here, too.
      Key extends CertainKeys
      ? // A later entry overrides this one.
        FromEntriesWalk<
          Remaining,
          Prefix,
          CertainKeys,
          UncertainEntries,
          CertainProps
        >
      : // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `Record` makes a pattern key an index signature, which `{}`, the type without props, satisfies, and a literal key a required prop, which it doesn't; `object` isn't assignable to index signatures.
        {} extends Record<Key, unknown>
        ? // A pattern key (`string`, `number`, `symbol`, or a template literal
          // like `prefix_${string}`) stands for many keys, so its entry might
          // set any of them, without being certain to set one.
          FromEntriesWalk<
            Remaining,
            Prefix,
            CertainKeys,
            UncertainEntries | readonly [Key, Value],
            CertainProps
          >
        : FromEntriesWalk<
            Remaining,
            Prefix,
            CertainKeys | Key,
            UncertainEntries,
            CertainProps & CertainProp<Key, Value, UncertainEntries>
          >
    : never
  : Items extends readonly [
        infer Head,
        ...infer Remaining extends readonly unknown[],
      ]
    ? FromEntriesWalk<
        Remaining,
        [...Prefix, Head],
        CertainKeys,
        UncertainEntries,
        CertainProps
      >
    : // Only rest and optional items are left in `Items`.
      Prefix extends readonly [unknown, ...unknown[]]
      ? FromEntriesWalk<
          Prefix,
          [],
          CertainKeys,
          UncertainEntries | Items[number],
          CertainProps
        >
      : CertainProps &
          UncertainProps<CertainKeys, UncertainEntries | Items[number]>;

// The value of a certain key is its own entry's, or that of a later entry that
// might set it.
type CertainProp<Key extends PropertyKey, Value, UncertainEntries> = Record<
  Key,
  Value | ValuesForKey<UncertainEntries, Key>
>;

// Keys that only uncertain entries set might not be set at all.
type UncertainProps<CertainKeys, Entries> =
  IsNever<PatternKeys<Extract<Entries, Entry>[0]>> extends true
    ? {
        [
          Key in Exclude<Extract<Entries, Entry>[0], CertainKeys>
        ]?: ValuesForKey<Entries, Key>;
      }
    : // A pattern key absorbs the literal keys it matches (`"a" | string` is
      // `string`), so the literal keys are read from each entry on its own.
      {
        [Key in Exclude<LiteralKeys<Entries>, CertainKeys>]?: ValuesForKey<
          Entries,
          Key
        >;
      } & IndexSignatures<PatternEntries<Entries>>;

type IndexSignatures<Entries> =
  IsNever<WidePropertyKey<Extract<Entries, Entry>[0]>> extends true
    ? // Template literal keys don't absorb each other, so each one gets the
      // values of the entries whose keys it matches.
      {
        [Key in Extract<Entries, Entry>[0]]: Extract<Entries, Entry<Key>>[1];
      }
    : Record<
        WidePropertyKey<Extract<Entries, Entry>[0]>,
        Extract<Entries, Entry>[1]
      >;

type PatternKeys<Key> = Key extends PropertyKey
  ? // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Detects pattern keys, as in `FromEntriesWalk`.
    {} extends Record<Key, unknown>
    ? Key
    : never
  : never;

// An entry with a union of keys splits into an entry for each of them.
type PatternEntries<Entries> = Entries extends readonly [
  infer Key extends PropertyKey,
  infer Value,
]
  ? Key extends unknown
    ? // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Detects pattern keys, as in `FromEntriesWalk`.
      {} extends Record<Key, unknown>
      ? readonly [Key, Value]
      : never
    : never
  : never;

type LiteralKeys<Entries> = Entries extends Entry
  ? Exclude<Entries[0], PatternKeys<Entries[0]>>
  : never;

// Entries with a union of keys, or with a pattern key, might set `Key` too.
type ValuesForKey<Entries, Key> = Entries extends Entry
  ? Key extends Entries[0]
    ? Entries[1]
    : never
  : never;

type NonWideKeyEntries<Entries> = Entries extends Entry
  ? IsNever<WidePropertyKey<Entries[0]>> extends true
    ? Entries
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
