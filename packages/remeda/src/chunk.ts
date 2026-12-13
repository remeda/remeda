import type { IntRange, LessThan, Subtract, ValueOf } from "type-fest";
import { purry2 } from "./internal/purryByArity";
import type { DeferredFunction } from "./internal/types/DeferredFunction";
import type { IntRangeInclusive } from "./internal/types/IntRangeInclusive";
import type { IsIntegerLiteral } from "./internal/types/IsIntegerLiteral";
import type { ItemOf } from "./internal/types/ItemOf";
import type { NTuple } from "./internal/types/NTuple";
import type { NonEmptyArray } from "./internal/types/NonEmptyArray";
import type { TupleInferringArray } from "./internal/types/TupleInferringArray";
import type { TupleParts } from "./internal/types/TupleParts";

// This prevents typescript from failing on complex arrays and large chunks. It
// allows the typing to remain useful even when very large chunks are needed,
// without loosing fidelity on smaller ones. It was chosen by trial-and-error,
// and given some more wiggle room because the complexity of the array also
// plays a role in when typescript fails to recurse.
// See the type tests for an example.
//
// TODO [>2]: Any cap is arbitrary, as compilers and CPUs vary. Consider not enumerating the possible sizes of the last chunk when the input has rest items, so that large sizes are cheap enough to not need a cap.
type MAX_LITERAL_SIZE = 350;

type Chunk<T extends readonly unknown[], N extends number> =
  // We distribute the size to support unions of sizes.
  N extends unknown
    ? `${N}` extends `-${string}` | "0"
      ? // The runtime throws on these sizes.
        never
      : T extends readonly []
        ? // An empty input has no chunks at any valid size, literal or not.
          []
        : IsIntegerLiteral<N> extends true
          ? LessThan<N, MAX_LITERAL_SIZE> extends true
            ? TupleParts<T>["optional"] extends readonly []
              ? // The spread here is used as a form of "Simplify" for arrays;
                // without it our return type isn't useful.
                [...LiteralChunk<T, N>]
              : // TODO: Optional items fall back to the output for a non-literal size, which has any number of chunks of any size. Chunking each way the optional items play out, as if they were required, would give the exact chunks.
                GenericChunk<T>
            : GenericChunk<T>
          : GenericChunk<T>
    : never;

type LiteralChunk<T extends readonly unknown[], N extends number> =
  | (number extends T["length"]
      ? ChunkRestElement<
          // Our result will always have the prefix tuple chunked the same way,
          // so we compute it once here and send it to the main logic below
          ChunkFixedTuple<TupleParts<T>["required"], N>,
          TupleParts<T>["item"],
          TupleParts<T>["suffix"],
          N
        >
      : // Without a rest element the whole array is a fixed tuple, so the
        // prefix chunks are the whole output.
        ChunkFixedTuple<TupleParts<T>["required"], N>)
  // If both the prefix and suffix tuples are empty then our input is a simple
  // array of the form `Item[]`. This means it could also be empty, so we
  // need to add the empty output to our return type.
  | (TupleParts<T>["required"] extends readonly []
      ? TupleParts<T>["suffix"] extends readonly []
        ? []
        : never
      : never);

/**
 * This type **only** works if the input array `T` is a fixed tuple. For these
 * inputs the chunked output could be computed as literal finite tuples too.
 */
type ChunkFixedTuple<
  T,
  N extends number,
  // Important! Result is initialized with an empty array (and not `[[]]`)
  // because the result of `chunk` on an empty array is `[]` and not `[[]]`.
  Result = [],
> = T extends readonly [infer Head, ...infer Rest]
  ? // We continue consuming the input tuple recursively item by item.
    ChunkFixedTuple<
      Rest,
      N,
      Result extends [
        ...infer Previous extends unknown[][],
        infer Current extends unknown[],
      ]
        ? // We take a look at the last chunk in the result, this is the
          // "current" chunk where new items would be added, all chunks before
          // it are already full.
          Current["length"] extends N
          ? // The current chunk is full, create a new chunk and put Head in it.
            [...Previous, Current, [Head]]
          : // The current chunk is not full yet, so we add Head to it.
            [...Previous, [...Current, Head]]
        : // This would only happen on the first iteration, when result is
          // still empty. In this case we create the first chunk and put Head
          // in it.
          [[Head]]
    >
  : // We know T is a finite tuple, so the only case where we would reach this
    // is when T is empty, and in that case our results array contains the whole
    // input chunked by N.
    Result;

/**
 * Here lies the main complexity of building the chunk type. It takes the prefix
 * chunks, the rest param item type, and the suffix (not chunked!) and it
 * creates all possible combinations of adding items to the prefix and suffix
 * for all possible scenarios for how many items the rest param "represents".
 */
type ChunkRestElement<
  PrefixChunks,
  Item,
  Suffix extends unknown[],
  N extends number,
> = PrefixChunks extends [
  ...infer PrefixFullChunks extends unknown[][],
  infer LastPrefixChunk extends unknown[],
]
  ? // When our prefix chunks are not empty it means we need to look at all
    // combinations of mixing the prefix, the suffix, and different counts
    // of the rest param until we cover all possible scenarios.
    | ValueOf<{
        // We want to iterate over all possible padding sizes we can add to
        // the last prefix chunk until we reach N
        // (`0..N-LastPrefixChunk.length`). We need to do this because
        // until the last prefix chunk is full, we need to consider the
        // suffix being part of it too...
        [
          Padding in IntRangeInclusive<
            0,
            Subtract<N, LastPrefixChunk["length"]>
          >
        ]: [
          ...PrefixFullChunks,
          ...ChunkFixedTuple<
            // Create a new array that would **not** contain a rest param
            // (so it's finite) made of the last prefix chunk, padding from
            // the rest param, and the suffix.
            [...LastPrefixChunk, ...NTuple<Item, Padding>, ...Suffix],
            N
          >,
        ];
      }>
    // Additionally, we need to consider the case where the last prefix
    // chunk **is** full, and follow it with an array of chunks of the rest
    // param (and only them), and then followed by all possible variations
    // of the suffix chunks.
    | [
        ...PrefixFullChunks,
        [
          // Fully padded last prefix chunk
          ...LastPrefixChunk,
          ...NTuple<Item, Subtract<N, LastPrefixChunk["length"]>>,
        ],
        ...NTuple<Item, N>[],
        ...SuffixChunk<Suffix, Item, N>,
      ]
  : // When our prefix chunks are empty we only need to handle the suffix
    [...NTuple<Item, N>[], ...SuffixChunk<Suffix, Item, N>];

/**
 * This type assumes it takes a finite tuple that represents the suffix of our
 * input array. It builds all possible combinations of adding items to the
 * **head** of the suffix in order to pad the suffix until the last chunk is
 * full.
 */
type SuffixChunk<
  T extends unknown[],
  Item,
  N extends number,
> = T extends readonly []
  ? // If we don't have a suffix we simply create a single chunk with all
    // possible non-empty sub-arrays of `Item` up to size `N`.
    [ValueOf<{ [K in IntRangeInclusive<1, N>]: NTuple<Item, K> }>]
  : ValueOf<{
      // When suffix isn't empty we pad the head of the suffix and compute it's
      // chunks for all possible padding sizes.
      [Padding in IntRange<0, N>]: ChunkFixedTuple<
        [...NTuple<Item, Padding>, ...T],
        N
      >;
    }>;

/**
 * This is the legacy type used when we don't know what N is. We can only adjust
 * our output based on if we know for sure that the array is empty or not.
 */
type GenericChunk<T extends readonly unknown[]> = T extends
  readonly [...unknown[], unknown] | readonly [unknown, ...unknown[]]
  ? NonEmptyArray<NonEmptyArray<ItemOf<T>>>
  : NonEmptyArray<ItemOf<T>>[];

/**
 * Split an array into groups the length of `size`. If `data` can't be split evenly, the final chunk will be the remaining elements.
 *
 * @param data - The array.
 * @param size - The length of the chunk.
 * @signature
 *    chunk(data, size)
 * @example
 *    chunk(['a', 'b', 'c', 'd'], 2) // => [['a', 'b'], ['c', 'd']]
 *    chunk(['a', 'b', 'c', 'd'], 3) // => [['a', 'b', 'c'], ['d']]
 * @dataFirst
 * @category Array
 */
export function chunk<T extends TupleInferringArray, N extends number>(
  data: T,
  size: N,
): Chunk<T, N>;

/**
 * Split an array into groups the length of `size`. If `data` can't be split evenly, the final chunk will be the remaining elements.
 *
 * @param size - The length of the chunk.
 * @signature
 *    chunk(size)(data)
 * @example
 *    chunk(2)(['a', 'b', 'c', 'd']) // => [['a', 'b'], ['c', 'd']]
 *    chunk(3)(['a', 'b', 'c', 'd']) // => [['a', 'b', 'c'], ['d']]
 * @dataLast
 * @category Array
 */
export function chunk<N extends number, Deferral = unknown>(
  size: N,
): DeferredFunction<
  <T extends TupleInferringArray>(data: T) => Chunk<T, N>,
  Deferral
>;

export function chunk(
  dataOrSize: readonly unknown[] | number,
  size?: number,
): unknown {
  return purry2(chunkImplementation, arguments.length, dataOrSize, size);
}

function chunkImplementation<T>(data: readonly T[], size: number): T[][] {
  if (size < 1) {
    throw new RangeError(
      `chunk: A chunk size of '${size.toString()}' would result in an infinite array`,
    );
  }

  if (data.length === 0) {
    return [];
  }

  if (size >= data.length) {
    // Optimized for when there is only one chunk.
    return [data.concat()];
  }

  const chunks = Math.ceil(data.length / size);

  // eslint-disable-next-line unicorn/no-new-array -- This is OK, a sparse array allows us to handle very large arrays more efficiently.
  const result = new Array<T[]>(chunks);

  for (let index = 0; index < chunks; index += 1) {
    const start = index * size;
    result[index] = data.slice(start, start + size);
  }

  return result;
}
